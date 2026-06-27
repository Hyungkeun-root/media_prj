import http.server
import socketserver
import urllib.request
import re
import json
import urllib.parse
import sys
import time
import threading
import html
import os
from datetime import datetime, timezone, timedelta

from movie_api import handle_movie_api
from music_api import handle_music_api, handle_music_post_api
from radio_api import handle_radio_api
from youtube_api import handle_youtube_api
from bridge_api import handle_bridge_api
from webtoon_api import handle_webtoon_api

# Pre-resolve tvwiki base URL at startup so the first request is fast
import movie_api
try:
    movie_api.resolve_tvwiki_base_url(force_refresh=True)
except Exception as e:
    print(f"[movie_api] Startup pre-resolve skipped: {e}", flush=True)

PORT = int(os.environ.get("PORT", "9110"))
BIND_ADDRESS = "0.0.0.0"

# Global EPG Cache
EPG_CACHE = {}
epg_thread_started = False
epg_lock = threading.Lock()

def start_epg_thread():
    global epg_thread_started
    if not epg_thread_started:
        epg_thread_started = True
        t = threading.Thread(target=epg_worker, daemon=True)
        t.start()

def epg_worker():
    # Run initial EPG fetch immediately
    try:
        update_epg()
    except Exception as e:
        print(f"Initial EPG update error: {e}", flush=True)
        
    while True:
        # Update every 30 minutes
        time.sleep(1800)
        try:
            update_epg()
        except Exception as e:
            print(f"Periodic EPG update error: {e}", flush=True)

def update_epg():
    global EPG_CACHE
    try:
        with open('epg_map.json', 'r', encoding='utf-8') as f:
            epg_map = json.load(f)
    except Exception as e:
        print(f"Failed to load epg_map.json: {e}", flush=True)
        return

    # KST timezone (UTC+9)
    kst_tz = timezone(timedelta(hours=9))
    kst_now = datetime.now(kst_tz)
    date_str = kst_now.strftime("%Y%m%d")
    current_min = kst_now.hour * 60 + kst_now.minute

    # Regex patterns for fast dependency-free HTML parsing
    li_pattern = re.compile(r'<li[^>]*class="list[^"]*"[^>]*>(.*?)</li>', re.DOTALL)
    time_pattern = re.compile(r'<div[^>]*class="time"[^>]*>(\d{2}:\d{2})</div>', re.DOTALL)
    title_pattern = re.compile(r'<(?:a|span)[^>]*class="lk"[^>]*>(.*?)</(?:a|span)>', re.DOTALL)

    new_cache = {}

    for ch_id, ch_info in epg_map.items():
        naver_id = ch_info.get("naverId")
        if not naver_id:
            continue

        url = f"https://m.search.naver.com/p/csearch/content/nqapirender.nhn?key=SingleChannelDailySchedule&where=m&pkid=66&u1={naver_id}&u2={date_str}"
        req = urllib.request.Request(
            url,
            headers={
                'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
                'Referer': 'https://m.search.naver.com/search.naver?where=m&query=%ED%8E%B8%EC%84%B1%ED%91%9C'
            }
        )

        try:
            with urllib.request.urlopen(req, timeout=5.0) as res:
                body = res.read().decode('utf-8')
                parsed = json.loads(body)
                
                status = parsed.get("statusCode", "")
                if status.lower() != "success":
                    continue

                html_data = parsed.get("dataHtml", "")
                if isinstance(html_data, list):
                    html_data = "".join(html_data)

                programs = []
                for li in li_pattern.finditer(html_data):
                    li_content = li.group(1)
                    time_match = time_pattern.search(li_content)
                    title_match = title_pattern.search(li_content)
                    if time_match and title_match:
                        t_str = time_match.group(1)
                        title_raw = title_match.group(1).strip()
                        title_clean = html.unescape(title_raw)
                        # Strip sub tags
                        title_clean = re.sub(r'<[^>]*>', '', title_clean)
                        programs.append({
                            "time": t_str,
                            "title": title_clean
                        })

                if not programs:
                    continue

                # Sort by time
                def time_to_min(t_str):
                    try:
                        h, m = map(int, t_str.split(':'))
                        return h * 60 + m
                    except:
                        return 0

                programs.sort(key=lambda x: time_to_min(x['time']))

                # Determine active and next program
                active_program = None
                next_program = None
                for i, p in enumerate(programs):
                    p_min = time_to_min(p['time'])
                    if p_min <= current_min:
                        active_program = p
                        if i + 1 < len(programs):
                            next_program = programs[i+1]
                        else:
                            next_program = None

                # Before first show of the day
                if active_program is None and len(programs) > 0:
                    active_program = {
                        "time": "00:00",
                        "title": "방송 준비 중"
                    }
                    next_program = programs[0]

                if active_program:
                    start_min = time_to_min(active_program['time'])
                    if next_program:
                        end_min = time_to_min(next_program['time'])
                        end_time_str = next_program['time']
                    else:
                        end_min = min(start_min + 120, 1439)
                        end_h = end_min // 60
                        end_m = end_min % 60
                        end_time_str = f"{end_h:02d}:{end_m:02d}"

                    if end_min > start_min:
                        progress = int((current_min - start_min) / (end_min - start_min) * 100)
                        progress = max(0, min(100, progress))
                    else:
                        progress = 0

                    new_cache[ch_id] = {
                        "live": True,
                        "title": active_program["title"],
                        "start": active_program["time"],
                        "end": end_time_str,
                        "progress": progress,
                        "nextTitle": next_program["title"] if next_program else "편성 정보 없음",
                        "nextStart": next_program["time"] if next_program else ""
                    }
        except Exception as ce:
            print(f"Failed to fetch EPG for {ch_id}: {ce}", flush=True)

    with epg_lock:
        EPG_CACHE = new_cache
    print(f"EPG successfully updated for {len(EPG_CACHE)} channels.", flush=True)

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    """Custom HTTP request handler serving static files and API endpoints."""

    def end_headers(self) -> None:
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self) -> None:
        """Handles HTTP GET requests.

        Exposes custom API endpoints for resolving active YouTube Live video IDs,
        fetching dynamic tokenized HLS stream URLs for SBS and MBC, and proxying HLS streams.
        Otherwise, falls back to serving static files.
        """
        parsed_url: urllib.parse.ParseResult = urllib.parse.urlparse(self.path)
        
        # Expose endpoint to retrieve cached EPG data
        if parsed_url.path == '/api/epg':
            with epg_lock:
                start_epg_thread()
                epg_data = EPG_CACHE.copy()
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(epg_data).encode('utf-8'))
            return

        # Expose endpoint for client-side logging & debugging
        elif parsed_url.path == '/api/log':
            query = urllib.parse.parse_qs(parsed_url.query)
            msg = query.get('msg', [''])[0]
            print(f"[CLIENT_ERROR] {msg}", flush=True)
            
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b"OK")
            return

        if parsed_url.path.startswith('/api/webtoon') and handle_webtoon_api(self, parsed_url):
            return

        if handle_music_api(self, parsed_url):
            return

        if handle_bridge_api(self, parsed_url):
            return

        if handle_movie_api(self, parsed_url):
            return

        if handle_radio_api(self, parsed_url):
            return

        if handle_youtube_api(self, parsed_url):
            return

        if handle_webtoon_api(self, parsed_url):
            return

        # Expose local endpoint to resolve dynamic YouTube Live Video IDs
        if parsed_url.path == '/api/live-id':
            query: dict[str, list[str]] = urllib.parse.parse_qs(parsed_url.query)
            handle: str | None = query.get('handle', [None])[0]
            
            if not handle:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Missing handle parameter"}).encode('utf-8'))
                return
                
            try:
                # Scrape current video ID from youtube live channel using local IP
                url: str = f"https://www.youtube.com/{handle}/live"
                req: urllib.request.Request = urllib.request.Request(
                    url,
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
                )
                with urllib.request.urlopen(req, timeout=5.0) as response:
                    html: str = response.read().decode('utf-8')
                    match: re.Match[str] | None = re.search(r'"videoId":"([^"]+)"', html)
                    if match:
                        video_id: str = match.group(1)
                        
                        self.send_response(200)
                        self.send_header('Content-Type', 'application/json')
                        self.send_header('Access-Control-Allow-Origin', '*')
                        self.end_headers()
                        self.wfile.write(json.dumps({"videoId": video_id}).encode('utf-8'))
                        return
                    else:
                        self.send_response(404)
                        self.send_header('Content-Type', 'application/json')
                        self.end_headers()
                        self.wfile.write(json.dumps({"error": "Live video ID not found in page"}).encode('utf-8'))
                        return
            except urllib.error.URLError as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": f"URLError: {e.reason}"}).encode('utf-8'))
                return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
                return

        # Expose endpoint to retrieve SBS live stream URL
        elif parsed_url.path == '/api/sbs-stream':
            query = urllib.parse.parse_qs(parsed_url.query)
            ch = query.get('ch', [None])[0]
            
            if not ch:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Missing ch parameter"}).encode('utf-8'))
                return
                
            try:
                prefix = "virtual/"
                if ch.startswith("EVENT"):
                    prefix = ""
                else:
                    try:
                        if int(ch[1:]) < 21:
                            prefix = ""
                    except ValueError:
                        pass
                        
                url = f"https://apis.sbs.co.kr/play-api/1.0/onair/{prefix}channel/{ch}?v_type=2&platform=pcweb&protocol=hls&ssl=Y&rscuse=&jwt-token=&sbsmain="
                req = urllib.request.Request(
                    url,
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
                )
                with urllib.request.urlopen(req, timeout=5.0) as response:
                    res_data = json.loads(response.read().decode('utf-8'))
                    media_url = res_data['onair']['source']['mediasource']['mediaurl']
                    
                    # Wrap in relative proxy URL to bypass CORS and Mixed Content blocks
                    proxy_url = f"/api/cors-proxy?url={urllib.parse.quote(media_url)}"
                    
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(json.dumps({"streamUrl": proxy_url}).encode('utf-8'))
                    return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
                return

        # Expose endpoint to retrieve MBC live stream URL (wrapped in local proxy)
        elif parsed_url.path == '/api/mbc-stream':
            query = urllib.parse.parse_qs(parsed_url.query)
            ch = query.get('ch', [None])[0]
            
            if not ch:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Missing ch parameter"}).encode('utf-8'))
                return
                
            try:
                path = f"OnAirPlusURLUtil?ch={ch}"
                if ch == "17":
                    path = "NVodURLUtil?chid=17"
                elif ch == "0":
                    path = "OnAirURLUtil?ch=0"
                
                now_ts = int(time.time() * 1000)
                url = f"https://mediaapi.imbc.com/Player/{path}&type=PC&t={now_ts}"
                req = urllib.request.Request(
                    url,
                    headers={
                        'Referer': 'https://onair.imbc.com/',
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                    }
                )
                with urllib.request.urlopen(req, timeout=5.0) as response:
                    res_data = json.loads(response.read().decode('utf-8'))
                    if "MediaInfo" in res_data and res_data["MediaInfo"]:
                        media_url = res_data["MediaInfo"]["MediaURL"]
                    else:
                        media_url = res_data.get("MediaURL")
                        
                    if not media_url:
                        raise Exception("Stream URL not found in MBC API response")
                        
                    # Wrap in local proxy URL dynamically using a relative path to support SSL, port-forwarding, and proxies
                    proxy_url = f"/api/cors-proxy?url={urllib.parse.quote(media_url)}"
                    
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(json.dumps({"streamUrl": proxy_url}).encode('utf-8'))
                    return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
                return

        # Expose endpoint to retrieve KBS live stream URL
        elif parsed_url.path == '/api/kbs-stream':
            query = urllib.parse.parse_qs(parsed_url.query)
            ch = query.get('ch', [None])[0]
            
            if not ch:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Missing ch parameter"}).encode('utf-8'))
                return
                
            try:
                url = f"https://cfpwwwapi.kbs.co.kr/api/v1/landing/live/channel_code/{ch}"
                req = urllib.request.Request(
                    url,
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
                )
                with urllib.request.urlopen(req, timeout=5.0) as response:
                    res_data = json.loads(response.read().decode('utf-8'))
                    if "channel_item" in res_data and len(res_data["channel_item"]) > 0:
                        media_url = res_data["channel_item"][0]["service_url"]
                    else:
                        raise Exception("Stream URL not found in KBS API response")
                        
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(json.dumps({"streamUrl": media_url}).encode('utf-8'))
                    return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
                return

        # Expose generic CORS proxy to bypass origin policies and Referer verification
        elif parsed_url.path == '/api/cors-proxy' or parsed_url.path == '/api/mbc-proxy':
            query = urllib.parse.parse_qs(parsed_url.query)
            target_url = query.get('url', [None])[0]
            
            if not target_url:
                self.send_response(400)
                self.send_header('Content-Type', 'text/plain')
                self.end_headers()
                self.wfile.write(b"Missing url parameter")
                return

            # Validate target URL domain to prevent SSRF
            try:
                parsed_target = urllib.parse.urlparse(target_url)
                hostname = parsed_target.hostname
                if not hostname:
                    raise ValueError("No hostname")
                
                allowed_domains = [
                    'imbc.com', 'sbs.co.kr', 'kbs.co.kr', 'ebs.co.kr',
                    'uplus.co.kr', 'naver.com', 'amazonaws.com', 'seoul.kr',
                    '1.214.67.206', '1.214.67.38', '1.214.67.103', '1.214.67.21', '211.170.95.22'
                ]
                
                is_allowed = False
                for domain in allowed_domains:
                    if hostname == domain or hostname.endswith('.' + domain):
                        is_allowed = True
                        break
                        
                if not is_allowed:
                    self.send_response(403)
                    self.send_header('Content-Type', 'text/plain')
                    self.end_headers()
                    self.wfile.write(b"Forbidden: Target domain not in proxy whitelist")
                    return
            except Exception as e:
                self.send_response(400)
                self.send_header('Content-Type', 'text/plain')
                self.end_headers()
                self.wfile.write(f"Invalid target URL: {e}".encode('utf-8'))
                return
                
            try:
                # Set Referer depending on the target domain to bypass anti-hotlinking
                headers = {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
                if 'imbc.com' in target_url:
                    headers['Referer'] = 'https://onair.imbc.com/'
                elif 'sbs.co.kr' in target_url:
                    headers['Referer'] = 'https://play.sbs.co.kr/'
                
                req = urllib.request.Request(
                    target_url,
                    headers=headers
                )
                with urllib.request.urlopen(req, timeout=10.0) as response:
                    content_type = response.headers.get('Content-Type', '')
                    raw_data = response.read()
                    
                    # If it's a playlist (.m3u8), rewrite URLs inside it to keep them going through the proxy
                    is_m3u8 = '.m3u8' in target_url.lower() or 'mpegurl' in content_type.lower() or 'apple.mpegurl' in content_type.lower()
                    
                    if is_m3u8:
                        text = raw_data.decode('utf-8', errors='ignore')
                        rewritten_lines = []
                        for line in text.splitlines():
                            line_stripped = line.strip()
                            if not line_stripped:
                                rewritten_lines.append(line)
                                continue
                            if line_stripped.startswith('#'):
                                if line_stripped.startswith('#EXT-X-KEY:'):
                                    match = re.search(r'URI="([^"]+)"', line_stripped)
                                    if match:
                                        key_url = match.group(1)
                                        abs_key_url = urllib.parse.urljoin(target_url, key_url)
                                        proxied_key_url = f"/api/cors-proxy?url={urllib.parse.quote(abs_key_url)}"
                                        line_stripped = line_stripped.replace(f'URI="{key_url}"', f'URI="{proxied_key_url}"')
                                rewritten_lines.append(line_stripped)
                            else:
                                abs_url = urllib.parse.urljoin(target_url, line_stripped)
                                proxied_url = f"/api/cors-proxy?url={urllib.parse.quote(abs_url)}"
                                rewritten_lines.append(proxied_url)
                        
                        rewritten_data = '\n'.join(rewritten_lines).encode('utf-8')
                        self.send_response(200)
                        self.send_header('Content-Type', 'application/vnd.apple.mpegurl')
                        self.send_header('Access-Control-Allow-Origin', '*')
                        self.end_headers()
                        self.wfile.write(rewritten_data)
                        return
                    else:
                        # Binary .ts media chunk or key file
                        self.send_response(200)
                        if content_type:
                            self.send_header('Content-Type', content_type)
                        else:
                            self.send_header('Content-Type', 'video/MP2T')
                        self.send_header('Access-Control-Allow-Origin', '*')
                        self.end_headers()
                        self.wfile.write(raw_data)
                        return
            except urllib.error.HTTPError as e:
                self.send_response(e.code)
                self.send_header('Content-Type', 'text/plain')
                self.end_headers()
                self.wfile.write(f"Upstream HTTP Error {e.code}".encode('utf-8'))
                return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'text/plain')
                self.end_headers()
                self.wfile.write(str(e).encode('utf-8'))
                return
                
        # Default behavior: serve static files
        super().do_GET()

    def do_POST(self) -> None:
        parsed_url: urllib.parse.ParseResult = urllib.parse.urlparse(self.path)

        if handle_bridge_api(self, parsed_url):
            return

        if handle_music_post_api(self, parsed_url):
            return

        self.send_response(404)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({"error": "Not found"}).encode('utf-8'))

if __name__ == '__main__':
    # Ensure address reuse
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    # Start EPG background thread
    start_epg_thread()
    try:
        with socketserver.ThreadingTCPServer((BIND_ADDRESS, PORT), CustomHandler) as httpd:
            print(f"Serving HTTP on {BIND_ADDRESS} port {PORT}...", flush=True)
            httpd.serve_forever()
    except Exception as e:
        print(f"Server error: {e}", file=sys.stderr, flush=True)
        sys.exit(1)

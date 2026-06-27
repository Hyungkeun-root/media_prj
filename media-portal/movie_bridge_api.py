import html
import json
import re
import urllib.parse
import urllib.request
import threading
from bridge_api import bridge_fetch


# The tvwiki base URL is resolved dynamically via multiple methods:
#   1st: Telegram channel (@tvwiki_url) — shows the latest working URL
#   2nd: Domain candidate array — try common tvwikiNN.net patterns
#   3rd: dnsguide.shop — legacy resolver (often Cloudflare-blocked)
# This value changes whenever the site is blocked/redirected.
_tvwiki_base_url_lock = threading.Lock()
_tvwiki_base_url = None
_tvwiki_base_override = None
_tvwiki_base_is_override = False

TVWIKI_DOMAIN_CANDIDATES = [
    "tvwiki28.net",
    "tvwiki29.net",
    "tvwiki30.net",
    "tvwiki31.net",
    "tvwiki32.net",
    "tvwiki.life",
    "tvwiki.xyz",
    "tvwiki.fun",
]

TVWIKI_TELEGRAM_URL = "https://t.me/s/tvwiki_url"


def _fetch_html(url, timeout=10.0):
    """Fetch HTML from a URL with standard browser headers."""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def _resolve_from_telegram():
    """Scrape t.me/s/tvwiki_url for the latest tvwikiXX.net URL in a post.

    The Telegram page lists multiple posts. We find the LAST data-post block
    that contains a tvwikiNN.net link — that's the newest official URL.
    """
    body = _fetch_html(TVWIKI_TELEGRAM_URL, timeout=10.0)
    # Find all post blocks with tvwiki URLs, take the last (newest)
    posts = list(re.finditer(
        r'data-post="tvwiki_url/\d+".*?href="(https://tvwiki\d+\.net/)"',
        body,
        re.DOTALL,
    ))
    if posts:
        newest_url = posts[-1].group(1).rstrip("/")
        print(f"[movie_api] Telegram newest post: {newest_url}", flush=True)
        return newest_url
    return None


def _resolve_from_candidates():
    """Try known tvwiki domain candidates until one responds.

    Captures the final URL after any redirects so we always use
    the current active domain.
    """
    _headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    }
    for domain in TVWIKI_DOMAIN_CANDIDATES:
        url = f"https://{domain}/"
        try:
            req = urllib.request.Request(url, headers=_headers)
            with urllib.request.urlopen(req, timeout=5.0) as resp:
                body = resp.read().decode("utf-8", errors="replace")
                final_url = resp.geturl().rstrip("/")
            if "티비위키" in body or "tvwiki" in body:
                print(f"[movie_api] Candidate OK: {url} -> {final_url}", flush=True)
                return final_url
        except Exception:
            continue
    return None


def _follow_redirect(url):
    """Connect to a URL and return the final URL after any redirects."""
    req = urllib.request.Request(
        url + "/",
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
    )
    with urllib.request.urlopen(req, timeout=5.0) as resp:
        final = resp.geturl().rstrip("/")
    if final != url.rstrip("/"):
        print(f"[movie_api] Redirect: {url} -> {final}", flush=True)
    return final


def normalize_tvwiki_base_url(url):
    parsed = urllib.parse.urlparse(url.rstrip("/"))
    if parsed.hostname and "tvwiki" in parsed.hostname:
        return urllib.parse.urlunparse(("https", parsed.netloc, "", "", "", ""))
    return url.rstrip("/")


def _try_base_override(url):
    if not url:
        return None
    parsed = urllib.parse.urlparse(url.rstrip("/"))
    if parsed.scheme not in ("http", "https") or not parsed.hostname or "tvwiki" not in parsed.hostname:
        return None
    try:
        return normalize_tvwiki_base_url(_follow_redirect(urllib.parse.urlunparse(("https", parsed.netloc, "", "", "", ""))))
    except Exception:
        return None


def set_tvwiki_base_override(url):
    global _tvwiki_base_override, _tvwiki_base_is_override
    normalized = _try_base_override(url)
    _tvwiki_base_override = normalized
    _tvwiki_base_is_override = False
    return normalized


def clear_tvwiki_base_override():
    global _tvwiki_base_override, _tvwiki_base_url, _tvwiki_base_is_override
    _tvwiki_base_override = None
    if _tvwiki_base_is_override:
        _tvwiki_base_url = None
        _tvwiki_base_is_override = False


def resolve_tvwiki_base_url(force_refresh=False):
    """Resolve the current active tvwiki base URL using multiple strategies.

    Priority:
      1. Telegram channel (@tvwiki_url) — latest official URL post
      2. Domain candidate list — sequential health check

    After any method succeeds, the URL is verified by actually connecting
    and following any redirects, so the cached base URL always points to
    the current active domain.
    """
    global _tvwiki_base_url, _tvwiki_base_override, _tvwiki_base_is_override

    if not force_refresh and _tvwiki_base_url:
        return _tvwiki_base_url

    with _tvwiki_base_url_lock:
        if not force_refresh and _tvwiki_base_url and not _tvwiki_base_override:
            return _tvwiki_base_url

        if _tvwiki_base_override:
            try:
                verified = _try_base_override(_tvwiki_base_override)
                if verified:
                    _tvwiki_base_url = verified
                    print(f"[movie_api] Override >> {_tvwiki_base_url}", flush=True)
                    return _tvwiki_base_url
            except Exception as exc:
                print(f"[movie_api] Override resolve failed: {exc}", flush=True)
            _tvwiki_base_override = None
            _tvwiki_base_url = None
            _tvwiki_base_is_override = False

        # ----- 1st: Telegram -----
        try:
            url = _resolve_from_telegram()
            if url:
                url = _follow_redirect(url)
                _tvwiki_base_url = normalize_tvwiki_base_url(url)
                _tvwiki_base_is_override = False
                print(f"[movie_api] Telegram >> {_tvwiki_base_url}", flush=True)
                return _tvwiki_base_url
        except Exception as exc:
            print(f"[movie_api] Telegram resolve failed: {exc}", flush=True)

        # ----- 2nd: Domain candidates -----
        try:
            url = _resolve_from_candidates()
            if url:
                _tvwiki_base_url = normalize_tvwiki_base_url(url)
                _tvwiki_base_is_override = False
                print(f"[movie_api] Candidates >> {_tvwiki_base_url}", flush=True)
                return _tvwiki_base_url
        except Exception as exc:
            print(f"[movie_api] Candidates resolve failed: {exc}", flush=True)

        # ----- Last resort fallback -----
        url = _follow_redirect("https://tvwiki28.net")
        _tvwiki_base_url = normalize_tvwiki_base_url(url)
        _tvwiki_base_is_override = False
        print(f"[movie_api] Fallback >> {_tvwiki_base_url}", flush=True)
        return _tvwiki_base_url


def get_tvwiki_base():
    """Get the current tvwiki base URL (lazy-initialized)."""
    if _tvwiki_base_url is None:
        return resolve_tvwiki_base_url()
    return _tvwiki_base_url


def normalize_source_url(url):
    """Replace any tvwiki domain in the URL with the current base URL.

    Handles old favorite URLs (e.g. https://tvwiki29.net/movie/12345)
    by stripping the domain and rebuilding with the current tvwiki base.
    """
    parsed = urllib.parse.urlparse(url)
    if not parsed.scheme and parsed.path:
        return urllib.parse.urljoin(get_tvwiki_base(), parsed.path)
    if parsed.hostname and "tvwiki" in parsed.hostname and parsed.path:
        return urllib.parse.urljoin(get_tvwiki_base(), parsed.path)
    return url


def _fetch_with_retry(target_url, headers, timeout=8.0):
    """Fetch HTML from tvwiki, retrying once with force-refresh on failure."""
    try:
        return bridge_fetch(target_url, headers=headers, timeout=max(timeout, 20.0))
    except Exception:
        print(f"[movie_api] Fetch failed, refreshing base URL...", flush=True)
        resolve_tvwiki_base_url(force_refresh=True)
        new_url = urllib.parse.urljoin(get_tvwiki_base(), urllib.parse.urlparse(target_url).path)
        return bridge_fetch(new_url, headers=headers, timeout=max(timeout, 20.0))


MOVIE_CATEGORY_PATHS = {
    "all": "/popular",
    "kor_movie": "/bbs/popular.php?sb=kor_movie",
    "drama": "/bbs/popular.php?sb=drama",
    "ent": "/bbs/popular.php?sb=ent",
}

MOVIE_CATEGORY_LABELS = {
    "all": "전체",
    "movie": "영화",
    "kor_movie": "한국영화",
    "drama": "드라마",
    "ent": "예능",
    "world": "해외드라마",
    "ott_ent": "해외예능",
    "animation": "애니",
    "search": "검색 결과",
}

def handle_movie_api(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    if query.get("baseMode", ["auto"])[0] == "override":
        set_tvwiki_base_override(query.get("baseOverride", [""])[0])
    else:
        clear_tvwiki_base_override()

    if parsed_url.path == "/api/movie-image":
        handle_movie_image_proxy(handler, parsed_url)
        return True

    if parsed_url.path == "/api/movie-detail":
        handle_movie_detail_api(handler, parsed_url)
        return True

    if parsed_url.path == "/api/movie-play":
        handle_movie_play_api(handler, parsed_url)
        return True

    if parsed_url.path == "/api/movie-search":
        handle_movie_search_api(handler, parsed_url)
        return True

    if parsed_url.path != "/api/movies":
        return False

    query = urllib.parse.parse_qs(parsed_url.query)
    category = query.get("category", ["all"])[0]
    if category not in MOVIE_CATEGORY_PATHS:
        category = "all"

    try:
        items = fetch_movie_items(category)
        send_movie_json(handler, 200, {
            "category": category,
            "items": items,
        })
    except Exception as exc:
        send_movie_json(handler, 500, {
            "error": str(exc),
            "items": [],
        })

    return True


def fetch_movie_search_items(keyword):
    keyword = (keyword or "").strip()
    if not keyword:
        return []
    target_url = urllib.parse.urljoin(get_tvwiki_base(), "/search") + "?" + urllib.parse.urlencode({"stx": keyword})
    body = fetch_tvwiki_html(target_url)
    return parse_movie_items(body, "search", limit=90)


def handle_movie_search_api(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    keyword = query.get("q", [""])[0].strip()

    try:
        items = fetch_movie_search_items(keyword)
        send_movie_json(handler, 200, {
            "category": "search",
            "query": keyword,
            "items": items,
        })
    except Exception as exc:
        send_movie_json(handler, 500, {
            "error": str(exc),
            "items": [],
        })


def fetch_movie_items(category):
    target_url = urllib.parse.urljoin(get_tvwiki_base(), MOVIE_CATEGORY_PATHS[category])
    print(f"[movie_api] fetch_movie_items: base={get_tvwiki_base()}, target={target_url}", flush=True)
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Referer": get_tvwiki_base() + "/",
    }
    body = _fetch_with_retry(target_url, headers, timeout=8.0)
    return parse_movie_items(body, category)[:30]


def fetch_tvwiki_html(target_url):
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Referer": get_tvwiki_base() + "/",
    }
    return _fetch_with_retry(target_url, headers, timeout=8.0)


def parse_movie_items(body, requested_category, limit=30):
    list_start = body.find('id="list_type"')
    if list_start < 0:
        list_start = body.find("id='list_type'")

    if list_start >= 0:
        list_end = body.find("</form>", list_start)
        if list_end < 0:
            list_end = min(len(body), list_start + 70000)
        list_html = body[list_start:list_end]
        block_pattern = re.compile(r"<li\b[^>]*>(.*?)</li>", re.DOTALL | re.IGNORECASE)
    else:
        list_html = body
        block_pattern = re.compile(r'<div\s+class="box"\s*>(.*?)</div>', re.DOTALL | re.IGNORECASE)
    img_pattern = re.compile(r'<img\b[^>]*(?:src|data-src|data-original)="([^"]+)"', re.IGNORECASE)
    title_pattern = re.compile(
        r'<a\b[^>]*href="([^"]+)"[^>]*class="[^"]*\btitle2?\b[^"]*"[^>]*>(.*?)</a>',
        re.DOTALL | re.IGNORECASE,
    )
    rank_pattern = re.compile(r'class="[^"]*\bchart-rank\b[^"]*"[^>]*>\s*(\d+)\s*<', re.IGNORECASE)

    items = []
    seen_urls = set()

    for block in block_pattern.finditer(list_html):
        item_html = block.group(1)
        title_match = title_pattern.search(item_html)
        img_match = img_pattern.search(item_html)
        if not title_match or not img_match:
            continue

        source_url = absolutize_url(html.unescape(title_match.group(1)))
        if source_url in seen_urls:
            continue
        seen_urls.add(source_url)

        rank_match = rank_pattern.search(item_html)
        path_category = extract_category_from_url(source_url)
        title = clean_text(title_match.group(2))

        items.append({
            "rank": int(rank_match.group(1)) if rank_match else len(items) + 1,
            "title": title,
            "poster": proxied_image_url(absolutize_url(html.unescape(img_match.group(1)))),
            "sourceUrl": source_url,
            "category": path_category if requested_category in ("all", "search") else requested_category,
            "categoryLabel": MOVIE_CATEGORY_LABELS.get(path_category, MOVIE_CATEGORY_LABELS.get(requested_category, "콘텐츠")),
        })

        if len(items) >= limit:
            break

    return items


def handle_movie_detail_api(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    target_url = normalize_source_url(query.get("url", [""])[0])

    if not is_allowed_tvwiki_url(target_url):
        send_movie_json(handler, 400, {"error": "Invalid detail URL"})
        return

    try:
        body = fetch_tvwiki_html(target_url)
        send_movie_json(handler, 200, parse_movie_detail(body, target_url))
    except Exception as exc:
        send_movie_json(handler, 500, {"error": str(exc)})


def parse_movie_detail(body, source_url):
    title = first_match(body, r'<span class="bo_v_tit">\s*(.*?)\s*</span>')
    if not title:
        title = first_match(body, r'<meta property="og:title" content="([^"]+)"')
    title = clean_detail_title(clean_text(title or "상세 정보"))

    original_title = clean_text(first_match(body, r'<span class="ori_title">\s*원제\s*:\s*(.*?)\s*</span>') or "")
    item_title = clean_text(first_match(body, r'<div id="bo_v_movinfo">\s*<h3>\s*(.*?)\s*(?:<span|</h3>)') or "")
    synopsis = clean_text(first_match(body, r'<div id="bo_v_con">\s*(.*?)\s*</div>') or "")

    poster = first_match(body, r'<div id="bo_v_poster">.*?<img[^>]+src="([^"]+)"')
    if not poster:
        poster = first_match(body, r'<meta property="og:image" content="([^"]+)"')

    registered = clean_text(first_match(body, r"등록된 날짜\s*:\s*([^<]+)") or "")
    likes = clean_text(first_match(body, r'좋아요\s*([0-9,]+)') or "")

    info_block = first_match(body, r'<dl class="bo_v_info">(.*?)</dl>') or ""
    info = [clean_text(match) for match in re.findall(r"<dd[^>]*>(.*?)</dd>", info_block, re.DOTALL | re.IGNORECASE)]
    info = [value for value in info if value]

    tags_block = first_match(body, r'<dl class="tags">(.*?)</dl>') or ""
    tags = []
    trailer_url = ""
    for href, label in re.findall(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', tags_block, re.DOTALL | re.IGNORECASE):
        text = clean_text(label)
        if "트레일러" in text:
            trailer_url = html.unescape(href)
        elif text:
            tags.append(text)

    episodes = parse_movie_episode_links(body)

    # If poster is on an external CDN (not tvwiki domain), use direct URL
    poster_url = html.unescape(poster)
    parsed_poster = urllib.parse.urlparse(poster_url)
    base_host = urllib.parse.urlparse(get_tvwiki_base()).hostname
    if parsed_poster.hostname and parsed_poster.hostname != base_host:
        # External CDN image — use directly (no proxy needed)
        display_poster = poster_url
    else:
        # Same-domain image — proxy for CORS/HTTPS
        display_poster = proxied_image_url(absolutize_url(poster_url))
    session_data = extract_session_data(body)
    player_url = ""
    if session_data:
        player_url = create_movie_player_url(session_data)

    return {
        "title": title,
        "itemTitle": item_title or title,
        "originalTitle": original_title,
        "synopsis": synopsis,
        "poster": display_poster if poster else "",
        "registered": registered,
        "likes": likes,
        "info": info,
        "tags": tags,
        "trailerUrl": trailer_url,
        "episodes": episodes,
        "sourceUrl": source_url,
        "sessionData": session_data,
        "playerUrl": player_url,
    }


def parse_movie_episode_links(body):
    base_host = urllib.parse.urlparse(get_tvwiki_base()).hostname
    escaped_host = re.escape(base_host) if base_host else r"tvwiki27\.net"
    episode_pattern = re.compile(
        rf'href="(https://{escaped_host}/(?:movie|kor_movie|drama|ent|world|ott_ent|animation)/[^"]+)"[^>]*>([^<]{{1,100}})</a>',
        re.DOTALL | re.IGNORECASE,
    )
    episodes = []
    seen = set()

    for href, label in episode_pattern.findall(body):
        text = clean_text(label)
        if not text or href in seen:
            continue
        if any(skip in text for skip in ["이전", "다음", "공유", "좋아요"]):
            continue
        seen.add(href)
        episodes.append({
            "title": text,
            "sourceUrl": html.unescape(href),
        })
        if len(episodes) >= 80:
            break

    return episodes


def first_match(body, pattern):
    match = re.search(pattern, body, re.DOTALL | re.IGNORECASE)
    return match.group(1) if match else ""


def clean_detail_title(value):
    value = re.sub(r"\s*-\s*티비위키\s*$", "", value)
    value = re.sub(r"\s*다시보기\s*$", "", value)
    return value.strip()


def is_allowed_tvwiki_url(url):
    """Validate that the URL points to the current tvwiki base domain."""
    parsed = urllib.parse.urlparse(url)
    base = get_tvwiki_base()
    base_parsed = urllib.parse.urlparse(base)
    if parsed.scheme != "https" or parsed.hostname != base_parsed.hostname:
        return False
    return re.match(r"^/(movie|kor_movie|drama|ent|world|ott_ent|animation)/\d+(?:/\d+)?/?$", parsed.path) is not None


def clean_text(value):
    value = re.sub(r"<[^>]*>", "", value)
    return html.unescape(value).strip()


def absolutize_url(url):
    return urllib.parse.urljoin(get_tvwiki_base(), url)


def proxied_image_url(url):
    return "/api/movie-image?url=" + urllib.parse.quote(url, safe="")


def extract_category_from_url(url):
    path = urllib.parse.urlparse(url).path.strip("/")
    return path.split("/", 1)[0] if path else "all"


def extract_session_data(body):
    """Extract encrypted session data (data-session1) from tvwiki27 detail page HTML."""
    # Can be single or double quotes, with HTML entities
    match = re.search(
        r'data-session1=["\']\s*(.*?)\s*["\']',
        body,
        re.DOTALL | re.IGNORECASE,
    )
    if not match:
        return None
    raw = match.group(1)
    # Decode HTML entities (&quot; -> ", &amp; -> &)
    raw = html.unescape(raw)
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, ValueError):
        return None


def create_movie_player_url(session_data):
    """Call the tvwiki session API to obtain a playable player URL."""
    import urllib.request as urllib_req

    base = get_tvwiki_base()
    payload = json.dumps(session_data, ensure_ascii=False).encode("utf-8")
    url = urllib.parse.urljoin(base, "/api/create_session.php")
    req = urllib_req.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": base + "/",
            "Origin": base,
            "Accept": "application/json, text/plain, */*",
        },
    )
    result = json.loads(bridge_fetch(
        url,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": base + "/",
            "Origin": base,
            "Accept": "application/json, text/plain, */*",
        },
        body=payload,
        timeout=20.0,
    ))

    if result.get("success") and result.get("player_url"):
        player = result["player_url"]
        t = result.get("t", "")
        sig = result.get("sig", "")
        return f"{player}?t={t}&sig={sig}"
    return ""


def handle_movie_play_api(handler, parsed_url):
    """Endpoint: /api/movie-play?url=<tvwiki detail page URL>

    Fetches the detail page, extracts session data, obtains a playable
    player URL via tvwiki's session API, and returns it.
    """
    query = urllib.parse.parse_qs(parsed_url.query)
    target_url = normalize_source_url(query.get("url", [""])[0])

    if not is_allowed_tvwiki_url(target_url):
        send_movie_json(handler, 400, {"error": "Invalid URL"})
        return

    try:
        body = fetch_tvwiki_html(target_url)
        session_data = extract_session_data(body)
        if not session_data:
            send_movie_json(handler, 404, {"error": "No session data found on page"})
            return

        player_url = create_movie_player_url(session_data)
        if not player_url:
            send_movie_json(handler, 500, {"error": "Failed to create player session"})
            return

        # Also parse title for the response
        title = clean_text(
            first_match(body, r'<span class="bo_v_tit">\s*(.*?)\s*</span>') or ""
        )
        send_movie_json(
            handler,
            200,
            {
                "playerUrl": player_url,
                "title": title,
                "sessionData": session_data,
            },
        )
    except Exception as exc:
        send_movie_json(handler, 500, {"error": str(exc)})


def send_movie_json(handler, status, payload):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(data)


def handle_movie_image_proxy(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    target_url = query.get("url", [""])[0]

    if not target_url.startswith("https://"):
        handler.send_response(403)
        handler.send_header("Content-Type", "text/plain; charset=utf-8")
        handler.end_headers()
        handler.wfile.write("HTTPS only".encode("utf-8"))
        return

    try:
        req = urllib.request.Request(
            target_url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
                "Referer": get_tvwiki_base() + "/",
                "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=8.0) as response:
            content_type = response.headers.get("Content-Type", "image/jpeg")
            data = response.read()

        if not content_type.lower().startswith("image/"):
            raise ValueError("Upstream response is not an image")

        handler.send_response(200)
        handler.send_header("Content-Type", content_type)
        handler.send_header("Cache-Control", "public, max-age=1800")
        handler.end_headers()
        handler.wfile.write(data)
    except Exception as exc:
        handler.send_response(502)
        handler.send_header("Content-Type", "text/plain; charset=utf-8")
        handler.end_headers()
        handler.wfile.write(str(exc).encode("utf-8"))

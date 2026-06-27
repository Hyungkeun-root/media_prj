import html
import json
import re
import threading
import urllib.parse
import urllib.request


_newtoki_base_url_lock = threading.Lock()
_newtoki_base_url = None
_newtoki_base_override = None
_newtoki_base_is_override = False

NEWTOKI_DOMAIN_CANDIDATES = [
    "toki25.com",
    "toki26.com",
    "newtoki1.org",
    "sbxh9.com",
    "sbxh8.com",
    "sbxh7.com",
    "sbxh6.com",
    "sbxh5.com",
]

NEWTOKI_TELEGRAM_URL = "https://t.me/s/newtoki_url"
CURRENT_LABELS = ("최신", "현재")


def _fetch_newtoki_html_via_bridge(url, timeout=10.0):
    from bridge_api import bridge_fetch
    return bridge_fetch(url, timeout=max(timeout, 20.0))


def _fetch_direct_html(url, timeout=10.0):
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
    body = _fetch_direct_html(NEWTOKI_TELEGRAM_URL, timeout=10.0)
    post_pattern = re.compile(r'data-post="newtoki_url/\d+".*?(?=data-post="newtoki_url/\d+"|</body>)', re.S | re.I)
    link_pattern = re.compile(r'https://(?:[^"\s<>()]*\.)?(?:toki|newtoki|sbxh)[^"\s<>()]*', re.I)
    posts = list(post_pattern.finditer(body))
    if not posts:
        return None
    block = html.unescape(posts[-1].group(0))
    label_pos = min([block.find(word) for word in CURRENT_LABELS if block.find(word) >= 0], default=-1)
    if label_pos < 0:
        return None
    for match in link_pattern.finditer(block):
        if match.start() <= label_pos:
            continue
        normalized = _normalize_base_url(match.group(0))
        if normalized:
            return normalized
    return None


def _resolve_from_candidates():
    for domain in NEWTOKI_DOMAIN_CANDIDATES:
        url = f"https://{domain}"
        try:
            req = urllib.request.Request(
                url + "/",
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
            )
            with urllib.request.urlopen(req, timeout=5.0) as resp:
                final_url = resp.geturl()
            return _normalize_base_url(final_url)
        except Exception:
            continue
    return None


def _normalize_base_url(url):
    parsed = urllib.parse.urlparse(url.rstrip("/"))
    if not parsed.netloc:
        return ""
    return urllib.parse.urlunparse(("https", parsed.netloc, "", "", "", ""))


def _try_base_override(url):
    normalized = _normalize_base_url(url or "")
    if not normalized:
        return ""
    parsed = urllib.parse.urlparse(normalized)
    if not parsed.hostname or not any(word in parsed.hostname for word in ("toki", "newtoki", "sbxh")):
        return ""
    try:
        return _follow_redirect(normalized)
    except Exception:
        return ""


def set_newtoki_base_override(url):
    global _newtoki_base_override, _newtoki_base_is_override
    normalized = _try_base_override(url)
    _newtoki_base_override = normalized
    _newtoki_base_is_override = False
    return normalized


def clear_newtoki_base_override():
    global _newtoki_base_override, _newtoki_base_url, _newtoki_base_is_override
    _newtoki_base_override = None
    if _newtoki_base_is_override:
        _newtoki_base_url = None
        _newtoki_base_is_override = False


def _follow_redirect(url):
    req = urllib.request.Request(
        url.rstrip("/") + "/",
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
    )
    with urllib.request.urlopen(req, timeout=5.0) as resp:
        return _normalize_base_url(resp.geturl())


def resolve_newtoki_base_url(force_refresh=False):
    global _newtoki_base_url, _newtoki_base_override, _newtoki_base_is_override
    if not force_refresh and _newtoki_base_url and not _newtoki_base_override:
        return _newtoki_base_url
    with _newtoki_base_url_lock:
        if not force_refresh and _newtoki_base_url and not _newtoki_base_override:
            return _newtoki_base_url
        if _newtoki_base_override:
            try:
                verified = _try_base_override(_newtoki_base_override)
                if verified:
                    _newtoki_base_url = verified
                    print(f"[webtoon_api] Override >> {_newtoki_base_url}", flush=True)
                    return _newtoki_base_url
            except Exception as exc:
                print(f"[webtoon_api] Override resolve failed: {exc}", flush=True)
            _newtoki_base_override = None
            _newtoki_base_url = None
            _newtoki_base_is_override = False
        try:
            url = _resolve_from_telegram()
            if url:
                _newtoki_base_url = _follow_redirect(url)
                _newtoki_base_is_override = False
                print(f"[webtoon_api] Telegram >> {_newtoki_base_url}", flush=True)
                return _newtoki_base_url
        except Exception as exc:
            print(f"[webtoon_api] Telegram resolve failed: {exc}", flush=True)

        try:
            url = _resolve_from_candidates()
            if url:
                _newtoki_base_url = _follow_redirect(url)
                _newtoki_base_is_override = False
                print(f"[webtoon_api] Candidates >> {_newtoki_base_url}", flush=True)
                return _newtoki_base_url
        except Exception as exc:
            print(f"[webtoon_api] Candidates resolve failed: {exc}", flush=True)

        _newtoki_base_url = "https://toki25.com"
        _newtoki_base_is_override = False
        print(f"[webtoon_api] Fallback >> {_newtoki_base_url}", flush=True)
        return _newtoki_base_url


def get_newtoki_base():
    return _newtoki_base_url or resolve_newtoki_base_url()


def normalize_source_url(url):
    parsed = urllib.parse.urlparse(url)
    if not parsed.scheme and parsed.path:
        return urllib.parse.urljoin(get_newtoki_base(), parsed.path)
    if parsed.hostname and ("toki" in parsed.hostname or "newtoki" in parsed.hostname or "sbxh" in parsed.hostname):
        rebuilt = urllib.parse.urljoin(get_newtoki_base(), parsed.path)
        return rebuilt + (("?" + parsed.query) if parsed.query else "")
    return url


def fetch_newtoki_html(target_url):
    target_url = normalize_source_url(target_url)
    try:
        return _fetch_newtoki_html_via_bridge(target_url, timeout=15.0)
    except Exception:
        resolve_newtoki_base_url(force_refresh=True)
        return _fetch_newtoki_html_via_bridge(normalize_source_url(target_url), timeout=15.0)


def fetch_newtoki_html_with_retry(target_url):
    try:
        return _fetch_newtoki_html_via_bridge(target_url, timeout=15.0)
    except Exception:
        resolve_newtoki_base_url(force_refresh=True)
        refreshed_url = normalize_source_url(target_url)
        return _fetch_newtoki_html_via_bridge(refreshed_url, timeout=15.0)


def parse_webtoon_items(body, mode=None):
    items = []
    card_pattern = re.compile(r'<a\s+class="card[^"]*"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', re.S | re.I)
    for match in card_pattern.finditer(body or ""):
        source_url = html.unescape(match.group(1))
        block = match.group(2)
        title = _first_match(block, r'<p\s+class="subject"[^>]*>(.*?)</p>') or _first_match(block, r'<img[^>]+alt="([^"]+)"')
        image_urls = re.findall(r'<img[^>]+src="([^"]+)"[^>]*>', block, re.S | re.I)
        poster = next((html.unescape(src) for src in image_urls if "/platforms/" not in src), "")
        platform_logo = extract_platform_logo(block)
        content_type = content_type_from_mode(mode) or extract_content_type(source_url, block)
        is_completed = completed_from_mode(mode) if mode in ("ing", "end", "novel") else extract_completed_flag(source_url, block)
        episode_count_text = extract_episode_count_text(block)
        title = _clean_text(title)
        if not title or not source_url:
            continue
        items.append({
            "title": title,
            "poster": "/api/webtoon-image?url=" + urllib.parse.quote(poster, safe="") if poster else "",
            "platformLogo": "/api/webtoon-image?url=" + urllib.parse.quote(platform_logo, safe="") if platform_logo else "",
            "contentType": content_type,
            "isCompleted": is_completed,
            "episodeCountText": episode_count_text,
            "sourceUrl": urllib.parse.urljoin(get_newtoki_base(), source_url),
        })
        if len(items) >= 50:
            break
    if items:
        return items
    for href, block in re.findall(r'<a[^>]+href="([^"]*(?:/webtoon/|/novel/)[^"]*)"[^>]*>(.*?)</a>', body or "", re.S | re.I):
        source_url = html.unescape(href)
        title = _first_match(block, r'<p\s+class="subject"[^>]*>(.*?)</p>') or _first_match(block, r'<img[^>]+alt="([^"]+)"') or _first_match(block, r'<strong[^>]*>(.*?)</strong>') or block
        image_urls = re.findall(r'<img[^>]+src="([^"]+)"[^>]*>', block, re.S | re.I)
        poster = next((html.unescape(src) for src in image_urls if "/platforms/" not in src), "")
        platform_logo = extract_platform_logo(block)
        content_type = content_type_from_mode(mode) or extract_content_type(source_url, block)
        is_completed = completed_from_mode(mode) if mode in ("ing", "end", "novel") else extract_completed_flag(source_url, block)
        episode_count_text = extract_episode_count_text(block)
        title = _clean_text(title)
        if not title or source_url in {item["sourceUrl"] for item in items}:
            continue
        items.append({
            "title": title[:80],
            "poster": "/api/webtoon-image?url=" + urllib.parse.quote(poster, safe="") if poster else "",
            "platformLogo": "/api/webtoon-image?url=" + urllib.parse.quote(platform_logo, safe="") if platform_logo else "",
            "contentType": content_type,
            "isCompleted": is_completed,
            "episodeCountText": episode_count_text,
            "sourceUrl": urllib.parse.urljoin(get_newtoki_base(), source_url),
        })
        if len(items) >= 50:
            break
    return items


def extract_platform_logo(block):
    include_words = ("naver", "daum", "kakao", "series", "page")
    exclude_words = ("star", "rating", "score", "up", "new", "adult", "19", "bookmark", "hot")
    for img_tag in re.findall(r'<img\b[^>]*>', block or "", re.S | re.I):
        src = html.unescape(_first_match(img_tag, r'\bsrc=["\']([^"\']+)["\']'))
        if not src:
            continue
        attrs = " ".join([
            src,
            _first_match(img_tag, r'\balt=["\']([^"\']*)["\']'),
            _first_match(img_tag, r'\bclass=["\']([^"\']*)["\']'),
            _first_match(img_tag, r'\bid=["\']([^"\']*)["\']'),
        ]).lower()
        if not any(word in attrs for word in include_words):
            continue
        if any(word in attrs for word in exclude_words):
            continue
        return urllib.parse.urljoin(get_newtoki_base(), src)
    return ""


def extract_content_type(source_url, block):
    haystack = f"{source_url} {_clean_text(block)}".lower()
    if "/novel/" in haystack or "소설" in haystack or "novel" in haystack:
        return "소설"
    return "웹툰"


def extract_completed_flag(source_url, block):
    haystack = f"{source_url} {_clean_text(block)}".lower()
    return "/end" in haystack or "완결" in haystack or "complete" in haystack or "completed" in haystack


def extract_episode_count_text(block):
    text = _clean_text(block)
    matches = re.findall(r'(\d{1,3}(?:,\d{3})*|\d+)\s*화', text)
    return f"{matches[-1]}화" if matches else ""


def content_type_from_mode(mode):
    if mode == "novel":
        return "소설"
    if mode in ("ing", "end"):
        return "웹툰"
    return ""


def completed_from_mode(mode):
    return mode == "end"


def parse_webtoon_detail(body, source_url):
    title = _clean_text(_first_match(body, r'<meta\s+property="og:title"\s+content="([^"]+)"') or _first_match(body, r'<title>(.*?)</title>'))
    title = re.sub(r'\s*\|\s*뉴토끼\s*$', "", title).strip()
    synopsis = _clean_text(_first_match(body, r'<meta\s+name="description"\s+content="([^"]*)"'))
    poster = (
        _first_match(body, r'<meta\s+property="og:image"\s+content="([^"]+)"')
        or _first_match(body, r'<meta\s+name="twitter:image"\s+content="([^"]+)"')
        or _first_match(body, r'<link\s+rel="image_src"\s+href="([^"]+)"')
        or _first_match(body, r'<img[^>]+(?:class|id)="[^"]*(?:cover|poster|thumb|book|novel)[^"]*"[^>]+src="([^"]+)"')
        or _first_match(body, r'<img[^>]+src="([^"]+)"')
    )
    poster = urllib.parse.urljoin(get_newtoki_base(), html.unescape(poster or "")) if poster else ""
    episodes = parse_webtoon_episode_links(body)
    return {
        "title": title or "웹툰 상세",
        "sourceUrl": normalize_source_url(source_url),
        "poster": "/api/webtoon-image?url=" + urllib.parse.quote(poster, safe="") if poster else "",
        "synopsis": synopsis,
        "episodes": episodes,
    }


def parse_webtoon_episode_links(body):
    episodes = []
    seen = set()
    for href, block in re.findall(r'<a[^>]+class="ep-row-v2-link"[^>]+href="([^"]+)"[^>]*>(.*?)</a>', body or "", re.S | re.I):
        if "/webtoon/" not in href and "/novel/" not in href:
            continue
        url = normalize_source_url(html.unescape(href))
        if url in seen:
            continue
        seen.add(url)
        title = _clean_text(_first_match(block, r'<strong[^>]*>(.*?)</strong>') or block) or "회차"
        episodes.append({"title": title[:80], "sourceUrl": url})
    if episodes:
        return episodes
    for href, block in re.findall(r'<a[^>]+href="([^"]*(?:/webtoon/|/novel/)[^"]*)"[^>]*>(.*?)</a>', body or "", re.S | re.I):
        url = normalize_source_url(html.unescape(href))
        if url in seen:
            continue
        title = _clean_text(_first_match(block, r'<strong[^>]*>(.*?)</strong>') or _first_match(block, r'<span[^>]*>(.*?)</span>') or block)
        if not title:
            continue
        seen.add(url)
        episodes.append({"title": title[:80], "sourceUrl": url})
    return episodes


def handle_webtoon_api(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    if query.get("baseMode", ["auto"])[0] == "override":
        set_newtoki_base_override(query.get("baseOverride", [""])[0])
    else:
        clear_newtoki_base_override()

    if parsed_url.path == "/api/webtoon-image":
        _handle_webtoon_image_proxy(handler, parsed_url)
        return True

    if parsed_url.path == "/api/webtoons":
        plat = query.get("plat", [""])[0]
        mode = query.get("mode", ["ing"])[0]
        keyword = query.get("q", [""])[0].strip()
        search_type = query.get("search", ["title"])[0]
        sort_type = query.get("sort", ["bookmark"])[0]
        sort_value = {
            "bookmark": "hot",
            "views": "views",
        }.get(sort_type, "")
        try:
            base = get_newtoki_base()
            if keyword:
                params = {"q": keyword}
                if search_type == "author":
                    params["field"] = "author"
                target_url = urllib.parse.urljoin(base, "/search") + "?" + urllib.parse.urlencode(params)
            elif mode == "end":
                params = {}
                if plat and plat != "all":
                    params["plat"] = plat
                if sort_value:
                    params["sort"] = sort_value
                target_url = urllib.parse.urljoin(base, "/end") + (("?" + urllib.parse.urlencode(params)) if params else "")
            elif mode == "novel":
                params = {}
                if plat and plat != "all":
                    params["p"] = plat
                if sort_value:
                    params["sort"] = sort_value
                target_url = urllib.parse.urljoin(base, "/novel") + (("?" + urllib.parse.urlencode(params)) if params else "")
            else:
                params = {"cat": "all"}
                if plat and plat != "all":
                    params["plat"] = plat
                if sort_value:
                    params["sort"] = sort_value
                target_url = urllib.parse.urljoin(base, "/ing") + "?" + urllib.parse.urlencode(params)
            body = fetch_newtoki_html_with_retry(target_url)
            _send_json(handler, 200, {
                "items": parse_webtoon_items(body, None if keyword else mode),
                "plat": plat or "all",
                "mode": mode,
                "baseUrl": get_newtoki_base(),
            })
        except Exception as exc:
            _send_json(handler, 500, {"error": str(exc), "items": []})
        return True

    if parsed_url.path == "/api/webtoon-detail":
        source_url = query.get("url", [""])[0]
        if not source_url:
            _send_json(handler, 400, {"error": "Missing url"})
            return True
        try:
            body = fetch_newtoki_html(source_url)
            _send_json(handler, 200, parse_webtoon_detail(body, source_url))
        except Exception as exc:
            _send_json(handler, 500, {"error": str(exc)})
        return True

    return False


def _handle_webtoon_image_proxy(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    target_url = query.get("url", [""])[0]
    if not target_url.startswith("https://"):
        handler.send_response(403)
        handler.end_headers()
        return
    try:
        req = urllib.request.Request(target_url, headers={"User-Agent": "Mozilla/5.0", "Referer": get_newtoki_base() + "/"})
        with urllib.request.urlopen(req, timeout=10.0) as resp:
            content_type = resp.headers.get("Content-Type", "image/jpeg")
            data = resp.read()
        handler.send_response(200)
        handler.send_header("Content-Type", content_type)
        handler.send_header("Cache-Control", "public, max-age=1800")
        handler.end_headers()
        handler.wfile.write(data)
    except Exception as exc:
        handler.send_response(500)
        handler.end_headers()
        handler.wfile.write(str(exc).encode("utf-8"))


def _first_match(text, pattern):
    match = re.search(pattern, text or "", re.S | re.I)
    return html.unescape(match.group(1)) if match else ""


def _clean_text(value):
    return html.unescape(re.sub(r"<[^>]+>", "", value or "")).strip()


def _send_json(handler, status, payload):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(data)

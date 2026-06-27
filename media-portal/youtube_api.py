import json
import re
import time
import urllib.parse
import urllib.request


PROVIDER_TTL = 30 * 60
SEARCH_TTL = 10 * 60
COOLDOWN_SECONDS = 5 * 60
REQUEST_TIMEOUT = 9.0

provider_state = {}
search_cache = {}
thumb_cache = {}
provider_cache = {"expires_at": 0, "items": []}

SEED_PROVIDERS = [
    {"type": "invidious", "base": "https://yewtu.be"},
    {"type": "invidious", "base": "https://inv.nadeko.net"},
    {"type": "invidious", "base": "https://invidious.privacyredirect.com"},
    {"type": "invidious", "base": "https://invidious.tiekoetter.com"},
    {"type": "invidious", "base": "https://inv.tux.pizza"},
    {"type": "piped", "base": "https://pipedapi.kavin.rocks"},
    {"type": "piped", "base": "https://pipedapi.adminforge.de"},
    {"type": "piped", "base": "https://pipedapi.syncpundit.io"},
]


def handle_youtube_api(handler, parsed_url):
    if parsed_url.path == "/api/youtube/search":
        handle_youtube_search(handler, parsed_url)
        return True

    if parsed_url.path.startswith("/api/youtube/thumb/"):
        handle_youtube_thumb(handler, parsed_url)
        return True

    return False


def handle_youtube_search(handler, parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    keyword = (query.get("q", [""])[0] or "").strip()
    if not keyword:
        send_json(handler, 400, {"items": []})
        return

    cached = get_search_cache(keyword)
    if cached is not None:
        send_json(handler, 200, {"items": cached, "cached": True})
        return

    errors = []
    for provider in rank_providers(get_providers()):
        started = time.time()
        try:
            raw = search_provider(provider, keyword)
            items = map_and_dedupe(raw, provider["type"])[:40]
            if not items:
                raise ValueError("empty_results")
            mark_provider(provider, True, int((time.time() - started) * 1000))
            set_search_cache(keyword, items)
            send_json(handler, 200, {"items": items, "provider": provider["base"]})
            return
        except Exception:
            errors.append(f"{provider['type']}:{provider['base']}")
            mark_provider(provider, False, int((time.time() - started) * 1000))

    send_json(handler, 502, {
        "items": [],
        "error": "all_search_providers_failed",
        "tried": errors[:8],
    })


def get_search_cache(keyword):
    key = keyword.lower()
    cached = search_cache.get(key)
    if not cached or cached["expires_at"] < time.time():
        search_cache.pop(key, None)
        return None
    return cached["items"]


def set_search_cache(keyword, items):
    search_cache[keyword.lower()] = {
        "expires_at": time.time() + SEARCH_TTL,
        "items": items,
    }
    if len(search_cache) > 100:
        first_key = next(iter(search_cache))
        search_cache.pop(first_key, None)


def get_providers():
    global provider_cache
    if provider_cache["expires_at"] > time.time() and provider_cache["items"]:
        return provider_cache["items"]

    collected = []
    for collector in (collect_invidious, collect_piped):
        try:
            collected.extend(collector())
        except Exception:
            pass

    seen = set()
    items = []
    for provider in collected + SEED_PROVIDERS:
        base = clean_base(provider.get("base", ""))
        key = f"{provider.get('type')}:{base}"
        if base and key not in seen:
            seen.add(key)
            items.append({"type": provider.get("type"), "base": base})

    provider_cache = {
        "expires_at": time.time() + PROVIDER_TTL,
        "items": items,
    }
    return items


def collect_invidious():
    data = get_json("https://api.invidious.io/instances.json?sort_by=health")
    if not isinstance(data, list):
        return []

    providers = []
    for entry in data:
        if not isinstance(entry, list) or len(entry) < 2:
            continue
        meta = entry[1]
        if isinstance(meta, dict) and meta.get("api") and meta.get("uri"):
            providers.append({"type": "invidious", "base": meta["uri"]})
    return providers


def collect_piped():
    data = get_json("https://piped-instances.kavin.rocks/")
    items = data if isinstance(data, list) else data.get("instances", []) if isinstance(data, dict) else []
    providers = []
    for entry in items:
        if isinstance(entry, dict):
            base = entry.get("api_url") or entry.get("apiUrl") or entry.get("api")
        elif isinstance(entry, list) and len(entry) > 1:
            base = entry[1]
        else:
            base = None
        if base:
            providers.append({"type": "piped", "base": base})
    return providers


def rank_providers(providers):
    active = []
    now = time.time()
    for provider in providers:
        state = provider_state.get(provider_key(provider), {})
        if not state.get("cooldown_until") or state["cooldown_until"] < now:
            active.append(provider)
    active.sort(key=provider_score, reverse=True)
    return active[:12]


def provider_score(provider):
    state = provider_state.get(provider_key(provider))
    if not state:
        return 0
    return state.get("ok", 0) * 100 - state.get("fail", 0) * 50 - min(state.get("latency", 0), 10000) / 100


def mark_provider(provider, ok, latency):
    key = provider_key(provider)
    state = provider_state.get(key, {"ok": 0, "fail": 0, "latency": 0, "cooldown_until": 0})
    if ok:
        state["ok"] += 1
        state["fail"] = max(0, state["fail"] - 1)
        state["cooldown_until"] = 0
    else:
        state["fail"] += 1
        if state["fail"] >= 2:
            state["cooldown_until"] = time.time() + COOLDOWN_SECONDS
    state["latency"] = round((state["latency"] + latency) / 2) if state["latency"] else latency
    provider_state[key] = state


def provider_key(provider):
    return f"{provider['type']}:{provider['base']}"


def search_provider(provider, keyword):
    if provider["type"] == "piped":
        return search_piped(provider["base"], keyword)
    return search_invidious(provider["base"], keyword)


def search_invidious(base, keyword):
    merged = []
    for page in range(1, 4):
        params = urllib.parse.urlencode({"q": keyword, "type": "video", "page": str(page)})
        data = get_json(f"{base}/api/v1/search?{params}")
        if not isinstance(data, list) or not data:
            break
        merged.extend(data)
        if len(merged) >= 60:
            break
    return merged


def search_piped(base, keyword):
    params = urllib.parse.urlencode({"q": keyword, "filter": "videos"})
    data = get_json(f"{base}/search?{params}")
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        return data.get("items") or data.get("results") or []
    return []


def map_and_dedupe(raw, provider_type):
    seen = set()
    items = []
    for raw_item in raw:
        item = normalize_piped(raw_item) if provider_type == "piped" else normalize_invidious(raw_item)
        if item and item["id"] not in seen:
            seen.add(item["id"])
            items.append(item)
    return items


def normalize_invidious(item):
    if not isinstance(item, dict) or item.get("type") != "video" or not item.get("videoId"):
        return None

    video_id = item["videoId"]
    return {
        "id": video_id,
        "title": item.get("title") or f"YouTube video {video_id}",
        "channel": item.get("author") or "",
        "duration": format_duration(item.get("lengthSeconds")),
        "lengthSeconds": int(item.get("lengthSeconds") or 0),
        "views": item.get("viewCountText") or "",
        "viewCount": int(item.get("viewCount") or 0),
        "published": item.get("publishedText") or "",
        "publishedAt": int(item.get("published") or 0),
        "badges": [label for label in [
            "LIVE" if item.get("liveNow") else "",
            "8K" if item.get("is8k") else "",
            "4K" if item.get("is4k") else "",
            "자막" if item.get("hasCaptions") else "",
        ] if label],
        "thumbnail": f"/api/youtube/thumb/{video_id}",
    }


def normalize_piped(item):
    if not isinstance(item, dict):
        return None
    video_id = extract_video_id(item.get("url") or item.get("videoId") or item.get("id"))
    if not video_id:
        return None
    seconds = int(item.get("duration") or item.get("durationSeconds") or item.get("lengthSeconds") or 0)
    views = int(item.get("views") or item.get("viewCount") or 0)
    return {
        "id": video_id,
        "title": item.get("title") or f"YouTube video {video_id}",
        "channel": item.get("uploaderName") or item.get("uploader") or item.get("channel") or "",
        "duration": format_duration(seconds),
        "lengthSeconds": seconds,
        "views": format_views(views),
        "viewCount": views,
        "published": item.get("uploadedDate") or item.get("uploaded") or item.get("publishedText") or "",
        "publishedAt": int(item.get("uploaded") or item.get("published") or 0),
        "badges": ["LIVE"] if item.get("isLive") else [],
        "thumbnail": f"/api/youtube/thumb/{video_id}",
    }


def extract_video_id(value):
    if not value:
        return ""
    text = str(value)
    if re.match(r"^[a-zA-Z0-9_-]{11}$", text):
        return text
    match = re.search(r"(?:v=|/watch\?v=|/embed/|/shorts/|youtu\.be/)([a-zA-Z0-9_-]{11})", text)
    return match.group(1) if match else ""


def format_duration(value):
    try:
        total = int(value or 0)
    except Exception:
        return ""
    if total <= 0:
        return ""
    hours = total // 3600
    minutes = (total % 3600) // 60
    seconds = total % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"


def format_views(value):
    views = int(value or 0)
    if not views:
        return ""
    if views >= 1_000_000_000:
        return f"{round(views / 100_000_000) / 10}B views"
    if views >= 1_000_000:
        return f"{round(views / 100_000) / 10}M views"
    if views >= 1_000:
        return f"{round(views / 100) / 10}K views"
    return f"{views} views"


def clean_base(base):
    try:
        parsed = urllib.parse.urlparse(base)
        if parsed.scheme and parsed.netloc:
            return f"{parsed.scheme}://{parsed.netloc}"
    except Exception:
        pass
    return ""


def get_json(url):
    req = urllib.request.Request(
        str(url),
        headers={
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 LocalTube/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as response:
        if response.status < 200 or response.status >= 300:
            raise ValueError(f"upstream {response.status}")
        return json.loads(response.read().decode("utf-8", errors="replace"))


def handle_youtube_thumb(handler, parsed_url):
    video_id = parsed_url.path.rsplit("/", 1)[-1]
    video_id = re.sub(r"[^a-zA-Z0-9_-]", "", video_id)
    if not video_id:
        handler.send_response(404)
        handler.end_headers()
        handler.wfile.write(b"Not found")
        return

    try:
        image = thumb_cache.get(video_id)
        if not image:
            image = get_bytes(f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg")
            thumb_cache[video_id] = image
            if len(thumb_cache) > 200:
                first_key = next(iter(thumb_cache))
                thumb_cache.pop(first_key, None)
        handler.send_response(200)
        handler.send_header("Content-Type", "image/jpeg")
        handler.send_header("Cache-Control", "public, max-age=86400")
        handler.end_headers()
        handler.wfile.write(image)
    except Exception:
        handler.send_response(302)
        handler.send_header("Location", f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg")
        handler.send_header("Cache-Control", "no-store")
        handler.end_headers()


def get_bytes(url):
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            "User-Agent": "Mozilla/5.0 LocalTube/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=10.0) as response:
        if response.status < 200 or response.status >= 300:
            raise ValueError(f"thumbnail {response.status}")
        return response.read()


def send_json(handler, status, data):
    payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(payload)

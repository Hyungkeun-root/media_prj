import html
import json
import os
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone


SAVED_MUSIC_PATH = os.path.join(os.path.dirname(__file__), 'data', 'saved_music.json')


def send_json(handler, data, status=200):
    handler.send_response(status)
    handler.send_header('Content-Type', 'application/json; charset=utf-8')
    handler.send_header('Access-Control-Allow-Origin', '*')
    handler.end_headers()
    handler.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))


def load_saved_music():
    if not os.path.exists(SAVED_MUSIC_PATH):
        return []
    try:
        with open(SAVED_MUSIC_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def write_saved_music(items):
    os.makedirs(os.path.dirname(SAVED_MUSIC_PATH), exist_ok=True)
    with open(SAVED_MUSIC_PATH, 'w', encoding='utf-8') as f:
        json.dump(items, f, ensure_ascii=False, indent=2)


def music_key(item):
    return '|'.join([
        str(item.get('title', '')).strip().lower(),
        str(item.get('artist', '')).strip().lower(),
        str(item.get('album', '')).strip().lower()
    ])


def read_json_body(handler):
    length = int(handler.headers.get('Content-Length') or 0)
    if length <= 0:
        return {}
    raw = handler.rfile.read(length)
    return json.loads(raw.decode('utf-8'))


def strip_tags(value):
    value = re.sub(r'<[^>]*>', '', value or '')
    return re.sub(r'\s+', ' ', html.unescape(value).replace('\xa0', ' ')).strip()


def parse_duration_to_seconds(value):
    if not value:
        return 0
    parts = [p for p in value.split(':') if p.isdigit()]
    if len(parts) == 2:
        return int(parts[0]) * 60 + int(parts[1])
    if len(parts) == 3:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    return 0


def parse_korean_views(value):
    text = (value or '').replace('조회수', '').replace('회', '').replace(',', '').strip()
    try:
        if '억' in text:
            return int(float(text.replace('억', '').strip()) * 100000000)
        if '만' in text:
            return int(float(text.replace('만', '').strip()) * 10000)
        return int(re.sub(r'[^0-9]', '', text) or '0')
    except Exception:
        return 0


def parse_korean_views(value):
    text = strip_tags(value).lower()
    text = text.replace('\uc870\ud68c\uc218', '').replace('\ud68c', '').replace('views', '')
    text = text.replace(',', '').strip()
    match = re.search(r'([0-9]+(?:\.[0-9]+)?)\s*([\uc5b5\ub9cc\ucc9cmk]?)', text)
    if not match:
        return int(re.sub(r'[^0-9]', '', text) or '0')

    number = float(match.group(1))
    unit = match.group(2)
    multipliers = {
        '\uc5b5': 100000000,
        '\ub9cc': 10000,
        '\ucc9c': 1000,
        'm': 1000000,
        'k': 1000
    }
    return int(number * multipliers.get(unit, 1))


def normalize_match_text(value):
    text = strip_tags(value).lower()
    text = text.replace('′', "'").replace('’', "'").replace('`', "'")
    text = re.sub(r'[\(\)\[\]]+', ' ', text)
    text = re.sub(r'[^0-9a-z가-힣]+', ' ', text)
    return re.sub(r'\s+', ' ', text).strip()


def split_artist_names(value):
    names = []
    for part in re.split(r'[/,&]| and |\(|\)', strip_tags(value), flags=re.IGNORECASE):
        normalized = normalize_match_text(part)
        if normalized:
            names.append(normalized)
    return names


def score_youtube_candidate(candidate, song_title, song_artist, song_album):
    candidate_text = normalize_match_text(candidate.get('title', ''))
    channel_text = normalize_match_text(candidate.get('channel', ''))
    title_text = normalize_match_text(song_title)
    album_text = normalize_match_text(song_album)
    artist_names = split_artist_names(song_artist)
    score = 0
    title_score = 0

    if title_text and title_text in candidate_text:
        title_score += 100
    elif title_text:
        title_words = [word for word in title_text.split() if len(word) > 2]
        title_score += sum(18 for word in title_words if word in candidate_text)

    score += title_score
    if title_text and title_score <= 0:
        score -= 100

    artist_in_title = artist_names and any(name in candidate_text for name in artist_names)
    artist_in_channel = artist_names and any(name and name in channel_text for name in artist_names)
    if artist_in_title:
        score += 60
    if artist_in_channel:
        score += 55
    if artist_names and not artist_in_title and not artist_in_channel:
        score -= 120

    if album_text and album_text in candidate_text:
        score += 10

    preferred_words = ('official', 'audio', 'mv', 'm v', 'lyrics', 'lyric', '가사', 'topic')
    penalty_words = (
        '응원법', 'fanchant', 'challenge', '챌린지', 'teaser', '티저',
        'reaction', 'cover', '커버', 'dance practice', '1시간', 'hour',
        '직캠', 'fancam', 'fan cam', '무대', 'stage', 'live', '라이브',
        'concert', '콘서트', 'festival', '페스티벌', 'showcase', '쇼케이스',
        'special', '특집', '방송', 'radio', '라디오', 'session', '세션'
    )
    if any(word in candidate_text for word in preferred_words):
        score += 15
    if any(word in candidate_text for word in penalty_words):
        score -= 130

    duration = int(candidate.get('duration') or 0)
    if 180 <= duration <= 420:
        score += 15
    elif duration > 900:
        score -= 40

    return score


def is_trusted_music_channel(channel_name, song_artist):
    channel_text = normalize_match_text(channel_name)
    artist_names = split_artist_names(song_artist)
    trusted_words = (
        'topic', 'vevo', 'official', 'hybe', 'labels', 'belift', 'mnet',
        'kbs kpop', 'sbs kpop', 'mbc kpop', '1thek', 'stone music',
        'genie music', 'bugs', 'melon', 'warner music', 'sony music',
        'universal music', 'yg entertainment', 'jyp entertainment', 'sm entertainment'
    )

    if not channel_text:
        return False
    if any(word in channel_text for word in trusted_words):
        return True
    if artist_names and any(name and name in channel_text for name in artist_names):
        return True
    return False


def parse_melon_chart():
    url = 'https://www.melon.com/chart/'
    req = urllib.request.Request(
        url,
        headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': 'https://www.melon.com/'
        }
    )
    with urllib.request.urlopen(req, timeout=10.0) as res:
        body = res.read().decode('utf-8', errors='ignore')

    row_pattern = re.compile(r'<tr[^>]*lst(?:50|100)[^>]*>(.*?)</tr>', re.DOTALL)
    rank_pattern = re.compile(r'<span[^>]*class="[^"]*\brank\b[^"]*"[^>]*>(.*?)</span>', re.DOTALL)
    title_block_pattern = re.compile(r'<div[^>]*class="ellipsis rank01"[^>]*>(.*?)</div>', re.DOTALL)
    artist_block_pattern = re.compile(r'<div[^>]*class="ellipsis rank02"[^>]*>(.*?)</div>', re.DOTALL)
    album_block_pattern = re.compile(r'<div[^>]*class="ellipsis rank03"[^>]*>(.*?)</div>', re.DOTALL)
    link_text_pattern = re.compile(r'<a[^>]*>(.*?)</a>', re.DOTALL)
    image_pattern = re.compile(r'<img[^>]+src="([^"]+)"', re.DOTALL)

    chart = []
    for row in row_pattern.finditer(body):
        row_html = row.group(1)
        rank_match = rank_pattern.search(row_html)
        title_block_match = title_block_pattern.search(row_html)
        artist_block_match = artist_block_pattern.search(row_html)
        album_block_match = album_block_pattern.search(row_html)
        image_match = image_pattern.search(row_html)

        if not rank_match or not title_block_match:
            continue

        title_links = link_text_pattern.findall(title_block_match.group(1))
        album_links = link_text_pattern.findall(album_block_match.group(1)) if album_block_match else []

        artists = []
        if artist_block_match:
            artists = [strip_tags(a) for a in link_text_pattern.findall(artist_block_match.group(1))]
            artists = [a for a in artists if a]
            artists = list(dict.fromkeys(artists))

        chart.append({
            'rank': int(strip_tags(rank_match.group(1)) or len(chart) + 1),
            'title': strip_tags(title_links[0]) if title_links else strip_tags(title_block_match.group(1)),
            'artist': ', '.join(artists) if artists else '아티스트 정보 없음',
            'album': strip_tags(album_links[0]) if album_links else '앨범 정보 없음',
            'image': html.unescape(image_match.group(1)) if image_match else ''
        })

        if len(chart) >= 100:
            break

    if not chart:
        raise Exception('Melon chart rows not found')
    return chart


def parse_melon_song_search(keyword):
    def normalize_image_url(value):
        value = html.unescape(value or '').strip()
        if value.startswith('//'):
            return 'https:' + value
        if value.startswith('/'):
            return 'https://search.melon.com' + value
        return value

    def attr_value(attrs, name):
        match = re.search(rf'{name}\s*=\s*"([^"]*)"', attrs, re.DOTALL)
        return html.unescape(match.group(1)).strip() if match else ''

    results = []
    seen_song_ids = set()
    item_pattern = re.compile(
        r'<li\b(?=[^>]*class="[^"]*\blist_item\b[^"]*")(?P<attrs>[^>]*)>(?P<body>.*?)</li>',
        re.DOTALL
    )

    for start_index in (1, 26):
        params = {
            'cpId': 'WP10',
            'cpKey': '',
            'memberKey': '0',
            'keyword': keyword,
            'orderBy': '0',
            'kkoSpl': 'Y',
            'kkoDpType': '',
            'mwkLogType': 'T',
            'dpCd': '',
            'startIndex': str(start_index),
            'pageSize': '25'
        }
        url = 'https://search.melon.com/search/mobile4web/searchsong_list.htm?' + urllib.parse.urlencode(params)
        referer = 'https://search.melon.com/search/searchMcom.htm?' + urllib.parse.urlencode({
            's': keyword,
            'kkoSpl': 'Y',
            'kkoDpType': '',
            'mwkLogType': 'T'
        })
        req = urllib.request.Request(
            url,
            headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Referer': referer
            }
        )
        with urllib.request.urlopen(req, timeout=10.0) as res:
            body = res.read().decode('utf-8', errors='ignore')

        for item_match in item_pattern.finditer(body):
            attrs = item_match.group('attrs')
            song_id = attr_value(attrs, 'd-songId')
            if song_id and song_id in seen_song_ids:
                continue
            if song_id:
                seen_song_ids.add(song_id)

            title = attr_value(attrs, 'd-songName')
            artist = attr_value(attrs, 'd-artistName')
            album = attr_value(attrs, 'd-albumName')
            image = normalize_image_url(attr_value(attrs, 'd-albumImage'))

            if not title:
                continue

            results.append({
                'rank': len(results) + 1,
                'title': title,
                'artist': artist or '아티스트 정보 없음',
                'album': album or '앨범 정보 없음',
                'image': image
            })

            if len(results) >= 50:
                break

        if len(results) >= 50:
            break

    if not results:
        raise Exception('Melon search rows not found')
    return results


def walk_json(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk_json(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk_json(child)


def text_runs(value):
    if not isinstance(value, dict):
        return ''
    if 'simpleText' in value:
        return value.get('simpleText') or ''
    runs = value.get('runs') or []
    return ''.join(run.get('text', '') for run in runs if isinstance(run, dict))


def collect_youtube_candidates(query, song_artist):
    search_url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(query)
    req = urllib.request.Request(
        search_url,
        headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7'
        }
    )
    with urllib.request.urlopen(req, timeout=10.0) as res:
        body = res.read().decode('utf-8', errors='ignore')

    match = re.search(r'var ytInitialData = (\{.*?\});</script>', body, re.DOTALL)
    if not match:
        match = re.search(r'ytInitialData"\]\s*=\s*(\{.*?\});', body, re.DOTALL)
    if not match:
        raise Exception('YouTube search data not found')

    data = json.loads(match.group(1))
    candidates = []
    for item in walk_json(data):
        renderer = item.get('videoRenderer')
        if not renderer:
            continue
        video_id = renderer.get('videoId')
        video_title = text_runs(renderer.get('title'))
        channel_name = (
            text_runs(renderer.get('ownerText')) or
            text_runs(renderer.get('longBylineText')) or
            text_runs(renderer.get('shortBylineText'))
        )
        duration = parse_duration_to_seconds(text_runs(renderer.get('lengthText')))
        views = parse_korean_views(text_runs(renderer.get('viewCountText')))
        if video_id and 130 <= duration < 480 and is_trusted_music_channel(channel_name, song_artist):
            candidates.append({
                'videoId': video_id,
                'title': video_title,
                'channel': channel_name,
                'duration': duration,
                'views': views
            })
    return candidates


def find_youtube_match(query, song_title='', song_artist='', song_album=''):
    search_queries = list(dict.fromkeys([
        query,
        f"{song_title} {song_artist} official mv".strip()
    ]))
    candidates = []
    seen_video_ids = set()
    for search_query in search_queries:
        for candidate in collect_youtube_candidates(search_query, song_artist):
            video_id = candidate.get('videoId')
            if not video_id or video_id in seen_video_ids:
                continue
            seen_video_ids.add(video_id)
            candidates.append(candidate)

    if not candidates:
        raise Exception('No trusted YouTube music candidate between 2:10 and 8 minutes')
    for candidate in candidates:
        candidate['matchScore'] = score_youtube_candidate(candidate, song_title, song_artist, song_album)
    candidates = [candidate for candidate in candidates if candidate['matchScore'] > 0]
    if not candidates:
        raise Exception('No trusted YouTube music candidate with matching title')
    candidates.sort(key=lambda item: (item['matchScore'], item['views']), reverse=True)
    best = dict(candidates[0])
    best['alternatives'] = [dict(candidate) for candidate in candidates[1:8]]
    return best


def handle_music_api(handler, parsed_url):
    if parsed_url.path not in ('/api/music/melon-chart', '/api/melon-chart', '/api/music/melon-search', '/api/music/youtube-match', '/api/youtube-match', '/api/music/saved'):
        return False

    if parsed_url.path == '/api/music/saved':
        send_json(handler, {"items": load_saved_music()})
        return True

    if parsed_url.path in ('/api/music/melon-chart', '/api/melon-chart'):
        try:
            send_json(handler, {"items": parse_melon_chart(), "source": "melon"})
        except Exception as e:
            send_json(handler, {"error": str(e)}, status=500)
        return True

    if parsed_url.path == '/api/music/melon-search':
        query = urllib.parse.parse_qs(parsed_url.query)
        keyword = query.get('q', [''])[0].strip()
        if not keyword:
            send_json(handler, {"error": "Missing search keyword"}, status=400)
            return True
        try:
            send_json(handler, {"items": parse_melon_song_search(keyword), "source": "melon-search", "query": keyword})
        except Exception as e:
            send_json(handler, {"error": str(e)}, status=500)
        return True

    query = urllib.parse.parse_qs(parsed_url.query)
    title = query.get('title', [''])[0]
    artist = query.get('artist', [''])[0]
    album = query.get('album', [''])[0]
    search_query = f"{title} {artist} {album}".strip()

    if not title or not artist:
        send_json(handler, {"error": "Missing title or artist parameter"}, status=400)
        return True

    try:
        send_json(handler, find_youtube_match(search_query, title, artist, album))
    except Exception as e:
        send_json(handler, {"error": str(e)}, status=500)
    return True


def handle_music_post_api(handler, parsed_url):
    if parsed_url.path not in ('/api/music/save', '/api/music/delete'):
        return False

    try:
        item = read_json_body(handler)
    except Exception as e:
        send_json(handler, {"error": f"Invalid JSON body: {e}"}, status=400)
        return True

    required = ['title', 'artist', 'album']
    if any(not str(item.get(field, '')).strip() for field in required):
        send_json(handler, {"error": "Missing required music fields"}, status=400)
        return True

    saved = load_saved_music()
    key = music_key(item)
    existing = next((entry for entry in saved if music_key(entry) == key), None)

    if parsed_url.path == '/api/music/delete':
        if not existing:
            send_json(handler, {"deleted": False})
            return True
        next_saved = [entry for entry in saved if music_key(entry) != key]
        write_saved_music(next_saved)
        send_json(handler, {"deleted": True})
        return True

    if existing:
        send_json(handler, {"saved": existing, "created": False})
        return True

    saved_item = {
        "title": str(item.get('title', '')).strip(),
        "artist": str(item.get('artist', '')).strip(),
        "album": str(item.get('album', '')).strip(),
        "image": str(item.get('image', '')).strip(),
        "sourceRank": item.get('rank'),
        "savedAt": datetime.now(timezone.utc).isoformat()
    }
    saved.insert(0, saved_item)
    write_saved_music(saved)
    send_json(handler, {"saved": saved_item, "created": True})
    return True

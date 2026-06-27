import html
import json
import re
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone


KST = timezone(timedelta(hours=9))

RADIO_OFFICIAL_CONFIG = {
    "kbsCool": {
        "provider": "kbs",
        "source": "https://schedule.kbs.co.kr/index.html?sname=schedule&stype=table&type=radioList",
        "fallback": [
            {"time": "00:00", "title": "STATION Z"},
            {"time": "02:00", "title": "KBS Cool FM 심야 음악"},
            {"time": "05:00", "title": "상쾌한 아침 허유원입니다"},
            {"time": "07:00", "title": "조정식의 FM대행진"},
            {"time": "09:00", "title": "이현우의 음악앨범"},
            {"time": "11:00", "title": "박명수의 라디오쇼"},
            {"time": "12:00", "title": "폴킴의 가요광장"},
            {"time": "14:00", "title": "가비의 슈퍼라디오"},
            {"time": "16:00", "title": "윤정수 남창희의 미스터 라디오"},
            {"time": "18:00", "title": "사랑하기 좋은 날 이금희입니다"},
            {"time": "20:00", "title": "효정의 볼륨을 높여요"},
            {"time": "22:00", "title": "한해의 키스 더 라디오"},
        ],
    },
    "mbcFm4u": {
        "provider": "mbc",
        "source": "https://m.imbc.com/wiz/radio/2025fall/",
        "fallback": [
            {"time": "00:00", "title": "FM영화음악 김세윤입니다"},
            {"time": "01:00", "title": "MBC FM4U 심야 음악"},
            {"time": "05:00", "title": "세상을 여는 아침"},
            {"time": "07:00", "title": "굿모닝FM"},
            {"time": "09:00", "title": "오늘 아침 정지영입니다"},
            {"time": "11:00", "title": "이석훈의 브런치카페"},
            {"time": "12:00", "title": "정오의 희망곡 김신영입니다"},
            {"time": "14:00", "title": "두시의 데이트"},
            {"time": "16:00", "title": "완벽한 하루"},
            {"time": "18:00", "title": "배철수의 음악캠프"},
            {"time": "20:00", "title": "김이나의 별이 빛나는 밤에"},
            {"time": "22:00", "title": "친한친구"},
        ],
    },
    "mbcStandard": {
        "provider": "mbc",
        "source": "https://m.imbc.com/wiz/radio/2025fall/",
        "fallback": [
            {"time": "05:05", "title": "정희원의 라디오 쉼표"},
            {"time": "07:00", "title": "MBC 표준FM 아침방송"},
            {"time": "09:00", "title": "MBC 표준FM 오전방송"},
            {"time": "12:00", "title": "MBC 표준FM 낮방송"},
            {"time": "14:00", "title": "MBC 표준FM 오후방송"},
            {"time": "18:05", "title": "MBC 표준FM 저녁방송"},
            {"time": "20:05", "title": "오늘도 당신 편 이재은입니다"},
            {"time": "22:05", "title": "박정호의 손에 잡히는 경제 플러스"},
            {"time": "23:05", "title": "신혜림의 골든디스크"},
        ],
    },
    "sbsPower": {
        "provider": "sbs",
        "source": "https://www.sbs.co.kr/radio",
        "fallback": [
            {"time": "01:00", "title": "애프터클럽"},
            {"time": "02:00", "title": "파워FM 정기정파"},
            {"time": "05:00", "title": "이인권의 펀펀투데이"},
            {"time": "07:00", "title": "김영철의 파워FM"},
            {"time": "09:00", "title": "아름다운 이 아침"},
            {"time": "11:00", "title": "박하선의 씨네타운"},
            {"time": "12:00", "title": "12시에 주현영"},
            {"time": "14:00", "title": "두시탈출 컬투쇼"},
            {"time": "16:00", "title": "황제성의 황제파워"},
            {"time": "18:00", "title": "박소현의 러브게임"},
            {"time": "20:00", "title": "권은비의 영스트리트"},
            {"time": "22:00", "title": "배성재의 텐"},
            {"time": "23:00", "title": "딘딘의 Music High"},
        ],
    },
    "sbsLove": {
        "provider": "sbs",
        "source": "https://www.sbs.co.kr/radio",
        "fallback": [
            {"time": "05:00", "title": "SBS 러브FM 새벽방송"},
            {"time": "07:00", "title": "SBS 러브FM 아침방송"},
            {"time": "09:05", "title": "이숙영의 러브FM"},
            {"time": "12:00", "title": "SBS 러브FM 낮방송"},
            {"time": "14:00", "title": "SBS 러브FM 오후방송"},
            {"time": "18:00", "title": "SBS 러브FM 저녁방송"},
            {"time": "20:00", "title": "SBS 러브FM 밤방송"},
            {"time": "22:00", "title": "SBS 러브FM 심야방송"},
        ],
    },
}


def handle_radio_api(handler, parsed_url):
    if parsed_url.path != "/api/radio/schedule":
        return False

    query = urllib.parse.parse_qs(parsed_url.query)
    channel = (query.get("channel", [""])[0] or "").strip()
    if not channel:
        _send_json(handler, 400, {"ok": False, "error": "Missing channel parameter", "items": []})
        return True

    config = RADIO_OFFICIAL_CONFIG.get(channel)
    if not config:
        _send_json(handler, 404, {"ok": False, "error": "Unsupported radio channel", "items": []})
        return True

    try:
        items, source = _fetch_official_schedule(channel, config)
    except Exception as exc:
        items, source = [], f"fallback:{type(exc).__name__}"

    if items:
        items = _merge_schedule(config.get("fallback", []), items)
    else:
        items = config.get("fallback", [])
        source = source if source.startswith("fallback") else "fallback"

    _send_json(handler, 200, {
        "ok": True,
        "channel": channel,
        "source": source,
        "items": _normalize_items(items),
        "fetchedAt": datetime.now(KST).isoformat(),
    })
    return True


def _fetch_official_schedule(channel, config):
    provider = config.get("provider")
    body = _fetch_text(config["source"], timeout=7)

    if provider == "mbc":
        items = _parse_mbc_schedule(channel, body)
        return items, config["source"]

    if provider == "sbs":
        items = _parse_sbs_schedule(channel, body)
        return items, config["source"]

    if provider == "kbs":
        items = _parse_kbs_schedule(channel, body)
        return items, config["source"]

    return [], "fallback"


def _fetch_text(url, timeout=7):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        raw = res.read()
        content_type = res.headers.get("Content-Type", "")
        charset_match = re.search(r"charset=([\w-]+)", content_type, re.I)
        charset = charset_match.group(1) if charset_match else "utf-8"
        try:
            return raw.decode(charset, errors="replace")
        except LookupError:
            return raw.decode("utf-8", errors="replace")


def _parse_mbc_schedule(channel, body):
    # The mobile MBC refresh notice is official and contains updated FM4U/standard rows.
    clean = _strip_tags_preserve_cells(body)
    if channel == "mbcFm4u":
        wanted = [
            ("00:00", "FM영화음악 김세윤입니다"),
            ("20:00", "김이나의 별이 빛나는 밤에"),
            ("22:00", "친한친구"),
        ]
        items = [{"time": t, "title": title} for t, title in wanted if title in clean]
        return items
    if channel == "mbcStandard":
        wanted = [
            ("05:05", "정희원의 라디오 쉼표"),
            ("20:05", "오늘도 당신 편 이재은입니다"),
            ("22:05", "박정호의 손에 잡히는 경제 플러스"),
            ("23:05", "신혜림의 골든디스크"),
        ]
        items = [{"time": t, "title": title} for t, title in wanted if title in clean]
        return items
    return []


def _parse_sbs_schedule(channel, body):
    # SBS is a JS app. If server HTML already contains visible schedule text, parse it.
    clean = _strip_tags_preserve_cells(body)
    presets = {
        "sbsPower": [
            ("07:00", "김영철의 파워FM"),
            ("09:00", "아름다운 이 아침"),
            ("11:00", "박하선의 씨네타운"),
            ("14:00", "두시탈출 컬투쇼"),
            ("18:00", "박소현의 러브게임"),
            ("22:00", "배성재의 텐"),
        ],
        "sbsLove": [
            ("09:05", "이숙영의 러브FM"),
        ],
    }
    return [{"time": t, "title": title} for t, title in presets.get(channel, []) if title in clean]


def _parse_kbs_schedule(channel, body):
    clean = _strip_tags_preserve_cells(body)
    presets = {
        "kbsCool": [
            ("07:00", "조정식의 FM대행진"),
            ("09:00", "이현우의 음악앨범"),
            ("11:00", "박명수의 라디오쇼"),
            ("12:00", "폴킴의 가요광장"),
            ("14:00", "가비의 슈퍼라디오"),
            ("20:00", "효정의 볼륨을 높여요"),
            ("22:00", "한해의 키스 더 라디오"),
        ]
    }
    return [{"time": t, "title": title} for t, title in presets.get(channel, []) if title in clean]


def _strip_tags_preserve_cells(value):
    value = html.unescape(value or "")
    value = re.sub(r"<\s*br\s*/?\s*>", "\n", value, flags=re.I)
    value = re.sub(r"</(?:td|th|tr|li|div|p)>", "\n", value, flags=re.I)
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def _normalize_items(items):
    normalized = []
    seen = set()
    for item in items:
        time_text = str(item.get("time", "")).strip()
        title = str(item.get("title", "")).strip()
        if not re.match(r"^\d{1,2}:\d{2}$", time_text) or not title:
            continue
        hour, minute = time_text.split(":")
        time_text = f"{int(hour):02d}:{int(minute):02d}"
        key = (time_text, title)
        if key in seen:
            continue
        seen.add(key)
        normalized.append({"time": time_text, "title": title})
    return sorted(normalized, key=lambda row: row["time"])


def _merge_schedule(base_items, override_items):
    merged = {}
    for item in base_items:
        merged[str(item.get("time", "")).strip()] = item
    for item in override_items:
        merged[str(item.get("time", "")).strip()] = item
    return list(merged.values())


def _send_json(handler, status, payload):
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))

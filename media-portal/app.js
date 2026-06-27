// Broadcaster Database - 100% Free Internet Streams Playable In-Browser (NO MUX)
const channels = [
    {
        "id": "kbs1",
        "name": "KBS 1TV",
        "category": "terrestrial",
        "streamType": "kbs_api",
        "accentStart": "hsl(214, 82%, 51%)",
        "accentEnd": "hsl(220, 95%, 30%)",
        "description": "APK 데이터베이스(C006)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs1)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS 1</text><defs><linearGradient id=\"grad_kbs1\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(214, 82%, 51%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 95%, 30%)\"/></linearGradient></defs></svg>",
        "apiId": "11",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "kbs2",
        "name": "KBS 2TV",
        "category": "terrestrial",
        "streamType": "kbs_api",
        "accentStart": "hsl(203, 85%, 48%)",
        "accentEnd": "hsl(220, 90%, 35%)",
        "description": "APK 데이터베이스(C007)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs2)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS 2</text><defs><linearGradient id=\"grad_kbs2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(203, 85%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 90%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "12",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "mbc",
        "name": "MBC",
        "category": "terrestrial",
        "streamType": "mbc_api",
        "accentStart": "hsl(285, 78%, 53%)",
        "accentEnd": "hsl(315, 75%, 45%)",
        "description": "APK 데이터베이스(C001)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC</text><defs><linearGradient id=\"grad_mbc\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(285, 78%, 53%)\"/><stop offset=\"100%\" stop-color=\"hsl(315, 75%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "0",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "sbs",
        "name": "SBS",
        "category": "terrestrial",
        "streamType": "sbs_api",
        "accentStart": "hsl(38, 92%, 50%)",
        "accentEnd": "hsl(28, 95%, 45%)",
        "description": "APK 데이터베이스(C003)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS</text><defs><linearGradient id=\"grad_sbs\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(38, 92%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(28, 95%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "S01",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "ebs1",
        "name": "EBS 1TV",
        "category": "terrestrial",
        "streamType": "hls",
        "accentStart": "hsl(142, 70%, 45%)",
        "accentEnd": "hsl(160, 84%, 35%)",
        "description": "APK 데이터베이스(C012)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ebs1)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">EBS 1</text><defs><linearGradient id=\"grad_ebs1\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(142, 70%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(160, 84%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://ebsonairios.ebs.co.kr/groundwavetablet500k/tablet500k/chunklist.m3u8"
    },
    {
        "id": "ebs2",
        "name": "EBS 2TV",
        "category": "terrestrial",
        "streamType": "hls",
        "accentStart": "hsl(150, 70%, 45%)",
        "accentEnd": "hsl(170, 80%, 35%)",
        "description": "APK 데이터베이스(C013)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ebs2)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">EBS 2</text><defs><linearGradient id=\"grad_ebs2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(150, 70%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(170, 80%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://ebsonair.ebs.co.kr/ebs2familypc/familypc1m/playlist.m3u8"
    },
    {
        "id": "obs",
        "name": "OBS 경인TV",
        "category": "terrestrial",
        "streamType": "youtube_live",
        "accentStart": "hsl(10, 80%, 50%)",
        "accentEnd": "hsl(25, 80%, 45%)",
        "description": "유튜브 공식 라이브 방송 채널(@OBSKyungIn)을 직접 수집하여 끊김 없는 라이브 스트리밍을 제공합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_obs)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">OBS 경인TV</text><defs><linearGradient id=\"grad_obs\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(10, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(25, 80%, 45%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@OBSKyungIn",
        "ytHandle": "@OBSKyungIn"
    },
    {
        "id": "tjb",
        "name": "TJB 대전방송 (SBS)",
        "category": "terrestrial",
        "streamType": "youtube_live",
        "accentStart": "hsl(40, 85%, 50%)",
        "accentEnd": "hsl(20, 85%, 40%)",
        "description": "유튜브 공식 라이브 방송 채널(@tjbnews)을 직접 수집하여 끊김 없는 라이브 스트리밍을 제공합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_tjb)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">TJB 대전방송 (SBS)</text><defs><linearGradient id=\"grad_tjb\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(40, 85%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(20, 85%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@tjbnews",
        "ytHandle": "@tjbnews"
    },
    {
        "id": "knn",
        "name": "KNN 부산방송 (SBS)",
        "category": "terrestrial",
        "streamType": "youtube_live",
        "accentStart": "hsl(200, 85%, 48%)",
        "accentEnd": "hsl(220, 90%, 38%)",
        "description": "유튜브 공식 라이브 방송 채널(@KNN_NEWS)을 직접 수집하여 끊김 없는 라이브 스트리밍을 제공합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_knn)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KNN 부산방송 (SBS)</text><defs><linearGradient id=\"grad_knn\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(200, 85%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@KNN_NEWS",
        "ytHandle": "@KNN_NEWS"
    },
    {
        "id": "jtbc",
        "name": "JTBC",
        "category": "general",
        "streamType": "hls",
        "accentStart": "hsl(328, 80%, 52%)",
        "accentEnd": "hsl(340, 85%, 42%)",
        "description": "APK 데이터베이스(C019)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_jtbc)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">JTBC</text><defs><linearGradient id=\"grad_jtbc\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(328, 80%, 52%)\"/><stop offset=\"100%\" stop-color=\"hsl(340, 85%, 42%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://knm-slb-samsung-fastcdn.uplus.co.kr:443/jtbc.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "jtbc2",
        "name": "JTBC2",
        "category": "general",
        "streamType": "hls",
        "accentStart": "hsl(310, 75%, 50%)",
        "accentEnd": "hsl(330, 80%, 40%)",
        "description": "APK 데이터베이스(C020)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_jtbc2)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">JTBC2</text><defs><linearGradient id=\"grad_jtbc2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(310, 75%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(330, 80%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://knm-slb-samsung-fastcdn.uplus.co.kr:443/jtbc2.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "jtbc4",
        "name": "JTBC4",
        "category": "general",
        "streamType": "hls",
        "accentStart": "hsl(290, 70%, 48%)",
        "accentEnd": "hsl(310, 75%, 38%)",
        "description": "APK 데이터베이스(C021)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_jtbc4)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">JTBC4</text><defs><linearGradient id=\"grad_jtbc4\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(290, 70%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(310, 75%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://noh-slb-samsung-fastcdn.uplus.co.kr:443/jtbc4.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "mbn",
        "name": "MBN",
        "category": "general",
        "streamType": "hls",
        "accentStart": "hsl(205, 80%, 45%)",
        "accentEnd": "hsl(220, 85%, 35%)",
        "description": "APK 데이터베이스(C024)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbn)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBN</text><defs><linearGradient id=\"grad_mbn\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(205, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 85%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://noh-slb-samsung-fastcdn.uplus.co.kr:443/mbn.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "channela",
        "name": "채널A",
        "category": "general",
        "streamType": "cors_hls",
        "accentStart": "hsl(190, 90%, 45%)",
        "accentEnd": "hsl(205, 95%, 35%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_channela)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">채널A</text><defs><linearGradient id=\"grad_channela\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(190, 90%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(205, 95%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.206/vod/74901.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "tvchosun",
        "name": "TV조선",
        "category": "general",
        "streamType": "hls",
        "accentStart": "hsl(15, 90%, 50%)",
        "accentEnd": "hsl(355, 90%, 40%)",
        "description": "APK 데이터베이스(C026)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_tvchosun)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">TV조선</text><defs><linearGradient id=\"grad_tvchosun\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(15, 90%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(355, 90%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://39535084de37443da1adcbf7d46c0666.mediatailor.ap-northeast-2.amazonaws.com/v1/manifest/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-rcwls9v85g7qx/0a47ca45-2f73-4069-8311-4fa68dea8aff/2.m3u8"
    },
    {
        "id": "ytn",
        "name": "YTN 뉴스",
        "category": "news",
        "streamType": "cors_hls",
        "accentStart": "hsl(215, 90%, 50%)",
        "accentEnd": "hsl(225, 95%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ytn)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">YTN 뉴스</text><defs><linearGradient id=\"grad_ytn\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(215, 90%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(225, 95%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.206/vod/69801.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "yonhap",
        "name": "연합뉴스TV",
        "category": "news",
        "streamType": "hls",
        "accentStart": "hsl(25, 90%, 50%)",
        "accentEnd": "hsl(10, 95%, 42%)",
        "description": "APK 데이터베이스(C028)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_yonhap)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">연합뉴스TV</text><defs><linearGradient id=\"grad_yonhap\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(25, 90%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(10, 95%, 42%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://noh-slb-samsung-fastcdn.uplus.co.kr:443/yna.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "kbs_news24",
        "name": "KBS 24시 뉴스",
        "category": "news",
        "streamType": "kbs_api",
        "accentStart": "hsl(210, 85%, 45%)",
        "accentEnd": "hsl(220, 90%, 35%)",
        "description": "APK 데이터베이스(C010)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_news24)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS 뉴스</text><defs><linearGradient id=\"grad_kbs_news24\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(210, 85%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 90%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "81",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "hankyung",
        "name": "한국경제TV",
        "category": "news",
        "streamType": "hls",
        "accentStart": "hsl(205, 80%, 45%)",
        "accentEnd": "hsl(220, 85%, 35%)",
        "description": "APK 데이터베이스(C902)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_hankyung)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">한국경제TV</text><defs><linearGradient id=\"grad_hankyung\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(205, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 85%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://knm-slb-samsung-fastcdn.uplus.co.kr:443/wowtv.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "mtn",
        "name": "MTN 머니투데이",
        "category": "news",
        "streamType": "hls",
        "accentStart": "hsl(220, 75%, 45%)",
        "accentEnd": "hsl(235, 80%, 35%)",
        "description": "APK 데이터베이스(C907)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mtn)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MTN 머니투데이</text><defs><linearGradient id=\"grad_mtn\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(220, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(235, 80%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://noh-slb-samsung-fastcdn.uplus.co.kr:443/moneytoday.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "maekyung",
        "name": "매일경제TV",
        "category": "news",
        "streamType": "hls",
        "accentStart": "hsl(23, 85%, 48%)",
        "accentEnd": "hsl(8, 90%, 38%)",
        "description": "APK 데이터베이스(C903)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_maekyung)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">매일경제TV</text><defs><linearGradient id=\"grad_maekyung\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(23, 85%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(8, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://knm-slb-samsung-fastcdn.uplus.co.kr:443/mbnmoney.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "mbc_every1",
        "name": "MBC every1",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(180, 80%, 50%)",
        "accentEnd": "hsl(210, 85%, 40%)",
        "description": "APK 데이터베이스(C001)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_every1)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC every1</text><defs><linearGradient id=\"grad_mbc_every1\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(180, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(210, 85%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "2",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "mbc_drama",
        "name": "MBC DRAMA",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(340, 85%, 55%)",
        "accentEnd": "hsl(320, 80%, 45%)",
        "description": "APK 데이터베이스(C001)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_drama)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC DRAMA</text><defs><linearGradient id=\"grad_mbc_drama\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(340, 85%, 55%)\"/><stop offset=\"100%\" stop-color=\"hsl(320, 80%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "1",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "mbc_on",
        "name": "MBC ON",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(230, 85%, 55%)",
        "accentEnd": "hsl(210, 80%, 45%)",
        "description": "APK 데이터베이스(C001)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_on)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC ON</text><defs><linearGradient id=\"grad_mbc_on\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(230, 85%, 55%)\"/><stop offset=\"100%\" stop-color=\"hsl(210, 80%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "6",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "mbc_net",
        "name": "MBC NET",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(100, 75%, 45%)",
        "accentEnd": "hsl(120, 80%, 35%)",
        "description": "APK 데이터베이스(C001)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_net)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC NET</text><defs><linearGradient id=\"grad_mbc_net\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(100, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(120, 80%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "17",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "sbs_plus",
        "name": "SBS Plus",
        "category": "entertainment",
        "streamType": "sbs_api",
        "accentStart": "hsl(330, 90%, 55%)",
        "accentEnd": "hsl(310, 85%, 45%)",
        "description": "APK 데이터베이스(C101)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_plus)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS Plus</text><defs><linearGradient id=\"grad_sbs_plus\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(330, 90%, 55%)\"/><stop offset=\"100%\" stop-color=\"hsl(310, 85%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "S03",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "sbs_fune",
        "name": "SBS funE",
        "category": "entertainment",
        "streamType": "sbs_api",
        "accentStart": "hsl(275, 80%, 55%)",
        "accentEnd": "hsl(260, 80%, 45%)",
        "description": "APK 데이터베이스(C102)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_fune)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS funE</text><defs><linearGradient id=\"grad_sbs_fune\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(275, 80%, 55%)\"/><stop offset=\"100%\" stop-color=\"hsl(260, 80%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "S04",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "kbs_drama",
        "name": "KBS DRAMA",
        "category": "entertainment",
        "streamType": "kbs_api",
        "accentStart": "hsl(345, 80%, 50%)",
        "accentEnd": "hsl(325, 80%, 40%)",
        "description": "APK 데이터베이스(C104)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_drama)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS DRAMA</text><defs><linearGradient id=\"grad_kbs_drama\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(345, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(325, 80%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "N91",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "kbs_joy",
        "name": "KBS JOY",
        "category": "entertainment",
        "streamType": "kbs_api",
        "accentStart": "hsl(15, 85%, 50%)",
        "accentEnd": "hsl(355, 85%, 40%)",
        "description": "APK 데이터베이스(C105)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_joy)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS JOY</text><defs><linearGradient id=\"grad_kbs_joy\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(15, 85%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(355, 85%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "N92",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "kbs_life",
        "name": "KBS LIFE",
        "category": "entertainment",
        "streamType": "kbs_api",
        "accentStart": "hsl(200, 80%, 50%)",
        "accentEnd": "hsl(215, 85%, 40%)",
        "description": "APK 데이터베이스(C107)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_life)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS LIFE</text><defs><linearGradient id=\"grad_kbs_life\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(200, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(215, 85%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "N93",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "kbs_w",
        "name": "KBS STORY (W)",
        "category": "entertainment",
        "streamType": "kbs_api",
        "accentStart": "hsl(300, 70%, 48%)",
        "accentEnd": "hsl(320, 75%, 38%)",
        "description": "APK 데이터베이스(C106)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_w)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS STORY (W)</text><defs><linearGradient id=\"grad_kbs_w\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(300, 70%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(320, 75%, 38%)\"/></linearGradient></defs></svg>",
        "apiId": "N94",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "tvn_detalchul",
        "name": "tvN 대탈출 24시",
        "category": "entertainment",
        "streamType": "hls",
        "accentStart": "hsl(260, 85%, 50%)",
        "accentEnd": "hsl(280, 80%, 40%)",
        "description": "APK 데이터베이스(C315)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_tvn_detalchul)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">tvN 대탈출</text><defs><linearGradient id=\"grad_tvn_detalchul\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(260, 85%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(280, 80%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://3f4ee413a2eb41dea551543cb0e23847.mediatailor.ap-northeast-2.amazonaws.com/v1/manifest/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-dleuxxop58c3x/35eb1b83-bc69-4a33-9f19-c4a4c3febd3c/3.m3u8"
    },
    {
        "id": "ihq_matnyuk",
        "name": "맛있는 녀석들 24시",
        "category": "entertainment",
        "streamType": "hls",
        "accentStart": "hsl(80, 80%, 45%)",
        "accentEnd": "hsl(100, 80%, 35%)",
        "description": "APK 데이터베이스(C312)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ihq_matnyuk)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">맛있는 녀석들</text><defs><linearGradient id=\"grad_ihq_matnyuk\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(80, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(100, 80%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://7743c058976b49ab88b53762669b6bae.mediatailor.ap-northeast-1.amazonaws.com/v1/manifest/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-5gzbcwpg4r58q/b2262470-f5d9-4ec1-b05e-91ea41da5b84/0.m3u8"
    },
    {
        "id": "mbc_mudo",
        "name": "MBC 무한도전 24시",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(55, 95%, 45%)",
        "accentEnd": "hsl(40, 95%, 35%)",
        "description": "APK 데이터베이스(CaAz7idJqn)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_mudo)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC 무한도전</text><defs><linearGradient id=\"grad_mbc_mudo\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(55, 95%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(40, 95%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "mbcvod_2",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "mbc_ras",
        "name": "MBC 라디오스타 24시",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(165, 80%, 45%)",
        "accentEnd": "hsl(180, 85%, 35%)",
        "description": "APK 데이터베이스(CaAz7idJqn)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_ras)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC 라디오스타</text><defs><linearGradient id=\"grad_mbc_ras\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(165, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(180, 85%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "mbcvod_3",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "mbc_nahonza",
        "name": "MBC 나혼자산다 24시",
        "category": "entertainment",
        "streamType": "mbc_api",
        "accentStart": "hsl(280, 80%, 55%)",
        "accentEnd": "hsl(260, 80%, 45%)",
        "description": "APK 데이터베이스(CaAz7idJqn)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_mbc_nahonza)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">MBC 나혼자산다</text><defs><linearGradient id=\"grad_mbc_nahonza\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(280, 80%, 55%)\"/><stop offset=\"100%\" stop-color=\"hsl(260, 80%, 45%)\"/></linearGradient></defs></svg>",
        "apiId": "mbcvod_1",
        "webUrl": "https://onair.imbc.com"
    },
    {
        "id": "sbs_sports",
        "name": "SBS Sports",
        "category": "sports",
        "streamType": "sbs_api",
        "accentStart": "hsl(205, 90%, 50%)",
        "accentEnd": "hsl(220, 95%, 40%)",
        "description": "APK 데이터베이스(C004)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_sports)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS Sports</text><defs><linearGradient id=\"grad_sbs_sports\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(205, 90%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 95%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "S02",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "sbs_golf",
        "name": "SBS Golf",
        "category": "sports",
        "streamType": "sbs_api",
        "accentStart": "hsl(140, 75%, 45%)",
        "accentEnd": "hsl(160, 80%, 35%)",
        "description": "APK 데이터베이스(C005)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_golf)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS Golf</text><defs><linearGradient id=\"grad_sbs_golf\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(140, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(160, 80%, 35%)\"/></linearGradient></defs></svg>",
        "apiId": "S05",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "sbs_golf2",
        "name": "SBS Golf 2",
        "category": "sports",
        "streamType": "sbs_api",
        "accentStart": "hsl(145, 75%, 48%)",
        "accentEnd": "hsl(165, 80%, 38%)",
        "description": "APK 데이터베이스(CKaIlJG7Uk)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_golf2)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS Golf 2</text><defs><linearGradient id=\"grad_sbs_golf2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(145, 75%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(165, 80%, 38%)\"/></linearGradient></defs></svg>",
        "apiId": "S12",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "spotv",
        "name": "SPOTV",
        "category": "sports",
        "streamType": "cors_hls",
        "accentStart": "hsl(0, 90%, 48%)",
        "accentEnd": "hsl(350, 90%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_spotv)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SPOTV</text><defs><linearGradient id=\"grad_spotv\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(0, 90%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(350, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://211.170.95.22/vod/66701.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;720P"
    },
    {
        "id": "spotv2",
        "name": "SPOTV 2",
        "category": "sports",
        "streamType": "cors_hls",
        "accentStart": "hsl(10, 90%, 48%)",
        "accentEnd": "hsl(355, 90%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_spotv2)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SPOTV 2</text><defs><linearGradient id=\"grad_spotv2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(10, 90%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(355, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.206/vod/38301.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "spotv_plus",
        "name": "SPOTV+ Golf",
        "category": "sports",
        "streamType": "cors_hls",
        "accentStart": "hsl(20, 90%, 48%)",
        "accentEnd": "hsl(5, 90%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_spotv_plus)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SPOTV+ Golf</text><defs><linearGradient id=\"grad_spotv_plus\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(20, 90%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(5, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.21/vod/65001.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;720P;WIFI"
    },
    {
        "id": "kbaduk",
        "name": "K바둑",
        "category": "sports",
        "streamType": "hls",
        "accentStart": "hsl(35, 75%, 45%)",
        "accentEnd": "hsl(20, 80%, 35%)",
        "description": "APK 데이터베이스(C049)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbaduk)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">K바둑</text><defs><linearGradient id=\"grad_kbaduk\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(35, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(20, 80%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://noh-slb-samsung-fastcdn.uplus.co.kr:443/Kbaduk.stream/tsmux.noll_master.m3u8?ads.device_did=PSID&ads.device_dnt=TARGETOPT&ads.app_domain=APP_DOMAIN&ads.app_name=APP_NAME"
    },
    {
        "id": "billiards_tv",
        "name": "빌리어즈 TV",
        "category": "sports",
        "streamType": "hls",
        "accentStart": "hsl(220, 80%, 50%)",
        "accentEnd": "hsl(235, 85%, 40%)",
        "description": "APK 데이터베이스(C051)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_billiards_tv)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">빌리어즈 TV</text><defs><linearGradient id=\"grad_billiards_tv\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(220, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(235, 85%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://141534c7ec8d4adba299ae07e8393b60.mediatailor.ap-northeast-1.amazonaws.com/v1/manifest/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-s6dttm7g62pds/58808691-5971-4348-add5-37abc56e5118/0.m3u8"
    },
    {
        "id": "ebs_kids",
        "name": "EBS KIDS",
        "category": "kids",
        "streamType": "hls",
        "accentStart": "hsl(145, 80%, 45%)",
        "accentEnd": "hsl(165, 80%, 35%)",
        "description": "APK 데이터베이스(C014)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ebs_kids)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">EBS KIDS</text><defs><linearGradient id=\"grad_ebs_kids\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(145, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(165, 80%, 35%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://ebsonair.ebs.co.kr/ebsufamilypc/familypc1m/playlist.m3u8"
    },
    {
        "id": "kbs_kids",
        "name": "KBS KIDS",
        "category": "kids",
        "streamType": "kbs_api",
        "accentStart": "hsl(340, 85%, 50%)",
        "accentEnd": "hsl(320, 85%, 40%)",
        "description": "APK 데이터베이스(C108)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kbs_kids)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">KBS KIDS</text><defs><linearGradient id=\"grad_kbs_kids\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(340, 85%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(320, 85%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "N96",
        "webUrl": "https://onair.kbs.co.kr"
    },
    {
        "id": "daekyo_kids",
        "name": "대교 어린이TV",
        "category": "kids",
        "streamType": "cors_hls",
        "accentStart": "hsl(45, 95%, 50%)",
        "accentEnd": "hsl(30, 95%, 40%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_daekyo_kids)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">대교 어린이TV</text><defs><linearGradient id=\"grad_daekyo_kids\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(45, 95%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(30, 95%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.206/vod/76101.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "bravo_kids",
        "name": "브라보 키즈",
        "category": "kids",
        "streamType": "cors_hls",
        "accentStart": "hsl(20, 90%, 50%)",
        "accentEnd": "hsl(5, 95%, 40%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_bravo_kids)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">브라보 키즈</text><defs><linearGradient id=\"grad_bravo_kids\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(20, 90%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(5, 95%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.38/vod/72801.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "animax",
        "name": "애니맥스",
        "category": "kids",
        "streamType": "cors_hls",
        "accentStart": "hsl(190, 85%, 48%)",
        "accentEnd": "hsl(205, 90%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_animax)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">애니맥스</text><defs><linearGradient id=\"grad_animax\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(190, 85%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(205, 90%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.206/vod/70301.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "aniplus",
        "name": "애니플러스",
        "category": "kids",
        "streamType": "cors_hls",
        "accentStart": "hsl(280, 75%, 48%)",
        "accentEnd": "hsl(300, 80%, 38%)",
        "description": "CORS 프록시 중계를 통해 끊김 없이 재생할 수 있도록 구성된 공식 채널입니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_aniplus)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">애니플러스</text><defs><linearGradient id=\"grad_aniplus\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(280, 75%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(300, 80%, 38%)\"/></linearGradient></defs></svg>",
        "streamUrl": "http://1.214.67.103/vod/69901.m3u8?VOD_RequestID=v2M2-0101-1010-7272-5050-000020180717021633;LTE;1280P;WIFI"
    },
    {
        "id": "pinkfong",
        "name": "핑크퐁 24시",
        "category": "kids",
        "streamType": "hls",
        "accentStart": "hsl(330, 95%, 52%)",
        "accentEnd": "hsl(315, 95%, 42%)",
        "description": "APK 데이터베이스(C506)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_pinkfong)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">핑크퐁</text><defs><linearGradient id=\"grad_pinkfong\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(330, 95%, 52%)\"/><stop offset=\"100%\" stop-color=\"hsl(315, 95%, 42%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://0ba697921235415f8087b8c792737343.mediatailor.ap-northeast-1.amazonaws.com/v1/manifest/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-qib1yvt8i0qjy/e05a6cff-1f26-40d7-8534-4159101ed2bb/0.m3u8"
    },
    {
        "id": "pororo_24h",
        "name": "뽀로로 인기동요 24시",
        "category": "kids",
        "streamType": "youtube_live",
        "accentStart": "hsl(210, 95%, 50%)",
        "accentEnd": "hsl(225, 95%, 40%)",
        "description": "유튜브 공식 라이브 방송 채널(@뽀로로공식채널)을 수집하여 라이브 송출 시 실시간 재생을 지원합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_pororo_24h)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">뽀로로 인기동요</text><defs><linearGradient id=\"grad_pororo_24h\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(210, 95%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(225, 95%, 40%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@뽀로로공식채널",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@뽀로로공식채널"
    },
    {
        "id": "tayo_24h",
        "name": "타요 인기동요 24시",
        "category": "kids",
        "streamType": "youtube_live",
        "accentStart": "hsl(205, 95%, 48%)",
        "accentEnd": "hsl(220, 95%, 38%)",
        "description": "유튜브 공식 라이브 방송 채널(@TayoKoreanOfficial)을 수집하여 라이브 송출 시 실시간 재생을 지원합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_tayo_24h)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">타요 인기동요</text><defs><linearGradient id=\"grad_tayo_24h\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(205, 95%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(220, 95%, 38%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@TayoKoreanOfficial",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@TayoKoreanOfficial"
    },
    {
        "id": "sbs_m",
        "name": "SBS M",
        "category": "music",
        "streamType": "sbs_api",
        "accentStart": "hsl(315, 85%, 50%)",
        "accentEnd": "hsl(330, 90%, 40%)",
        "description": "APK 데이터베이스(C103)에서 추출한 공식 채널입니다. 로컬 실시간 API 연동으로 고화질 끊김 없이 시청이 가능합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_sbs_m)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"18\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">SBS M</text><defs><linearGradient id=\"grad_sbs_m\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(315, 85%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(330, 90%, 40%)\"/></linearGradient></defs></svg>",
        "apiId": "S09",
        "webUrl": "https://play.sbs.co.kr"
    },
    {
        "id": "kpop_live",
        "name": "THE K-POP 24시",
        "category": "music",
        "streamType": "youtube_live",
        "accentStart": "hsl(340, 95%, 52%)",
        "accentEnd": "hsl(320, 90%, 42%)",
        "description": "APK 데이터베이스(C110)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_kpop_live)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">THE K-POP</text><defs><linearGradient id=\"grad_kpop_live\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(340, 95%, 52%)\"/><stop offset=\"100%\" stop-color=\"hsl(320, 90%, 42%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@TheKPOP",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@TheKPOP"
    },
    {
        "id": "cbs_music",
        "name": "CBS 음악FM 24시",
        "category": "music",
        "streamType": "youtube_live",
        "accentStart": "hsl(180, 80%, 45%)",
        "accentEnd": "hsl(200, 80%, 35%)",
        "description": "APK 데이터베이스(yxjhRClNHe)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_cbs_music)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">CBS 음악FM</text><defs><linearGradient id=\"grad_cbs_music\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(180, 80%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(200, 80%, 35%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@cbsgospel",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@cbsgospel"
    },
    {
        "id": "ytn_radio",
        "name": "YTN 라디오 24시",
        "category": "music",
        "streamType": "youtube_live",
        "accentStart": "hsl(215, 80%, 48%)",
        "accentEnd": "hsl(225, 85%, 38%)",
        "description": "유튜브 공식 라이브 방송 채널(@ytnradio)을 연동하여 끊김 없는 스트리밍을 제공합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_ytn_radio)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"12\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">YTN 라디오</text><defs><linearGradient id=\"grad_ytn_radio\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(215, 80%, 48%)\"/><stop offset=\"100%\" stop-color=\"hsl(225, 85%, 38%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@ytnradio",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@ytnradio"
    },
    {
        "id": "tbs_fm",
        "name": "TBS fm 95.1MHz",
        "category": "music",
        "streamType": "hls",
        "accentStart": "hsl(342, 80%, 50%)",
        "accentEnd": "hsl(320, 80%, 40%)",
        "description": "APK 데이터베이스(q3JbhUUuwS)에서 추출한 공식 채널입니다. 다이렉트 고화질 라이브 스트림으로 재생됩니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_tbs_fm)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">TBS fm 95.1MHz</text><defs><linearGradient id=\"grad_tbs_fm\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(342, 80%, 50%)\"/><stop offset=\"100%\" stop-color=\"hsl(320, 80%, 40%)\"/></linearGradient></defs></svg>",
        "streamUrl": "https://cdnfm.tbs.seoul.kr/tbs/_definst_/tbs_fm_web_360.smil/playlist.m3u8"
    },
    {
        "id": "shinjuku_cam",
        "name": "도쿄 신주쿠 라이브캠",
        "category": "livecam",
        "streamType": "youtube_live",
        "accentStart": "hsl(270, 75%, 45%)",
        "accentEnd": "hsl(290, 80%, 35%)",
        "description": "유튜브 공식 신주쿠 가부키초 라이브 캠(@KabukichoLiveCamera)을 직접 수집하여 실시간 거리를 재생합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_shinjuku_cam)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">도쿄 신주쿠 라이브캠</text><defs><linearGradient id=\"grad_shinjuku_cam\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(270, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(290, 80%, 35%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@KabukichoLiveCamera",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@KabukichoLiveCamera"
    },
    {
        "id": "shibuya_cam",
        "name": "도쿄 시부야 라이브캠",
        "category": "livecam",
        "streamType": "youtube_live",
        "accentStart": "hsl(260, 75%, 45%)",
        "accentEnd": "hsl(275, 80%, 35%)",
        "description": "유튜브 공식 도쿄 시부야 라이브 캠(@tokyolivecameratv)을 연동하여 실시간 시부야 교차로를 시청합니다.",
        "logoSvg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#grad_shibuya_cam)\"/><text x=\"50\" y=\"56\" font-family=\"'Outfit', 'Inter', sans-serif\" font-size=\"10\" font-weight=\"900\" fill=\"white\" text-anchor=\"middle\">도쿄 시부야 라이브캠</text><defs><linearGradient id=\"grad_shibuya_cam\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"hsl(260, 75%, 45%)\"/><stop offset=\"100%\" stop-color=\"hsl(275, 80%, 35%)\"/></linearGradient></defs></svg>",
        "ytHandle": "@tokyolivecameratv",
        "streamUrl": "https://www.youtube.com/embed/live_stream?channel=@tokyolivecameratv"
    }
];

// App State
let currentCategory = "all";
let currentView = "tv";
let searchQuery = "";
let epgData = {};

// DOM Elements
const channelContainer = document.getElementById("channelContainer");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll("#tv-panel .filter-btn");
const topTabs = document.querySelectorAll(".top-tab");
const contentPanels = document.querySelectorAll(".content-panel");
const MENU_SETTINGS_KEY = "bonaEnabledMenus";
const ACTIVE_VIEW_KEY = "bonaActiveView";
const MOVIE_FETCH_MODE_KEY = "bonaMovieFetchMode";
const BASE_URL_SETTINGS_KEY = "bonaBaseUrlSettings";
const BACKUP_LOCAL_KEYS = [
    "tv_bookmarks",
    "bonaMovieFavorites",
    "radioFavorites",
    "localtube:favorites:v2",
    "localtube:recents:v2",
    "localtube:queries:v2",
    "bonaWebtoonFavorites"
];
const DEFAULT_ENABLED_MENUS = ["tv", "movie", "music", "radio", "youtube", "webtoon"];

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
    renderChannels();
    setupEventListeners();
    applyMenuSettings();
    switchView(getStoredActiveView());
    
    fetchEpgData().then(() => {
        updateEpgProgressBars();
        renderChannels();
    });
    
    startEpgTimer();
});


function getStoredActiveView() {
    try {
        const stored = localStorage.getItem(ACTIVE_VIEW_KEY);
        return DEFAULT_ENABLED_MENUS.includes(stored) ? stored : "youtube";
    } catch (error) {
        console.error("Failed to load active view:", error);
        return "youtube";
    }
}
function getEnabledMenus() {
    try {
        const stored = JSON.parse(localStorage.getItem(MENU_SETTINGS_KEY) || "null");
        const enabled = Array.isArray(stored)
            ? stored.filter(view => DEFAULT_ENABLED_MENUS.includes(view))
            : DEFAULT_ENABLED_MENUS;
        return enabled.length ? enabled : DEFAULT_ENABLED_MENUS;
    } catch (error) {
        console.error("Failed to load menu settings:", error);
        return DEFAULT_ENABLED_MENUS;
    }
}

function applyMenuSettings() {
    const enabledMenus = getEnabledMenus();
    topTabs.forEach(tab => {
        tab.hidden = !enabledMenus.includes(tab.dataset.view);
    });

    if (!enabledMenus.includes(currentView)) {
        switchView(enabledMenus[0] || "tv");
    }
}

function openSettingsPanel() {
    const panel = document.getElementById("settingsPanel");
    if (!panel) return;

    const enabledMenus = getEnabledMenus();
    panel.querySelectorAll("input[type='checkbox']").forEach(input => {
        input.checked = enabledMenus.includes(input.value);
    });
    panel.querySelectorAll("input[name='movieFetchMode']").forEach(input => {
        input.checked = input.value === getMovieFetchMode();
    });
    renderBaseUrlSettings(panel);
    panel.hidden = false;
    document.body.classList.add("settings-open");
}

function closeSettingsPanel() {
    const panel = document.getElementById("settingsPanel");
    if (!panel) return;
    panel.hidden = true;
    document.body.classList.remove("settings-open");
}

function saveSettingsPanel() {
    const panel = document.getElementById("settingsPanel");
    if (!panel) return;

    const selected = Array.from(panel.querySelectorAll("input[type='checkbox']:checked"))
        .map(input => input.value)
        .filter(view => DEFAULT_ENABLED_MENUS.includes(view));
    const nextEnabled = selected.length ? selected : DEFAULT_ENABLED_MENUS;
    localStorage.setItem(MENU_SETTINGS_KEY, JSON.stringify(nextEnabled));
    const movieMode = panel.querySelector("input[name='movieFetchMode']:checked")?.value || "direct";
    localStorage.setItem(MOVIE_FETCH_MODE_KEY, movieMode === "bridge" ? "bridge" : "direct");
    saveBaseUrlSettings(panel);
    closeSettingsPanel();
    applyMenuSettings();
}

function getMovieFetchMode() {
    try {
        return localStorage.getItem(MOVIE_FETCH_MODE_KEY) === "bridge" ? "bridge" : "direct";
    } catch (error) {
        return "direct";
    }
}

function normalizeSettingsUrl(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "";
    try {
        const parsed = new URL(trimmed);
        if (!["http:", "https:"].includes(parsed.protocol)) return "";
        return `${parsed.protocol}//${parsed.host}`.replace(/^http:\/\//, "https://");
    } catch (_) {
        return "";
    }
}

function getBaseUrlSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(BASE_URL_SETTINGS_KEY) || "{}");
        return {
            movie: {
                enabled: Boolean(saved?.movie?.enabled),
                url: normalizeSettingsUrl(saved?.movie?.url || "")
            },
            webtoon: {
                enabled: Boolean(saved?.webtoon?.enabled),
                url: normalizeSettingsUrl(saved?.webtoon?.url || "")
            }
        };
    } catch (_) {
        return {
            movie: { enabled: false, url: "" },
            webtoon: { enabled: false, url: "" }
        };
    }
}

function setToggleState(button, enabled) {
    if (!button) return;
    button.classList.toggle("active", enabled);
    button.textContent = enabled ? "활성화" : "비활성화";
    button.setAttribute("aria-pressed", String(enabled));
}

function renderBaseUrlSettings(panel) {
    const settings = getBaseUrlSettings();
    const movieInput = panel.querySelector("#movieBaseUrlInput");
    const webtoonInput = panel.querySelector("#webtoonBaseUrlInput");
    if (movieInput) movieInput.value = settings.movie.url;
    if (webtoonInput) webtoonInput.value = settings.webtoon.url;
    setToggleState(panel.querySelector('[data-base-toggle="movie"]'), settings.movie.enabled);
    setToggleState(panel.querySelector('[data-base-toggle="webtoon"]'), settings.webtoon.enabled);
}

function saveBaseUrlSettings(panel) {
    const movieButton = panel.querySelector('[data-base-toggle="movie"]');
    const webtoonButton = panel.querySelector('[data-base-toggle="webtoon"]');
    const settings = {
        movie: {
            enabled: movieButton?.getAttribute("aria-pressed") === "true",
            url: normalizeSettingsUrl(panel.querySelector("#movieBaseUrlInput")?.value || "")
        },
        webtoon: {
            enabled: webtoonButton?.getAttribute("aria-pressed") === "true",
            url: normalizeSettingsUrl(panel.querySelector("#webtoonBaseUrlInput")?.value || "")
        }
    };
    localStorage.setItem(BASE_URL_SETTINGS_KEY, JSON.stringify(settings));
}

function appendBaseUrlOverride(url, type) {
    const settings = getBaseUrlSettings()[type];
    const separator = url.includes("?") ? "&" : "?";
    if (!settings?.enabled || !settings.url) return `${url}${separator}baseMode=auto`;
    return `${url}${separator}baseMode=override&baseOverride=${encodeURIComponent(settings.url)}`;
}

function parseStoredJson(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
        return fallback;
    }
}

function uniqueByJson(items) {
    const seen = new Set();
    return (Array.isArray(items) ? items : []).filter((item) => {
        const key = JSON.stringify(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function mergeLocalBackupValue(key, incoming) {
    const current = parseStoredJson(key, []);
    if (Array.isArray(current) && Array.isArray(incoming)) {
        return uniqueByJson([...incoming, ...current]);
    }
    return incoming;
}

async function exportFavoritesBackup() {
    const payload = {
        schema: "media-portal-favorites-v1",
        exportedAt: new Date().toISOString(),
        localStorage: {},
        musicMyBox: []
    };
    BACKUP_LOCAL_KEYS.forEach((key) => {
        payload.localStorage[key] = parseStoredJson(key, []);
    });
    try {
        const res = await fetch("/api/music/saved");
        if (res.ok) {
            const data = await res.json();
            payload.musicMyBox = Array.isArray(data.items) ? data.items : [];
        }
    } catch (error) {
        console.error("Failed to export music My Box:", error);
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "");
    link.href = URL.createObjectURL(blob);
    link.download = `media-portal-favorites-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
}

async function restoreMusicMyBox(items, mode) {
    if (!Array.isArray(items)) return;
    if (mode === "replace") {
        const current = await fetch("/api/music/saved").then(res => res.ok ? res.json() : { items: [] }).catch(() => ({ items: [] }));
        for (const item of Array.isArray(current.items) ? current.items : []) {
            await fetch("/api/music/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item)
            }).catch(() => {});
        }
    }
    for (const item of items) {
        await fetch("/api/music/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
        }).catch(() => {});
    }
}

async function importFavoritesBackup(file) {
    if (!file) return;
    const mode = document.querySelector("input[name='importMode']:checked")?.value === "merge" ? "merge" : "replace";
    const text = await file.text();
    const payload = JSON.parse(text);
    if (payload?.schema !== "media-portal-favorites-v1" || typeof payload.localStorage !== "object") {
        alert("지원하지 않는 백업 파일입니다.");
        return;
    }
    BACKUP_LOCAL_KEYS.forEach((key) => {
        if (!(key in payload.localStorage)) return;
        const value = mode === "merge"
            ? mergeLocalBackupValue(key, payload.localStorage[key])
            : payload.localStorage[key];
        localStorage.setItem(key, JSON.stringify(value));
    });
    await restoreMusicMyBox(payload.musicMyBox, mode);
    alert("가져오기가 완료되었습니다.");
    window.location.reload();
}
// Setup Event Listeners
function setupEventListeners() {
    const mainTitle = document.getElementById("main-title");
    const settingsButton = document.getElementById("appSettingsButton");
    const settingsPanel = document.getElementById("settingsPanel");
    const settingsCloseButton = document.getElementById("settingsCloseButton");
    const settingsSaveButton = document.getElementById("settingsSaveButton");
    const settingsExportButton = document.getElementById("settingsExportButton");
    const settingsImportButton = document.getElementById("settingsImportButton");
    const settingsImportFile = document.getElementById("settingsImportFile");

    if (settingsButton) {
        settingsButton.addEventListener("click", openSettingsPanel);
    }
    if (settingsCloseButton) {
        settingsCloseButton.addEventListener("click", closeSettingsPanel);
    }
    if (settingsPanel) {
        settingsPanel.addEventListener("click", (event) => {
            if (event.target === settingsPanel) closeSettingsPanel();
        });
    }
    if (settingsSaveButton) {
        settingsSaveButton.addEventListener("click", saveSettingsPanel);
    }
    if (settingsPanel) {
        settingsPanel.querySelectorAll("[data-base-toggle]").forEach((button) => {
            button.addEventListener("click", () => {
                setToggleState(button, button.getAttribute("aria-pressed") !== "true");
            });
        });
    }
    if (settingsExportButton) {
        settingsExportButton.addEventListener("click", exportFavoritesBackup);
    }
    if (settingsImportButton && settingsImportFile) {
        settingsImportButton.addEventListener("click", () => settingsImportFile.click());
        settingsImportFile.addEventListener("change", () => {
            importFavoritesBackup(settingsImportFile.files?.[0]).finally(() => {
                settingsImportFile.value = "";
            });
        });
    }

    if (mainTitle) {
        mainTitle.addEventListener("click", () => {
            window.location.reload();
        });
    }

    // Search input handler
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderChannels();
        });
    }

    // Filter category button handlers
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentCategory = btn.dataset.category;
            renderChannels();
        });
    });

    topTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            if (tab.hidden) return;
            switchView(tab.dataset.view);
        });
    });

    if (typeof setupMusicTab === "function") setupMusicTab();
    if (typeof setupMovieTab === "function") setupMovieTab();
    if (typeof setupRadioTab === "function") setupRadioTab();
    if (typeof setupYoutubeTab === "function") setupYoutubeTab();
    if (typeof setupWebtoonTab === "function") setupWebtoonTab();
}

function switchView(view) {
    const enabledMenus = getEnabledMenus();
    if (!enabledMenus.includes(view)) {
        view = enabledMenus[0] || "tv";
    }

    const previousView = currentView;
    if (previousView === "music" && view !== "music" && typeof deactivateMusicTab === "function") {
        deactivateMusicTab();
    }
    if (previousView === "radio" && view !== "radio" && typeof deactivateRadioTab === "function") {
        deactivateRadioTab();
    }
    if (previousView === "youtube" && view !== "youtube" && typeof deactivateYoutubeTab === "function") {
        deactivateYoutubeTab();
    }

    currentView = view;
    localStorage.setItem(ACTIVE_VIEW_KEY, view);

    topTabs.forEach(tab => {
        const isActive = tab.dataset.view === view;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
    });

    contentPanels.forEach(panel => {
        const isActive = panel.dataset.panel === view;
        panel.classList.toggle("active", isActive);
        panel.hidden = !isActive;
    });

    if (view === "tv") {
        renderChannels();
        updateEpgProgressBars();
    }

    if (view === "music") {
        if (typeof activateMusicTab === "function") activateMusicTab();
    }

    if (view === "movie") {
        if (typeof activateMovieTab === "function") activateMovieTab();
    }

    if (view === "radio") {
        if (typeof activateRadioTab === "function") activateRadioTab();
    }

    if (view === "youtube") {
        if (typeof activateYoutubeTab === "function") activateYoutubeTab();
    }

    if (view === "webtoon") {
        if (typeof activateWebtoonTab === "function") activateWebtoonTab();
    }
}

// Bookmark storage helpers
function getBookmarks() {
    return JSON.parse(localStorage.getItem("tv_bookmarks") || "[]");
}

function toggleBookmark(id) {
    let bookmarks = getBookmarks();
    const index = bookmarks.indexOf(id);
    if (index === -1) {
        bookmarks.push(id);
    } else {
        bookmarks.splice(index, 1);
    }
    localStorage.setItem("tv_bookmarks", JSON.stringify(bookmarks));
    renderChannels();
}

// Render Channels Grid
function renderChannels() {
    if (!channelContainer) return;
    channelContainer.innerHTML = "";
    const bookmarks = getBookmarks();

    const filtered = channels.filter(ch => {
        const matchesCategory = currentCategory === "all"
            || ch.category === currentCategory
            || (currentCategory === "favorites" && bookmarks.includes(ch.id));
        const matchesSearch = ch.name.toLowerCase().includes(searchQuery) || ch.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        channelContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
                검색 조건에 맞는 채널이 없습니다.
            </div>
        `;
        return;
    }

    filtered.forEach(ch => {
        const isBookmarked = bookmarks.includes(ch.id);
        const card = document.createElement("div");
        card.className = "channel-card";
        card.dataset.channelId = ch.id;
        card.style.setProperty("--card-accent-start", ch.accentStart);
        card.style.setProperty("--card-accent-end", ch.accentEnd);
        
        // Card tap/click opens the channel, except controls such as bookmarks.
        card.addEventListener("click", (e) => {
            if (!e.target.closest("button")) {
                watchOnAir(ch.id);
            }
        });

        let epgTitleHtml = `<div class="channel-description">${ch.description}</div>`;
        let epgMetaHtml = '';
        const hasEpg = epgData[ch.id] && epgData[ch.id].live;
        if (hasEpg) {
            const info = epgData[ch.id];
            const progress = calculateProgress(info.start, info.end);
            epgTitleHtml = `<div class="epg-title" title="${info.title}">${info.title}</div>`;
            epgMetaHtml = `
                <div class="epg-info">
                    <div class="epg-time">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        <span class="epg-time-text">${info.start} ~ ${info.end} (${progress}%)</span>
                        <span class="epg-progress-bar">
                            <span class="epg-progress-fill" style="width: ${progress}%; background: linear-gradient(90deg, var(--card-accent-start), var(--card-accent-end));"></span>
                        </span>
                    </div>
                </div>
            `;
        }

        card.innerHTML = `
            <div class="card-header">
                <div class="channel-logo">
                    ${ch.logoSvg}
                </div>
                <div class="card-body">
                    <div class="channel-title-row">
                        <div class="channel-name">${ch.name}</div>
                        <div class="channel-meta-actions">
                            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" tabindex="-1" onclick="event.stopPropagation(); toggleBookmark('${ch.id}')">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isBookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                            </button>
                            <div class="channel-badge">${translateCategory(ch.category)}</div>
                        </div>
                    </div>
                    ${epgTitleHtml}
                </div>
            </div>
            ${epgMetaHtml}
        `;
        channelContainer.appendChild(card);
    });
}

// Category Translation
function translateCategory(cat) {
    switch (cat) {
        case "terrestrial": return "지상파";
        case "general": return "종편";
        case "news": return "뉴스/경제";
        case "entertainment": return "예능/드라마";
        case "sports": return "스포츠";
        case "kids": return "어린이";
        case "music": return "음악/라디오";
        case "livecam": return "라이브캠";
        default: return cat;
    }
}

// Watch On Air - Redirect to dedicated player page
function watchOnAir(channelId) {
    window.location.href = `player.html?ch=${channelId}`;
}

// EPG Helpers & Timers
async function fetchEpgData() {
    try {
        const res = await fetch('/api/epg');
        if (res.ok) {
            epgData = await res.json();
        }
    } catch (e) {
        console.error("Failed to fetch EPG data:", e);
    }
}

// Global Error Handler for remote debugging
window.onerror = function(message, source, lineno, colno, error) {
    const errMsg = `${message} at ${source}:${lineno}:${colno}`;
    console.error(errMsg);
    fetch(`/api/log?msg=${encodeURIComponent(errMsg)}`).catch(()=>{});
};

function calculateProgress(startTimeStr, endTimeStr) {
    if (!startTimeStr || !endTimeStr) return 0;
    try {
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const kst = new Date(utc + (9 * 60 * 60000));
        const currentMin = kst.getHours() * 60 + kst.getMinutes();

        const [sh, sm] = startTimeStr.split(':').map(Number);
        const startMin = sh * 60 + sm;

        const [eh, em] = endTimeStr.split(':').map(Number);
        let endMin = eh * 60 + em;

        if (isNaN(startMin) || isNaN(endMin)) return 0;

        if (endMin <= startMin) {
            endMin += 1440;
        }

        let currentAdjusted = currentMin;
        if (currentMin < startMin && endMin > 1440) {
            currentAdjusted += 1440;
        }

        if (currentAdjusted >= startMin && currentAdjusted < endMin) {
            const pct = Math.floor((currentAdjusted - startMin) / (endMin - startMin) * 100);
            return Math.max(0, Math.min(100, pct));
        }
        return 0;
    } catch (e) {
        return 0;
    }
}

function startEpgTimer() {
    // Update progress bars locally every minute
    setInterval(() => {
        updateEpgProgressBars();
    }, 60000);
    
    // Fetch fresh EPG cache from server every 10 minutes
    setInterval(async () => {
        await fetchEpgData();
        updateEpgProgressBars();
    }, 600000);
}

function updateEpgProgressBars() {
    document.querySelectorAll('.channel-card').forEach(card => {
        const channelId = card.dataset.channelId;
        if (!channelId || !epgData[channelId] || !epgData[channelId].live) return;

        const info = epgData[channelId];
        const progress = calculateProgress(info.start, info.end);
        
        const bar = card.querySelector('.epg-progress-fill');
        if (bar) {
            bar.style.width = `${progress}%`;
        }
        const timeText = card.querySelector('.epg-time-text');
        if (timeText) {
            timeText.textContent = `${info.start} ~ ${info.end} (${progress}%)`;
        }
    });
}

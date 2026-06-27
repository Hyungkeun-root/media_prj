# Media Portal 인수인계 문서

작성 기준: `C:\PROJECT\media\media-portal` 현재 소스 기준  
작성일: 2026-06-25  
백업 파일: `C:\Users\BONA\Desktop\media-portal-direct-bridge-20260624-2028.zip`

## 1. 미디어포탈 전체 컨셉 및 메뉴, 기능 상세 설명

### 1.1 전체 컨셉 및 특징

Media Portal은 로컬 Python 서버를 중심으로 동작하는 개인용 PWA 미디어 포털이다. iPhone Safari/PWA 또는 PC 브라우저가 `http://<서버PC>:9110/`에 접속하고, 서버는 TV, 영화/드라마, 음악, 라디오, YouTube, 웹툰 메뉴를 한 화면 구조 안에서 제공한다.

주요 특징은 로컬 서버가 단순 정적 파일 서버 역할만 하지 않고, 일부 외부 사이트의 검색/목록/상세/재생 URL 추출을 API 형태로 중계한다는 점이다. 특히 영화/드라마와 웹툰은 원본 사이트가 CORS, 봇 차단, 세션, 리다이렉트 문제를 일으킬 수 있어 Direct 방식과 Chrome 확장프로그램 Bridge 방식을 함께 사용한다.

리모컨 활용 측면에서는 TV 메뉴가 채널형 UI와 플레이어 중심 구조로 되어 있고, 채널 목록, 즐겨찾기, 카테고리 필터, 재생 패널을 기준으로 큰 버튼 중심의 조작을 전제로 한다. iPhone에서는 터치 조작을 주로 사용하지만, 전체 UI는 TV 리모컨형 탐색에도 맞는 카드/버튼 구조를 유지한다.

설정은 `app.js`와 `index.html`에 구현되어 있다. 메뉴 활성화 체크박스, 영화/드라마 조회방식, 즐겨찾기 관리, BASE URL 설정이 있다. 영화/드라마 조회방식은 `Direct`와 `Bridge` 중 선택하며, 값은 브라우저 localStorage의 `bonaMovieFetchMode`에 저장된다. 초기 메뉴는 localStorage의 `bonaActiveView`를 우선하며, 저장값이 없으면 현재 소스 기준 `youtube`로 열린다.

설정 UI는 4개 큰 박스 구조다.

1. 활성화메뉴: TV, 영화/드라마, 음악, 라디오, YouTube, 웹툰 표시 여부
2. 조회방식: 영화/드라마 Direct/Bridge 선택
3. 즐겨찾기 관리: 내보내기, 가져오기, 가져오기 방식 선택
4. BASE URL 설정: 영화/드라마와 웹툰의 수동 BASE_URL 후보 설정

상단 메뉴는 좁은 모바일 화면에서 긴 메뉴명 2개만 짧은 라벨로 표시한다. `영화/드라마`는 `OTT`, `YouTube`는 `UTube`로 바뀐다. 현재 구현은 `index.html`의 `.top-tab-label-full`, `.top-tab-label-mobile` 두 span과 `style.css`의 `@media (max-width: 720px)` 전환 규칙으로 처리한다. 이전 `data-mobile-label`/`::after` 방식은 쓰지 않는다.

서버는 Python 기반이다. 주요 진입점은 `server.py`이고, 포트는 9110이다. 각 기능별 API는 별도 파일로 분리되어 있다.

로컬 서버 내 Bridge는 `bridge_api.py`와 `chrome-extension` 폴더의 Chrome 확장프로그램으로 구성된다. 서버는 `/api/bridge/poll`, `/api/bridge/result`, `/api/bridge/status`를 제공하고, 확장프로그램의 `bridge.html`/`bridge-page.js`가 주기적으로 poll 하면서 서버의 작업을 받아 Chrome 탭에서 실행한다.

소스/프로그램 구성은 다음과 같다.

- `server.py`: HTTP 서버, 정적 파일 제공, 공통 API 라우팅, TV/EPG/라이브 API 일부 처리
- `app.js`: 전체 탭, TV 채널 UI, 설정, 공통 화면 전환
- `style.css`: 전체 UI 스타일
- `movie.js`: 영화/드라마 프론트엔드
- `movie_api.py`: 영화/드라마 Direct/Bridge 라우터
- `movie_direct_api.py`: 영화/드라마 Direct 방식 구현
- `movie_bridge_api.py`: 영화/드라마 Bridge 방식 구현
- `webtoon.js`: 웹툰 프론트엔드
- `webtoon_api.py`: 웹툰 API, BASE_URL 탐지, 목록/상세 파싱
- `bridge_api.py`: 서버 측 Bridge 작업 큐
- `chrome-extension`: Chrome 확장프로그램 Bridge
- `music.js`, `music_api.py`: 음악 메뉴
- `radio.js`, `radio_api.py`: 라디오 메뉴
- `youtube.js`, `youtube_api.py`: YouTube 메뉴
- `assets`: PWA 아이콘 등 정적 리소스
- `data`: 로컬 데이터

시스템 구성은 다음과 같다.

```text
iPhone Safari/PWA or PC Browser
  -> Media Portal Python server :9110
     -> Direct API: Python urllib/request로 외부 HTML/API 직접 조회
     -> Bridge API: Local Chrome extension을 통해 외부 HTML 조회
        -> Chrome tab open/read/close
```

### 1.2 메뉴별 기능 및 개발 특징

#### TV

TV 메뉴는 `app.js`의 채널 데이터와 `server.py`의 일부 라이브/프록시 API를 사용한다. 채널은 `streamType` 기준으로 처리 방식이 다르다.

- `hls`: HLS URL 직접 재생
- `cors_hls`: CORS 이슈가 있는 HLS를 서버 프록시 또는 우회 로직으로 처리
- `kbs_api`, `mbc_api`, `sbs_api`: 방송사별 API 또는 resolver를 통해 실제 스트림 URL 확보
- `youtube_live`: YouTube 라이브 embed 또는 live ID 조회 기반

TV는 외부 스트림을 사용자 브라우저가 직접 받는 경우와, 서버가 중간에서 일부 URL 확인/프록시 역할을 하는 경우가 섞여 있다. Vercel 같은 서버리스 환경에 올릴 때 네트워크/트래픽/실시간 스트림 프록시 문제가 가장 크게 생길 수 있는 메뉴다.

#### 영화/드라마

영화/드라마는 현재 Direct/Bridge 분리 구조다.

- `movie_api.py`: 요청의 `mode` 쿼리값을 보고 Direct 또는 Bridge 백엔드로 라우팅한다.
- `movie_direct_api.py`: Python 직접 요청 방식이다.
- `movie_bridge_api.py`: Chrome Bridge 방식이다.
- `movie.js`: localStorage의 `bonaMovieFetchMode` 값을 읽어 `/api/movies?...&mode=direct` 또는 `mode=bridge`를 붙인다.

BASE_URL 로직은 tvwiki 계열 주소가 변경될 수 있다는 전제로 설계되어 있다. Telegram 주소 페이지 `https://t.me/s/tvwiki_url`에서 최신 tvwiki URL을 찾고, 후보 도메인과 redirect 확인을 통해 현재 BASE_URL을 확정한다. 그 뒤 목록, 검색, 상세, 회차, 재생 URL은 BASE_URL 기준으로 조합한다.

설정의 BASE URL이 영화/드라마에서 활성화되어 있고 URL이 입력되어 있으면, 해당 URL은 기존 탐색순위 앞의 0순위 후보로만 사용한다. 이 URL이 유효하면 해당 URL을 BASE_URL로 쓰고, 실패하면 기존 탐색 로직인 Telegram, 후보 도메인, fallback 순서로 내려간다. 즉 수동 URL은 고정값이 아니라 우선 후보이다.

Direct는 빠르고 가볍지만 원본 사이트가 직접 호출을 막으면 실패한다. Bridge는 느리고 로컬 Chrome 확장프로그램이 필요하지만, 실제 브라우저 세션으로 HTML을 읽을 수 있어 Direct가 막힐 때 대체 가능하다. 자동 전환은 하지 않는다. 사용자가 설정에서 Direct/Bridge를 직접 선택해야 한다.

웹툰 구조와 유사한 점은 Telegram 기반 BASE_URL 탐지와 BASE_URL 기준 하위 URL 조합이다. 차이점은 영화/드라마는 Direct/Bridge를 사용자 설정으로 분기하지만, 웹툰은 기본적으로 Bridge 기반 목록/상세 조회를 사용한다는 점이다.

#### 음악

음악 메뉴는 `music.js`와 `music_api.py`가 담당한다. Melon 차트/검색을 파싱하고, 곡 정보를 바탕으로 YouTube 후보를 검색해 매칭한다. 재생은 프론트엔드 플레이어와 YouTube embed/오디오 호스트 구조를 사용한다.

검색 로직은 Melon 검색 결과에서 곡명, 아티스트, 앨범 정보를 추출하고, YouTube 검색 후보에 점수를 매겨 적합한 영상을 고르는 방식이다. 원천 HTML 구조가 바뀌면 `music_api.py`의 Melon 파서와 YouTube 후보 추출 로직을 점검해야 한다.

YouTube 매칭 점수는 `music_api.py`의 `score_youtube_candidate()`와 `is_trusted_music_channel()`에서 관리한다. 현재 기준은 다음과 같다.

- 제목이 후보 영상 제목에 그대로 포함되면 큰 가산점이 붙는다.
- 제목 단어 일부만 맞으면 단어 단위로 낮은 가산점이 붙는다.
- 제목이 전혀 맞지 않으면 큰 감점이 붙고, 최종 `matchScore > 0` 필터에서 대부분 탈락한다.
- 가수명이 후보 영상 제목에 있으면 가산점이 붙는다.
- 가수명이 후보 채널명에 있으면 가산점이 붙는다.
- 가수명이 영상 제목과 채널명 둘 다 없으면 큰 감점이 붙는다.
- 앨범명 일치는 보조 가산점이다. 필수 조건은 아니다.
- `official`, `audio`, `mv`, `lyrics`, `topic` 같은 음원/공식성 단어는 보조 가산점이다.
- `cover`, `커버`, `challenge`, `teaser`, `직캠`, `무대`, `stage`, `live`, `라이브`, `concert`, `콘서트`, `festival`, `페스티벌`, `showcase`, `쇼케이스`, `special`, `특집`, `방송`, `radio`, `라디오`, `session`, `세션` 등은 감점 대상이다.
- 길이가 3~7분 정도면 보조 가산점이고, 15분 이상 긴 영상은 감점이다.

후보 수집 단계에서는 2분 10초 이상 8분 미만 영상만 대상으로 하고, 채널명이 공식/신뢰 채널이거나 채널명에 가수명이 포함되어야 후보에 오른다. 단, 공식/Topic/VEVO 채널이어도 가수명이 영상 제목과 채널명에 없으면 큰 감점을 받는다. 원곡 가수 기준으로 검색한 곡이 유명 가수의 공식 리메이크 영상에 잘못 매칭되는 문제를 줄이기 위한 보정이다.

#### 라디오

라디오 메뉴는 `radio.js`와 `radio_api.py`가 담당한다. 현재 소스에는 KBS/MBC/SBS 계열 공식 편성표/채널 정보를 기준으로 하는 설정이 있다. `radio_api.py`의 `RADIO_OFFICIAL_CONFIG`에 채널별 원천 URL과 파싱 기준이 있다.

라디오는 채널 자체의 스트림 URL과 편성표 소스가 별도로 관리될 수 있다. 채널이 재생되지 않으면 먼저 실제 스트림 URL이 살아있는지, 그 다음 서버 resolver 또는 프론트엔드 채널 데이터가 올바른지 확인해야 한다.

#### YouTube

YouTube 메뉴는 통합 전 LocalTube 기능을 Media Portal UI 안에 넣은 구조다. `youtube.js`와 `youtube_api.py`가 담당한다.

주요 기능은 검색, 검색 결과 목록, 즐겨찾기, 최근 조회/검색, 썸네일 프록시, 필터/정렬이다. 검색 API는 Invidious/Piped 계열 provider를 사용하고, 서버 내부에 검색 캐시가 있다. YouTube 공식 API 키 기반이 아니므로 provider 상태에 따라 검색 실패가 발생할 수 있다.

#### 웹툰

웹툰 메뉴는 `webtoon.js`와 `webtoon_api.py`가 담당한다. 기본 조회는 Bridge 방식이다. 목록/검색/상세 페이지 HTML을 로컬 Chrome 확장프로그램으로 가져오고, 서버가 파싱한 JSON을 PWA에 돌려준다.

BASE_URL 로직은 Telegram 주소 페이지 `https://t.me/s/newtoki_url`에서 가장 최근 post 1개를 찾고, 그 안에서 `최신` 또는 `현재` 텍스트 이후 첫 URL을 BASE_URL 후보로 잡는다. 이후 `_follow_redirect()`로 실제 최종 URL을 확인해 BASE_URL로 확정한다. 확정된 BASE_URL을 기준으로 `/ing`, `/end`, `/search`, 상세 URL을 조합한다.

설정의 BASE URL이 웹툰에서 활성화되어 있고 URL이 입력되어 있으면, 해당 URL은 기존 탐색순위 앞의 0순위 후보로만 사용한다. 수동 URL이 실패하면 기존 Telegram/candidate/fallback 탐색으로 내려간다. 웹툰의 수동 URL 역시 고정값이 아니라 우선 후보이다.

웹툰 메뉴의 현재 UI는 1레벨 탭 `즐겨찾기 / 웹툰 / 완결웹툰 / 소설` 구조다. 즐겨찾기 탭은 저장된 항목 목록을 보여주고, 검색창은 상단에 유지된다. 웹툰/완결웹툰/소설 탭에서는 하위 플랫폼 버튼과 정렬 토글이 표시된다. 정렬 토글은 `북마크순 / 조회순 / 최신순` 순환 구조다.

웹툰 검색은 제목/작가 토글 버튼 하나로 전환한다. 검색 URL은 BASE_URL 기준으로 조합한다.

- 제목 검색: `<BASE_URL>/search?q=검색어`
- 작가 검색: `<BASE_URL>/search?q=검색어&field=author`

웹툰 카드에는 원천 목록에서 가능한 경우 플랫폼 로고, 웹툰/소설 구분, 완결 표시, 총 회차 표시를 함께 표기한다. 즐겨찾기에도 이 메타 정보가 저장된다.

웹툰 카드 이미지 오버레이 위치는 다음 기준이다.

- 좌측 상단: `완결` 배지. 완결웹툰 탭 또는 검색 결과에서 완결로 판별된 항목에 표시한다.
- 좌측 하단: `웹툰` 또는 `소설` 구분 배지. 현재 탭 기준 또는 검색 결과 파싱 기준으로 표시한다.
- 우측 상단: 별표 즐겨찾기 버튼. 목록/검색/즐겨찾기 카드에서 즐겨찾기 추가/해제를 수행한다.
- 우측 하단: 네이버/다음/카카오 등 플랫폼 로고. 원천 HTML에서 플랫폼 로고 이미지를 찾을 수 있을 때만 표시한다.

즐겨찾기에 저장되는 웹툰 항목은 단순 URL만 저장하지 않는다. 현재 소스 기준으로 `title`, `poster`, `platformLogo`, `contentType`, `isCompleted`, `episodeCountText`, `sourceUrl`, `savedAt`을 함께 저장한다. 그래서 즐겨찾기 목록에서도 플랫폼 로고, 웹툰/소설 구분, 완결 여부, 회차 표시가 유지된다.

웹툰 즐겨찾기 버튼 동작 기준은 다음과 같다.

- 일반 목록/검색 결과에서 별표를 눌러도 현재 목록은 유지된다.
- 즐겨찾기 탭에서 별표를 눌러 해제하면 즐겨찾기 목록이 다시 렌더링된다.
- 상세페이지의 즐겨찾기 버튼도 같은 저장소 `bonaWebtoonFavorites`를 사용한다.

웹툰의 Bridge 사용 범위는 목록/상세 HTML 조회다. Telegram BASE_URL 탐지는 직접 호출이어야 한다. Telegram URL 자체가 Chrome 탭으로 열리면 잘못된 상태다.

## 2. 미디어포탈 Operation

### 2.1 유지보수 필요항목

#### 즐겨찾기 내보내기/가져오기

설정의 `즐겨찾기 관리`에서 전체 즐겨찾기와 My Box를 1개 JSON 파일로 내보내고 가져올 수 있다. 내보내기는 실행한 단말기 PC/모바일에 JSON 파일을 저장한다. 가져오기는 실행한 단말기에서 JSON 파일 선택창을 열어 가져온다. iPhone/Android 브라우저에서도 파일 선택 기반으로 동작하는 구조다.

백업 JSON 스키마는 `media-portal-favorites-v1`이다. `app.js`의 `BACKUP_LOCAL_KEYS`에 브라우저 localStorage 기반 저장소가 정의되어 있다.

- `tv_bookmarks`
- `bonaMovieFavorites`
- `radioFavorites`
- `localtube:favorites:v2`
- `localtube:recents:v2`
- `localtube:queries:v2`
- `bonaWebtoonFavorites`

음악 My Box는 localStorage가 아니라 서버 파일 `data/saved_music.json`을 쓰므로, 내보내기 시 `/api/music/saved`를 읽고 가져오기 시 기존 `/api/music/save`, `/api/music/delete` API로 재저장한다.

가져오기 방식은 라디오 버튼으로 선택한다.

- `전체덮어쓰기`: 기본값. 기존 항목을 대체한다.
- `병합/중복제거`: 기존 항목과 백업 항목을 합친다.

#### 라디오채널

라디오 재생 또는 편성표가 깨지면 다음 순서로 확인한다.

1. `radio.js`의 채널 목록/재생 URL 확인
2. `radio_api.py`의 `RADIO_OFFICIAL_CONFIG` 확인
3. KBS/MBC/SBS 공식 페이지 또는 실제 스트림 URL이 변경됐는지 확인
4. iPhone Safari/PWA에서 재생 정책 문제인지 확인

원천 소스가 바뀐 경우에는 채널별 resolver 또는 파싱 패턴만 수정한다. 임시로 일부 채널만 하드코딩하는 방식은 피한다.

#### 유튜브검색

YouTube 검색이 실패하면 `youtube_api.py`의 provider 상태를 확인한다. Invidious/Piped 계열 provider가 죽거나 응답 형식이 바뀌면 검색 결과가 비거나 실패할 수 있다. 이 경우 provider 목록 보강 또는 응답 파서 보정이 필요하다.

#### 영화/드라마 BASE_URL 연계

영화/드라마가 안 뜨면 먼저 설정이 Direct인지 Bridge인지 확인한다.

- Direct 실패: 원본 사이트가 Python 직접 호출을 막는지 확인
- Bridge 실패: Chrome Bridge가 연결되어 있는지 확인
- BASE_URL 실패: `movie_bridge_api.py` 또는 `movie_direct_api.py`의 Telegram/candidate/redirect 로직 확인
- 수동 BASE_URL 사용 중이면 설정의 URL을 0순위 후보로 먼저 시도한다. 실패 시 기존 탐색으로 내려가야 정상이다.

Direct 실패 시 자동으로 Bridge로 넘기지 않는다. 사용자가 설정에서 방식 변경 후 재시도하는 구조다.

#### 웹툰 BASE_URL 연계

웹툰 목록이 안 뜨면 다음을 확인한다.

1. Bridge 페이지가 열려 있고 `/api/bridge/status`에서 `bridgeConnected=true`인지 확인
2. 서버 로그의 `[webtoon_api] Telegram >> ...` 값 확인
3. BASE_URL이 `https://t.me`로 잡히면 파싱 실패다.
4. Telegram 최신 post 구조가 바뀌었는지 확인
5. 목록 API `/api/webtoons?mode=ing&plat=1` 응답 확인
6. 수동 BASE_URL 사용 중이면 설정 URL이 0순위 후보로만 쓰이고, 실패 시 기존 탐색으로 내려가는지 확인

웹툰 BASE_URL 탐지는 Telegram 직접 호출, 목록/상세 조회는 Bridge 호출이라는 경계를 유지해야 한다.

#### Direct/Bridge 기능

영화/드라마는 `movie_api.py`가 `mode` 쿼리값으로 분기한다.

- Direct: `movie_direct_api.py`
- Bridge: `movie_bridge_api.py`

프론트엔드에서는 `movie.js`가 API URL에 `mode`를 붙인다. 설정값은 `app.js`에서 localStorage `bonaMovieFetchMode`로 관리한다.

#### Bridge 구성

Bridge 구성 파일은 다음과 같다.

- 서버: `bridge_api.py`
- 확장프로그램: `chrome-extension\manifest.json`
- 전용 페이지: `chrome-extension\bridge.html`
- poll 루프: `chrome-extension\bridge-page.js`
- 탭 실행: `chrome-extension\background.js`

Bridge 동작 방식은 다음과 같다.

1. 사용자가 Chrome에서 Bridge URL을 연다.
2. `bridge-page.js`가 `/api/bridge/poll`을 반복 호출한다.
3. 서버가 작업 URL을 주면 확장프로그램 background가 새 탭을 열어 HTML을 읽는다.
4. 결과를 `/api/bridge/result`로 서버에 돌려준다.
5. 서버 API가 HTML을 파싱해 사용자 PWA에 JSON으로 응답한다.

Bridge URL:

```text
chrome-extension://ldeehcfbppcggpdkcacppdfngmmlijlj/bridge.html
```

현재 확인된 Bridge 확장 ID:

```text
ldeehcfbppcggpdkcacppdfngmmlijlj
```

Bridge 사용자 매뉴얼:

1. Chrome을 연다.
2. 주소창에 `chrome://extensions/`를 입력한다.
3. 개발자 모드를 켠다.
4. `압축해제된 확장 프로그램 로드`를 누른다.
5. `C:\PROJECT\media\media-portal\chrome-extension` 폴더를 선택한다.
6. 확장프로그램 ID를 확인한다. 현재 ID는 `ldeehcfbppcggpdkcacppdfngmmlijlj`이다.
7. Chrome 새 탭에서 `chrome-extension://ldeehcfbppcggpdkcacppdfngmmlijlj/bridge.html`을 연다.
8. Bridge 페이지에 서버 연결 상태가 표시되면 해당 탭을 닫지 않는다.
9. Chrome은 최소화해도 되지만 종료하면 Bridge가 끊긴다.
10. 서버를 재시작했으면 Bridge 탭도 새로고침해서 다시 연결한다.

Bridge가 필요한 메뉴:

1. 웹툰: 목록/검색/상세 HTML 조회 기본 방식
2. 영화/드라마: 설정에서 `Bridge`를 선택한 경우

Bridge가 정상 동작할 때 보이는 특징:

1. 원천 사이트 탭이 Chrome에 잠깐 열렸다가 닫힌다.
2. 서버 로그에는 `/api/bridge/poll`, `/api/bridge/result` 호출이 보인다.
3. `/api/bridge/status`에서 `bridgeConnected=true`가 나온다.

주의:

1. 웹툰 BASE_URL 탐지용 Telegram URL은 Bridge로 열리면 안 된다.
2. Telegram 탭이 Bridge로 뜨면 웹툰 BASE_URL 탐지 로직 문제로 본다.
3. 확장프로그램을 삭제 후 재로드하면 ID가 바뀔 수 있다.
4. ID가 바뀌면 Bridge URL도 새 ID 기준으로 문서와 사용 URL을 바꿔야 한다.

서버 백그라운드 실행 명령:

```powershell
Start-Process "C:\Users\BONA\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -ArgumentList "server.py" -WorkingDirectory "C:\PROJECT\media\media-portal" -WindowStyle Hidden
```

포그라운드 실행 명령:

```cmd
cd /d C:\PROJECT\media\media-portal
C:\Users\BONA\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe server.py
```

포트 확인:

```powershell
netstat -ano | findstr :9110
```

재부팅/서버 재시작 시 기본 순서:

1. 9110 서버 실행
2. Chrome에서 Bridge URL 열기
3. `/api/bridge/status` 또는 화면 동작으로 Bridge 연결 확인
4. PWA 접속
5. 웹툰/영화 Bridge 메뉴 확인

## 3. 기타 유의사항

1. `AGENTS.md` 규칙을 우선한다.

2. 사용자 요청 없이 소스 수정하지 않는다.

3. 임시방편, 하드코딩, 테스트용 엔드포인트를 운영 소스에 남기지 않는다.

4. `server.py`에 임의 URL을 Bridge로 여는 `/api/fetch` 같은 디버그 엔드포인트를 다시 만들지 않는다.

5. 한글 파일은 UTF-8로 다룬다. PowerShell/Python 파일쓰기 과정에서 한글이 깨진 전례가 있으므로, 가능하면 `apply_patch`를 사용한다.

6. `__pycache__`는 삭제 가능하다. 실제 소스가 아니다.

7. `chrome-extension-backup-20260624-bridge-old`는 MVP Bridge 백업이므로 임의 삭제하지 않는다.

8. iPhone 접속 정상 여부는 PC 브라우저 200 응답만으로 단정하지 않는다.

9. 웹툰에서 Telegram 탭이 Chrome Bridge로 열리면 비정상이다. Telegram은 BASE_URL 탐지용 직접 호출이어야 한다.

10. 영화/드라마 Bridge와 웹툰 Bridge는 비슷하지만 완전히 같지는 않다. 영화/드라마는 Direct/Bridge 선택 구조이고, 웹툰은 Bridge 기본 구조다.

11. `manifest.json?v=20260623-icon1` 404 로그가 보일 수 있다. PWA manifest 파일이 없거나 경로가 맞지 않는 상태이므로 PWA 설치 아이콘/메타 문제가 있으면 별도 점검한다.

12. 백업 zip 생성 후에는 반드시 핵심 파일 누락, 압축 경로 이상, 압축 오류 여부를 확인한다.

13. 모바일 상단 메뉴 축약 라벨은 `span` 전환 방식만 사용한다. `data-mobile-label` 또는 `::after`로 다시 구현하지 않는다.

# Bona's Media Portal

개인용 로컬 PWA 미디어 포털입니다.  
Python 로컬 서버를 중심으로 TV, 영화/드라마, 음악, 라디오, YouTube, 웹툰 메뉴를 한 화면에서 제공합니다.

이 저장소의 GitHub 기준 루트는 `C:\PROJECT\media`이며, 실제 실행 소스는 `media-portal` 폴더에 있습니다.

## 1. 프로젝트 구조

```text
C:\PROJECT\media
  AGENTS.md
  MEDIA_PORTAL_HANDOFF.md
  README.md
  chrome-extension-backup-20260624-bridge-old
  media-portal
    assets
    chrome-extension
    data
    app.js
    index.html
    style.css
    server.py
    bridge_api.py
    movie_api.py
    movie_direct_api.py
    movie_bridge_api.py
    movie.js
    music_api.py
    music.js
    radio_api.py
    radio.js
    webtoon_api.py
    webtoon.js
    youtube_api.py
    youtube.js
    manifest.json
    service-worker.js
```

### 루트 폴더 역할

- `README.md`: GitHub에서 바로 보이는 프로젝트 설명 문서입니다.
- `MEDIA_PORTAL_HANDOFF.md`: 작업 인수인계와 상세 운영 기록 문서입니다.
- `AGENTS.md`: Codex 작업 시 반드시 지켜야 하는 작업 규칙입니다.
- `chrome-extension-backup-20260624-bridge-old`: 과거 Bridge 확장 백업 코드입니다.
- `media-portal`: 실제 실행되는 Media Portal 앱 소스입니다.

### 실행 소스 폴더 역할

- `server.py`: Python HTTP 서버 진입점입니다.
- `index.html`: PWA 화면 구조입니다.
- `app.js`: 전체 메뉴, 설정, 공통 UI, 즐겨찾기 내보내기/가져오기 로직입니다.
- `style.css`: 전체 UI 스타일입니다.
- `movie_*`: 영화/드라마 기능입니다.
- `webtoon_*`: 웹툰 기능입니다.
- `music_*`: 음악 검색/재생 기능입니다.
- `radio_*`: 라디오 재생/편성 기능입니다.
- `youtube_*`: LocalTube 기반 YouTube 기능입니다.
- `bridge_api.py`, `chrome-extension`: Chrome Bridge 기능입니다.
- `assets`: PWA 아이콘 등 정적 리소스입니다.
- `data`: 서버 저장 데이터입니다.

## 2. 실행 방식

### 서버 포트

기본 포트는 `9110`입니다.

접속 주소 예시:

```text
http://127.0.0.1:9110/
http://bona-acer:9110/
http://<Tailscale-IP-or-hostname>:9110/
```

### 포그라운드 실행

CMD에서 실행:

```cmd
cd /d C:\PROJECT\media\media-portal && C:\Users\BONA\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe server.py
```

### 백그라운드 실행

PowerShell에서 실행:

```powershell
Start-Process "C:\Users\BONA\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -ArgumentList "server.py" -WorkingDirectory "C:\PROJECT\media\media-portal" -WindowStyle Hidden
```

### 포트 확인

```cmd
netstat -ano | findstr :9110
```

`LISTENING` 상태가 보이면 서버가 떠 있는 상태입니다.

## 3. 전체 시스템 구조

```text
사용자 브라우저 / iPhone PWA / Android Chrome
  -> Media Portal Python 서버 :9110
     -> TV / 음악 / 라디오 / YouTube API
     -> 영화/드라마 Direct API
     -> 영화/드라마 Bridge API
     -> 웹툰 Bridge API
        -> 로컬 Chrome 확장프로그램
           -> 실제 외부 사이트 HTML 조회
```

Media Portal은 단순 정적 PWA가 아닙니다.  
일부 기능은 서버가 외부 HTML/API를 읽고 파싱해서 브라우저에 전달합니다.

특히 영화/드라마와 웹툰은 원본 사이트가 CORS, 봇 차단, 리다이렉트, 세션 문제를 일으킬 수 있어 Direct 방식과 Bridge 방식이 사용됩니다.

## 4. Chrome Bridge

Bridge는 로컬 Chrome 확장프로그램을 사용해서 외부 사이트 HTML을 실제 브라우저로 읽어오는 구조입니다.

### 현재 Bridge URL

```text
chrome-extension://ldeehcfbppcggpdkcacppdfngmmlijlj/bridge.html
```

### Bridge 파일 위치

```text
C:\PROJECT\media\media-portal\chrome-extension
```

### Bridge 사용 순서

1. Chrome에서 `chrome://extensions/`를 엽니다.
2. 개발자 모드를 켭니다.
3. `압축해제된 확장 프로그램 로드`를 누릅니다.
4. `C:\PROJECT\media\media-portal\chrome-extension` 폴더를 선택합니다.
5. Bridge URL을 Chrome 탭에서 엽니다.
6. Bridge 탭은 닫지 않습니다.
7. Media Portal은 Edge, Chrome, iPhone Safari 등에서 접속해 사용합니다.

### Bridge 동작 방식

1. Bridge 페이지가 `/api/bridge/poll`을 반복 호출합니다.
2. 서버가 조회할 URL을 전달합니다.
3. Chrome 확장프로그램이 새 탭에서 URL을 열고 HTML을 읽습니다.
4. 읽은 HTML을 `/api/bridge/result`로 서버에 돌려줍니다.
5. 서버가 HTML을 파싱해서 PWA에 JSON으로 전달합니다.

### Bridge가 필요한 메뉴

- 영화/드라마: 설정에서 `Bridge` 선택 시 사용합니다.
- 웹툰: 기본적으로 Bridge 기반입니다.

## 5. 메뉴별 기능

## 5.1 TV

TV 메뉴는 채널형 스트리밍 UI입니다.

주요 특징:

- 채널 목록
- 즐겨찾기
- 카테고리 필터
- HLS 재생
- 방송사별 resolver
- 일부 CORS 우회/프록시 구조

채널 유형:

- `hls`
- `cors_hls`
- `kbs_api`
- `mbc_api`
- `sbs_api`
- `youtube_live`

TV는 실제 미디어 스트림을 다루므로 서버리스 배포 환경에서는 트래픽, 네트워크 유지, 스트림 프록시 문제가 발생할 수 있습니다.

## 5.2 영화/드라마

영화/드라마는 `Direct`와 `Bridge` 두 가지 조회 방식을 지원합니다.

### Direct

Python 서버가 원본 URL을 직접 호출해서 HTML을 읽는 방식입니다.

장점:

- 빠릅니다.
- 가볍습니다.
- Chrome Bridge가 필요 없습니다.

단점:

- 원본 사이트가 서버 요청을 막으면 실패합니다.
- 브라우저 세션이 필요한 상황에는 약합니다.

### Bridge

로컬 Chrome 확장프로그램이 실제 브라우저 탭으로 원본 URL을 열고 HTML을 읽는 방식입니다.

장점:

- 실제 브라우저 세션을 활용합니다.
- Direct가 막히는 경우에도 동작 가능성이 있습니다.

단점:

- 로컬 Chrome과 Bridge 탭이 필요합니다.
- Direct보다 느립니다.
- 구조가 무겁습니다.

### 영화/드라마 BASE_URL

원본 사이트 주소가 바뀔 수 있으므로 BASE_URL 탐색 로직이 있습니다.

기본 구조:

1. Telegram 주소 페이지 확인
2. 최신 URL 후보 추출
3. redirect 확인
4. 최종 BASE_URL 확정
5. BASE_URL 기준으로 목록, 상세, 회차, 재생 URL 조합

설정의 BASE URL이 활성화되어 있으면 해당 URL은 0순위 후보로 사용됩니다.  
해당 URL이 실패하면 기존 Telegram/candidate/fallback 탐색으로 내려갑니다.

## 5.3 음악

음악 메뉴는 검색된 곡을 YouTube 후보와 매칭해서 재생합니다.

주요 기능:

- 곡 검색
- YouTube 후보 검색
- 자동 매칭
- 플레이어 재생
- My Box 저장

### YouTube 매칭 기준

`music_api.py`에서 후보 점수를 계산합니다.

주요 가산점:

- 곡 제목 일치
- 가수명이 영상 제목에 포함
- 가수명이 채널명에 포함
- 공식/Topic/VEVO 계열 채널
- audio, mv, lyrics 등 음원성 키워드

주요 감점:

- 가수명이 제목과 채널명 모두에 없음
- cover, 커버
- live, 라이브
- concert, 콘서트
- festival, 페스티벌
- showcase, 쇼케이스
- 특집, 방송, radio, session
- 너무 긴 영상

의도는 사용자가 선택한 원곡 가수 기준의 음원을 우선 재생하는 것입니다.  
공식 채널이어도 다른 가수의 리메이크나 라이브 영상이면 순위를 낮춥니다.

## 5.4 라디오

라디오 메뉴는 인터넷 라디오 재생과 편성표 조회를 제공합니다.

주요 파일:

- `radio.js`
- `radio_api.py`

주요 특징:

- KBS/MBC/SBS 계열 채널 관리
- 공식 편성표 소스 기반 파싱
- 채널별 resolver
- 즐겨찾기

라디오가 재생되지 않으면 먼저 실제 스트림 URL이 살아있는지 확인하고, 그 다음 `radio_api.py`와 `radio.js`의 채널 정보를 확인합니다.

## 5.5 YouTube

YouTube 메뉴는 기존 LocalTube 기능을 Media Portal UI에 통합한 메뉴입니다.

주요 기능:

- 검색
- 검색 결과 목록
- 썸네일
- 즐겨찾기
- 최근 검색
- 최근 조회
- 영상 재생

YouTube 공식 API 키 기반이 아니라 provider 기반 검색 구조입니다.  
provider 상태에 따라 검색 실패가 발생할 수 있습니다.

## 5.6 웹툰

웹툰 메뉴는 Bridge 기반으로 동작합니다.

주요 파일:

- `webtoon.js`
- `webtoon_api.py`

### 웹툰 BASE_URL

웹툰 원본 사이트 주소도 바뀔 수 있으므로 BASE_URL 탐색 로직이 있습니다.

기본 구조:

1. Telegram 주소 페이지 확인
2. 가장 최근 post 1개 확인
3. `최신` 또는 `현재` 텍스트 이후 첫 URL 추출
4. redirect 확인
5. 최종 BASE_URL 확정
6. BASE_URL 기준으로 목록, 검색, 상세 URL 조합

웹툰에서 Telegram BASE_URL 탐지는 직접 호출이어야 합니다.  
목록/상세 HTML 조회는 Bridge를 사용합니다.

### 웹툰 탭 구조

1레벨 탭:

- 즐겨찾기
- 웹툰
- 완결웹툰
- 소설

2레벨 버튼:

- 웹툰: 전체, 네이버, 다음, 카카오
- 완결웹툰: 전체, 네이버, 다음, 카카오
- 소설: 전체, 노벨피아, 네이버, 카카오

정렬 토글:

- 북마크순
- 조회순
- 최신순

### 웹툰 검색

검색 방식 토글:

- 검색:제목
- 검색:작가

URL 조합:

```text
제목 검색: <BASE_URL>/search?q=검색어
작가 검색: <BASE_URL>/search?q=검색어&field=author
```

### 웹툰 카드 표시

웹툰 목록, 완결웹툰 목록, 소설 목록, 검색 결과, 즐겨찾기 카드에는 가능한 경우 다음 정보가 표시됩니다.

- 좌측 상단: 완결 표시
- 좌측 하단: 웹툰/소설 구분
- 우측 상단: 즐겨찾기 별표
- 우측 하단: 플랫폼 로고
- 제목 옆: 총 회차 정보

즐겨찾기에는 단순 URL만 저장하지 않고 카드 표시용 메타 정보도 함께 저장합니다.

저장 메타:

- `title`
- `poster`
- `platformLogo`
- `contentType`
- `isCompleted`
- `episodeCountText`
- `sourceUrl`
- `savedAt`

## 6. 설정 기능

설정은 4개 박스 구조입니다.

### 6.1 활성화메뉴

상단 메뉴 표시 여부를 설정합니다.

- TV
- 영화/드라마
- 음악
- 라디오
- YouTube
- 웹툰

### 6.2 조회방식

영화/드라마 조회 방식을 선택합니다.

- Direct
- Bridge

Direct 실패 시 자동으로 Bridge로 넘어가지 않습니다.  
사용자가 직접 방식을 바꿔야 합니다.

### 6.3 즐겨찾기 관리

즐겨찾기와 My Box를 JSON 파일 하나로 내보내고 가져올 수 있습니다.

버튼:

- 내보내기
- 가져오기

가져오기 방식:

- 전체덮어쓰기
- 병합/중복제거

내보내기는 실행한 단말기에 JSON 파일을 저장합니다.  
가져오기는 실행한 단말기에서 JSON 파일을 선택합니다.

### 6.4 BASE URL 설정

영화/드라마와 웹툰의 BASE_URL 후보를 수동으로 지정할 수 있습니다.

구조:

```text
영화/드라마 [활성화]
[https://www.tvwiki32.net]

웹툰 [비활성화]
[]
```

활성화된 URL은 기존 탐색 로직의 0순위 후보입니다.  
수동 URL이 실패하면 기존 탐색 로직이 계속 실행됩니다.

## 7. 즐겨찾기 저장소

브라우저 localStorage 기반:

- `tv_bookmarks`
- `bonaMovieFavorites`
- `radioFavorites`
- `localtube:favorites:v2`
- `localtube:recents:v2`
- `localtube:queries:v2`
- `bonaWebtoonFavorites`

서버 파일 기반:

- 음악 My Box: `media-portal\data\saved_music.json`

내보내기/가져오기 JSON 스키마:

```text
media-portal-favorites-v1
```

## 8. PWA

PWA 관련 파일:

- `manifest.json`
- `service-worker.js`
- `assets`

iPhone Safari에서는 홈 화면 추가 시 아이콘과 전체화면 PWA 형태가 정상 동작합니다.

Android Chrome에서 전체화면 PWA처럼 보이려면 일반적으로 HTTPS와 유효한 manifest/service worker 조건이 필요합니다.  
`http://bona-acer:9110` 같은 로컬 HTTP 주소는 홈 화면 추가 시 단순 바로가기처럼 열릴 수 있습니다.

## 9. 배포 관련 주의사항

이 프로젝트는 로컬 서버 중심 구조입니다.  
Vercel 같은 서버리스 배포에는 적합하지 않은 부분이 있습니다.

주의 대상:

- TV 스트리밍 프록시
- 영화/드라마 Direct/Bridge 구조
- 웹툰 Chrome Bridge 구조
- 로컬 파일 기반 음악 My Box
- 서버 포트 상주
- 긴 연결 또는 외부 스트림 트래픽

특히 Bridge는 로컬 Chrome 확장프로그램이 필요하므로 일반 서버리스 환경에서는 그대로 동작하지 않습니다.

## 10. 유지보수 체크리스트

### 서버가 안 뜰 때

1. `netstat -ano | findstr :9110` 확인
2. 9110 포트를 잡은 PID 확인
3. 기존 프로세스 종료
4. 포그라운드 실행으로 오류 확인
5. 백그라운드 실행

### 영화/드라마가 안 뜰 때

1. 설정의 조회방식이 Direct인지 Bridge인지 확인
2. Direct면 원본 URL 직접 호출 가능 여부 확인
3. Bridge면 Bridge 탭 연결 여부 확인
4. BASE_URL 로그 확인
5. 수동 BASE URL 설정 여부 확인

### 웹툰이 안 뜰 때

1. Bridge 탭이 열려 있는지 확인
2. `/api/bridge/status` 상태 확인
3. Telegram에서 최신 URL을 제대로 읽는지 확인
4. BASE_URL이 `https://t.me`로 잡히지 않는지 확인
5. 원본 사이트 접속 가능 여부 확인

### 음악 매칭이 이상할 때

1. `music_api.py`의 점수 계산 확인
2. 제목/가수 일치 점수 확인
3. 공식 채널 가산점 확인
4. 라이브/방송/커버 감점 확인
5. YouTube provider 상태 확인

### 라디오가 안 나올 때

1. 실제 스트림 URL 확인
2. `radio.js` 채널 정보 확인
3. `radio_api.py` 공식 소스 파싱 확인
4. iPhone/PWA 재생 정책 확인

## 11. Git 관리

현재 Git 루트:

```text
C:\PROJECT\media
```

원격 저장소:

```text
https://github.com/Bonasijl-AI/media.git
```

기본 브랜치:

```text
main
```

일반 작업 흐름:

```cmd
git status
git add .
git commit -m "작업 내용"
git push origin main
```

## 12. 작업 원칙

이 프로젝트는 여러 외부 사이트, 로컬 서버, Chrome Bridge, 모바일 PWA 조건이 얽혀 있습니다.

작업 시 원칙:

- 추측으로 수정하지 않습니다.
- 임시 하드코딩을 피합니다.
- Direct와 Bridge 경계를 유지합니다.
- 웹툰 Telegram BASE_URL 탐지는 Bridge로 보내지 않습니다.
- 기능 수정 후 관련 설정과 저장소 구조를 함께 확인합니다.
- 한글 파일은 UTF-8 기준으로 다룹니다.
- 실패한 테스트 코드나 임시 파일을 남기지 않습니다.

## 13. 현재 핵심 상태 요약

- 실제 앱 소스: `C:\PROJECT\media\media-portal`
- 서버 포트: `9110`
- Bridge URL: `chrome-extension://ldeehcfbppcggpdkcacppdfngmmlijlj/bridge.html`
- 영화/드라마: Direct/Bridge 선택 가능
- 웹툰: Bridge 기반
- BASE URL 수동 설정: 0순위 후보 방식
- 즐겨찾기 내보내기/가져오기: JSON 1파일 방식
- GitHub 표시 README 위치: `C:\PROJECT\media\README.md`

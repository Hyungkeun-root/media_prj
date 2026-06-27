const RADIO_CHANNELS = {
    fm: [
        { frequency: "89.1", name: "KBS Cool FM", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=2fm", scheduleKey: "kbsCool" },
        { frequency: "89.7", name: "WBS 서울원음방송", stream: "https://radio.bsod.kr/stream/static?stn=wbs" },
        { frequency: "90.7", name: "iFM 경인방송", stream: "https://radio.bsod.kr/stream/static?stn=ifm" },
        { frequency: "91.9", name: "MBC FM4U", stream: "https://radio.bsod.kr/stream/static?stn=mbc&ch=fm4u", scheduleKey: "mbcFm4u" },
        { frequency: "93.1", name: "KBS 클래식FM", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=1fm" },
        { frequency: "93.9", name: "CBS 음악FM", stream: "https://radio.bsod.kr/stream/static?stn=cbs&ch=mfm" },
        { frequency: "94.5", name: "YTN 라디오", stream: "https://radio.bsod.kr/stream/static?stn=ytn" },
        { frequency: "95.1", name: "TBS FM", stream: "https://radio.bsod.kr/stream/static?stn=tbs&ch=fm" },
        { frequency: "95.9", name: "MBC 표준FM", stream: "https://radio.bsod.kr/stream/static?stn=mbc&ch=sfm" },
        { frequency: "96.7", name: "국방FM", stream: "https://radio.bsod.kr/stream/static?stn=kookbang" },
        { frequency: "97.3", name: "KBS 1라디오", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=1radio" },
        { frequency: "98.1", name: "CBS 표준FM", stream: "https://radio.bsod.kr/stream/static?stn=cbs&ch=sfm" },
        { frequency: "99.1", name: "국악방송", stream: "https://radio.bsod.kr/stream/static?stn=kugak" },
        { frequency: "99.9", name: "OBS 라디오", stream: "https://radio.bsod.kr/stream/static?stn=obs" },
        { frequency: "100.5", name: "TBN 경인교통방송", stream: "https://radio.bsod.kr/stream/static?stn=tbn" },
        { frequency: "101.3", name: "TBS eFM", stream: "https://radio.bsod.kr/stream/static?stn=tbs&ch=efm" },
        { frequency: "101.9", name: "BBS 서울불교방송", stream: "https://radio.bsod.kr/stream/static?stn=bbs" },
        { frequency: "102.7", name: "AFN FM Humphreys", stream: "https://radio.bsod.kr/stream/static?stn=afn&city=humphreys" },
        { frequency: "103.5", name: "SBS 러브FM", stream: "https://radio.bsod.kr/stream/static?stn=sbs&ch=lovefm" },
        { frequency: "104.5", name: "EBS FM", stream: "https://radio.bsod.kr/stream/static?stn=ebs&ch=fm" },
        { frequency: "104.9", name: "KBS 3라디오", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=3radio" },
        { frequency: "105.3", name: "CPBC 가톨릭평화방송", stream: "https://radio.bsod.kr/stream/static?stn=cpbc" },
        { frequency: "106.1", name: "KBS 해피FM", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=2radio" },
        { frequency: "106.9", name: "FEBC 서울극동방송", stream: "https://radio.bsod.kr/stream/static?stn=febc" },
        { frequency: "107.7", name: "SBS 파워FM", stream: "https://radio.bsod.kr/stream/static?stn=sbs&ch=powerfm", scheduleKey: "sbsPower" },
    ],
    am: [
        { frequency: "603", name: "KBS 2라디오", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=2radio" },
        { frequency: "711", name: "KBS 1라디오", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=1radio" },
        { frequency: "792", name: "SBS 러브FM", stream: "https://radio.bsod.kr/stream/static?stn=sbs&ch=lovefm" },
        { frequency: "837", name: "CBS 표준FM", stream: "https://radio.bsod.kr/stream/static?stn=cbs&ch=sfm" },
        { frequency: "900", name: "MBC 표준FM", stream: "https://radio.bsod.kr/stream/static?stn=mbc&ch=sfm" },
        { frequency: "972", name: "KBS 한민족방송", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=hanminjok" },
        { frequency: "1134", name: "KBS 3라디오", stream: "https://radio.bsod.kr/stream/static?stn=kbs&ch=3radio" },
    ],
};

const RADIO_SCHEDULES = {
    kbsCool: [
        { time: "00:00", title: "STATION Z" },
        { time: "02:00", title: "KBS Cool FM 심야 음악" },
        { time: "05:00", title: "상쾌한 아침 허유원입니다" },
        { time: "07:00", title: "조정식의 FM대행진" },
        { time: "09:00", title: "이현우의 음악앨범" },
        { time: "11:00", title: "박명수의 라디오쇼" },
        { time: "12:00", title: "폴킴의 가요광장" },
        { time: "14:00", title: "가비의 슈퍼라디오" },
        { time: "16:00", title: "윤정수 남창희의 미스터 라디오" },
        { time: "18:00", title: "사랑하기 좋은 날 이금희입니다" },
        { time: "20:00", title: "효정의 볼륨을 높여요" },
        { time: "22:00", title: "한해의 키스 더 라디오" },
    ],
    mbcFm4u: [
        { time: "00:00", title: "FM영화음악 김세윤입니다" },
        { time: "01:00", title: "MBC FM4U 심야 음악" },
        { time: "05:00", title: "세상을 여는 아침" },
        { time: "07:00", title: "굿모닝FM" },
        { time: "09:00", title: "오늘 아침 정지영입니다" },
        { time: "11:00", title: "이석훈의 브런치카페" },
        { time: "12:00", title: "정오의 희망곡 김신영입니다" },
        { time: "14:00", title: "두시의 데이트" },
        { time: "16:00", title: "완벽한 하루" },
        { time: "18:00", title: "배철수의 음악캠프" },
        { time: "20:00", title: "김이나의 별이 빛나는 밤에" },
        { time: "22:00", title: "친한친구" },
    ],
    sbsPower: [
        { time: "01:00", title: "애프터클럽" },
        { time: "02:00", title: "파워FM 정기정파" },
        { time: "05:00", title: "이인권의 펀펀투데이" },
        { time: "07:00", title: "김영철의 파워FM" },
        { time: "09:00", title: "아름다운 이 아침, 봉태규입니다" },
        { time: "11:00", title: "박하선의 씨네타운" },
        { time: "12:00", title: "12시엔 주현영" },
        { time: "14:00", title: "두시탈출 컬투쇼" },
        { time: "16:00", title: "황제성의 황제파워" },
        { time: "18:00", title: "박소현의 러브게임" },
        { time: "20:00", title: "웬디의 영스트리트" },
        { time: "22:00", title: "배성재의 텐" },
        { time: "23:00", title: "딘딘의 뮤직하이" },
    ],
    wbs: buildRadioBlockSchedule("WBS 정규방송"),
    ifm: buildRadioBlockSchedule("iFM 정규방송"),
    kbsClassic: buildRadioBlockSchedule("KBS 클래식FM 정규방송"),
    cbsMusic: buildRadioBlockSchedule("CBS 음악FM 정규방송"),
    ytn: buildRadioBlockSchedule("YTN 라디오 뉴스"),
    tbsFm: buildRadioBlockSchedule("TBS FM 정규방송"),
    mbcStandard: buildRadioBlockSchedule("MBC 표준FM 정규방송"),
    defense: buildRadioBlockSchedule("국방FM 정규방송"),
    kbs1: buildRadioBlockSchedule("KBS 1라디오 정규방송"),
    cbsStandard: buildRadioBlockSchedule("CBS 표준FM 정규방송"),
    gugak: buildRadioBlockSchedule("국악방송 정규방송"),
    obs: buildRadioBlockSchedule("OBS 라디오 정규방송"),
    tbn: buildRadioBlockSchedule("TBN 교통방송"),
    tbsEfm: buildRadioBlockSchedule("TBS eFM 정규방송"),
    bbs: buildRadioBlockSchedule("BBS 불교방송"),
    afn: buildRadioBlockSchedule("AFN 정규방송"),
    sbsLove: buildRadioBlockSchedule("SBS 러브FM 정규방송"),
    ebs: buildRadioBlockSchedule("EBS FM 정규방송"),
    kbs3: buildRadioBlockSchedule("KBS 3라디오 정규방송"),
    cpbc: buildRadioBlockSchedule("CPBC 평화방송"),
    kbsHappy: buildRadioBlockSchedule("KBS 해피FM 정규방송"),
    febc: buildRadioBlockSchedule("FEBC 극동방송"),
    kbsHanminjok: buildRadioBlockSchedule("KBS 한민족방송"),
};

const RADIO_SCHEDULE_KEYS = {
    "fm:89.1": "kbsCool",
    "fm:89.7": "wbs",
    "fm:90.7": "ifm",
    "fm:91.9": "mbcFm4u",
    "fm:93.1": "kbsClassic",
    "fm:93.9": "cbsMusic",
    "fm:94.5": "ytn",
    "fm:95.1": "tbsFm",
    "fm:95.9": "mbcStandard",
    "fm:96.7": "defense",
    "fm:97.3": "kbs1",
    "fm:98.1": "cbsStandard",
    "fm:99.1": "gugak",
    "fm:99.9": "obs",
    "fm:100.5": "tbn",
    "fm:101.3": "tbsEfm",
    "fm:101.9": "bbs",
    "fm:102.7": "afn",
    "fm:103.5": "sbsLove",
    "fm:104.5": "ebs",
    "fm:104.9": "kbs3",
    "fm:105.3": "cpbc",
    "fm:106.1": "kbsHappy",
    "fm:106.9": "febc",
    "fm:107.7": "sbsPower",
    "am:603": "kbsHappy",
    "am:711": "kbs1",
    "am:792": "sbsLove",
    "am:837": "cbsStandard",
    "am:900": "mbcStandard",
    "am:972": "kbsHanminjok",
    "am:1134": "kbs3",
};

const RADIO_REMOTE_SCHEDULE_KEYS = new Set(["kbsCool", "mbcFm4u", "mbcStandard", "sbsPower", "sbsLove"]);
const radioRemoteSchedules = {};
let radioScheduleRequestId = 0;

function buildRadioBlockSchedule(title) {
    return [
        { time: "00:00", title: `${title} 심야방송` },
        { time: "05:00", title: `${title} 새벽방송` },
        { time: "07:00", title: `${title} 아침방송` },
        { time: "09:00", title: `${title} 오전방송` },
        { time: "12:00", title: `${title} 낮방송` },
        { time: "14:00", title: `${title} 오후방송` },
        { time: "16:00", title: `${title} 퇴근길 방송` },
        { time: "18:00", title: `${title} 저녁방송` },
        { time: "20:00", title: `${title} 밤방송` },
        { time: "22:00", title: `${title} 심야 음악` },
    ];
}

let radioBand = "fm";
let radioIndex = getDefaultRadioIndex(radioBand);
let radioIsPlaying = false;
let radioDropdownOpen = false;
let radioHls = null;
let radioElements = {};
let radioScope = "favorite";
let radioScheduleExpanded = false;
const RADIO_FAVORITES_KEY = "radioFavorites";
const radioFallbackSchedules = new Map();

function setupRadioTab() {
    radioElements = {
        bandButtons: Array.from(document.querySelectorAll(".radio-band-btn")),
        frequency: document.getElementById("radioFrequency"),
        name: document.getElementById("radioName"),
        status: document.getElementById("radioStatus"),
        bookmarkButton: document.getElementById("radioBookmarkButton"),
        currentProgram: document.getElementById("radioCurrentProgram"),
        listButton: document.getElementById("radioListButton"),
        dropdown: document.getElementById("radioDropdown"),
        scopeButton: document.getElementById("radioScopeButton"),
        prevButton: document.getElementById("radioPrevButton"),
        nextButton: document.getElementById("radioNextButton"),
        playButton: document.getElementById("radioPlayButton"),
        playerBox: document.getElementById("radioPlayerBox"),
        player: document.getElementById("radioPlayer"),
        scheduleBox: document.getElementById("radioScheduleBox"),
    };

    if (!radioElements.frequency || !radioElements.dropdown) return;

    radioElements.bandButtons.forEach((button) => {
        button.addEventListener("click", () => switchRadioBand(button.dataset.radioBand));
    });

    radioElements.listButton.addEventListener("click", toggleRadioDropdown);
    radioElements.scopeButton.addEventListener("click", toggleRadioScope);
    radioElements.prevButton.addEventListener("click", () => stepRadioChannel(1));
    radioElements.nextButton.addEventListener("click", () => stepRadioChannel(-1));
    radioElements.playButton.addEventListener("click", toggleRadioPlayback);
    radioElements.bookmarkButton.addEventListener("click", toggleRadioFavorite);

    document.addEventListener("click", (event) => {
        const target = event.target;
        if (!radioDropdownOpen || !radioElements.dropdown || !radioElements.listButton) return;
        if (radioElements.dropdown.contains(target) || radioElements.listButton.contains(target)) return;
        closeRadioDropdown();
    });

    renderRadioDropdown();
    renderRadioSelection();
    window.setInterval(renderRadioSchedule, 60000);
}

function activateRadioTab() {
    renderRadioSelection();
}

function deactivateRadioTab() {
    stopRadioPlayback();
    closeRadioDropdown();
}

function getRadioList() {
    return [...(RADIO_CHANNELS[radioBand] || [])].sort((a, b) => {
        return Number(a.frequency) - Number(b.frequency);
    });
}

function getDefaultRadioIndex(band) {
    const list = [...(RADIO_CHANNELS[band] || [])].sort((a, b) => {
        return Number(a.frequency) - Number(b.frequency);
    });
    if (band !== "fm") return 0;
    return Math.max(0, list.findIndex((channel) => channel.frequency === "107.7"));
}

function getCurrentRadioChannel() {
    const list = getRadioList();
    return list[radioIndex] || list[0];
}

function switchRadioBand(nextBand) {
    if (!RADIO_CHANNELS[nextBand]) return;
    if (radioBand === nextBand) {
        radioIndex = getDefaultRadioIndex(nextBand);
        renderRadioDropdown();
        renderRadioSelection();
        return;
    }
    const wasPlaying = radioIsPlaying;
    stopRadioPlayback();
    radioBand = nextBand;
    radioIndex = getDefaultRadioIndex(nextBand);
    radioElements.bandButtons.forEach((button) => {
        const isActive = button.dataset.radioBand === radioBand;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    renderRadioDropdown();
    renderRadioSelection();
    if (wasPlaying) startRadioPlayback();
}

function renderRadioSelection() {
    const channel = getCurrentRadioChannel();
    if (!channel || !radioElements.frequency || !radioElements.name) return;

    radioElements.frequency.textContent = channel.frequency;
    radioElements.name.textContent = channel.name;
    radioElements.currentProgram.textContent = getCurrentProgramTitle(channel);
    if (radioElements.status) {
        radioElements.status.textContent = radioIsPlaying ? `재생 중 - ${channel.frequency} ${channel.name}` : "대기 중";
    }
    radioElements.playButton.textContent = radioIsPlaying ? "정지" : "재생";
    renderRadioScopeState();
    renderRadioFavoriteState();
    renderRadioSchedule();
    loadRemoteRadioSchedule(channel);

    Array.from(radioElements.dropdown.querySelectorAll(".radio-option")).forEach((button, index) => {
        const isSelected = index === radioIndex;
        button.classList.toggle("active", isSelected);
        button.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
}

function getCurrentProgramTitle(channel) {
    const schedule = getRadioSchedule(channel);
    if (!schedule || schedule.length < 2) return "편성표 준비 중입니다.";
    const current = getScheduleWindow(schedule).find((row) => row.state === "current");
    return current ? current.title : "편성표 준비 중입니다.";
}

function getRadioSchedule(channel) {
    if (!channel) return null;
    const scheduleKey = getRadioScheduleKey(channel);
    if (scheduleKey && radioRemoteSchedules[scheduleKey]) return radioRemoteSchedules[scheduleKey];
    if (scheduleKey && RADIO_SCHEDULES[scheduleKey]) return RADIO_SCHEDULES[scheduleKey];
    return getFallbackRadioSchedule(channel);
}

function getRadioScheduleKey(channel) {
    if (!channel) return "";
    const mappedKey = RADIO_SCHEDULE_KEYS[`${radioBand}:${channel.frequency}`];
    return channel.scheduleKey || mappedKey || "";
}

async function loadRemoteRadioSchedule(channel) {
    const scheduleKey = getRadioScheduleKey(channel);
    if (!RADIO_REMOTE_SCHEDULE_KEYS.has(scheduleKey)) return;
    if (radioRemoteSchedules[scheduleKey]) return;

    const requestId = ++radioScheduleRequestId;
    try {
        const res = await fetch(`/api/radio/schedule?channel=${encodeURIComponent(scheduleKey)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !Array.isArray(data.items) || data.items.length < 2) return;
        radioRemoteSchedules[scheduleKey] = data.items;
        if (requestId === radioScheduleRequestId && getRadioScheduleKey(getCurrentRadioChannel()) === scheduleKey) {
            renderRadioSchedule();
            if (radioElements.currentProgram) {
                radioElements.currentProgram.textContent = getCurrentProgramTitle(getCurrentRadioChannel());
            }
        }
    } catch (error) {
        console.warn("Failed to load remote radio schedule:", error);
    }
}

function getFallbackRadioSchedule(channel) {
    const key = getRadioFavoriteKey(channel);
    if (!radioFallbackSchedules.has(key)) {
        radioFallbackSchedules.set(key, buildRadioBlockSchedule(`${channel.name} 정규방송`));
    }
    return radioFallbackSchedules.get(key);
}

function getRadioFavoriteKey(channel = getCurrentRadioChannel(), band = radioBand) {
    if (!channel) return "";
    return `${band}:${channel.frequency}:${channel.name}`;
}

function getRadioFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(RADIO_FAVORITES_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function setRadioFavorites(favorites) {
    localStorage.setItem(RADIO_FAVORITES_KEY, JSON.stringify(favorites));
}

function toggleRadioFavorite() {
    const channel = getCurrentRadioChannel();
    const key = getRadioFavoriteKey(channel);
    if (!key) return;

    const favorites = getRadioFavorites();
    const exists = favorites.some((item) => item.key === key);
    const nextFavorites = exists
        ? favorites.filter((item) => item.key !== key)
        : [...favorites, { key, band: radioBand, frequency: channel.frequency, name: channel.name, stream: channel.stream }];
    setRadioFavorites(nextFavorites);
    renderRadioFavoriteState();
    renderRadioScopeState();
}

function renderRadioFavoriteState() {
    if (!radioElements.bookmarkButton) return;
    const key = getRadioFavoriteKey();
    const isFavorite = getRadioFavorites().some((item) => item.key === key);
    radioElements.bookmarkButton.classList.toggle("active", isFavorite);
    radioElements.bookmarkButton.setAttribute("aria-label", isFavorite ? "라디오 즐겨찾기 해제" : "라디오 즐겨찾기");
    const icon = radioElements.bookmarkButton.querySelector("svg");
    if (icon) icon.setAttribute("fill", isFavorite ? "currentColor" : "none");
}

function toggleRadioScope() {
    radioScope = radioScope === "all" ? "favorite" : "all";
    renderRadioScopeState();
}

function renderRadioScopeState() {
    if (!radioElements.scopeButton) return;
    const isFavoriteScope = radioScope === "favorite";
    radioElements.scopeButton.textContent = isFavoriteScope ? "★" : "ALL";
    radioElements.scopeButton.classList.toggle("active", isFavoriteScope);
    radioElements.scopeButton.setAttribute("aria-label", isFavoriteScope ? "즐겨찾기 채널 이동" : "전체 채널 이동");
}

function renderRadioSchedule() {
    if (!radioElements.scheduleBox) return;
    const channel = getCurrentRadioChannel();
    const schedule = getRadioSchedule(channel);

    if (!schedule || schedule.length < 2) {
        if (radioElements.currentProgram) {
            radioElements.currentProgram.textContent = "편성표 준비 중입니다.";
        }
        radioElements.scheduleBox.innerHTML = `
            <div class="radio-schedule-empty">
                ${channel ? `${channel.name} 편성표 준비 중입니다.` : "편성표 준비 중입니다."}
            </div>
        `;
        return;
    }

    const rows = radioScheduleExpanded ? getExpandedScheduleRows(schedule) : getScheduleWindow(schedule);
    const current = rows.find((row) => row.state === "current");
    if (radioElements.currentProgram) {
        radioElements.currentProgram.textContent = getCurrentProgramTitle(channel);
    }
    radioElements.scheduleBox.innerHTML = `
        <div class="radio-schedule-title-row">
            <div class="radio-schedule-title">${escapeRadioHtml(channel.name)} 편성표</div>
            <button class="radio-schedule-toggle" type="button" id="radioScheduleToggleButton">
                ${radioScheduleExpanded ? "접기" : "전체보기"}
            </button>
        </div>
        <div class="radio-schedule-list ${radioScheduleExpanded ? "expanded" : ""}">
            ${rows.map((row) => `
                <div class="radio-schedule-row ${row.state}">
                    <span class="radio-schedule-state">${row.label}</span>
                    <span class="radio-schedule-time">${row.time}</span>
                    <span class="radio-schedule-name">${escapeRadioHtml(row.title)}</span>
                </div>
            `).join("")}
        </div>
    `;
    const toggleButton = document.getElementById("radioScheduleToggleButton");
    if (toggleButton) toggleButton.addEventListener("click", toggleRadioScheduleExpanded);
}

function toggleRadioScheduleExpanded() {
    radioScheduleExpanded = !radioScheduleExpanded;
    renderRadioSchedule();
}

function getScheduleWindow(schedule) {
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const baseItems = schedule.map((item) => ({
        ...item,
        minutes: parseRadioTime(item.time),
    })).sort((a, b) => a.minutes - b.minutes);

    const expanded = [
        ...baseItems.map((item) => ({ ...item, minutes: item.minutes - 1440 })),
        ...baseItems,
        ...baseItems.map((item) => ({ ...item, minutes: item.minutes + 1440 })),
    ];

    let currentIndex = expanded.findIndex((item, index) => {
        const next = expanded[index + 1];
        return next && item.minutes <= currentMin && currentMin < next.minutes;
    });

    if (currentIndex < 0) {
        currentIndex = expanded.findIndex((item, index) => {
            const next = expanded[index + 1];
            return next && item.minutes <= currentMin + 1440 && currentMin + 1440 < next.minutes;
        });
    }

    const safeIndex = Math.max(1, currentIndex);
    return [
        formatScheduleRow(expanded[safeIndex - 1], "prev", "이전"),
        formatScheduleRow(expanded[safeIndex], "current", "현재"),
        formatScheduleRow(expanded[safeIndex + 1], "next", "다음"),
    ].filter(Boolean);
}

function getExpandedScheduleRows(schedule) {
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const baseItems = schedule.map((item) => ({
        ...item,
        minutes: parseRadioTime(item.time),
    })).sort((a, b) => a.minutes - b.minutes);

    const expanded = [
        ...baseItems,
        ...baseItems.map((item) => ({ ...item, minutes: item.minutes + 1440 })),
    ];

    return expanded
        .filter((item) => item.minutes >= 0 && item.minutes <= 1560)
        .map((item, index, list) => {
            const next = list[index + 1];
            const isCurrent = item.minutes <= currentMin && (!next || currentMin < next.minutes);
            return formatScheduleRow(item, isCurrent ? "current" : "normal", isCurrent ? "현재" : "");
        })
        .filter(Boolean);
}

function parseRadioTime(timeText) {
    const [hour, minute] = timeText.split(":").map(Number);
    return hour * 60 + minute;
}

function formatScheduleRow(item, state, label) {
    if (!item) return null;
    return {
        state,
        label,
        time: normalizeRadioTime(item.minutes),
        title: item.title,
    };
}

function normalizeRadioTime(minutes) {
    const dayMinutes = ((minutes % 1440) + 1440) % 1440;
    const hour = Math.floor(dayMinutes / 60);
    const minute = dayMinutes % 60;
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function escapeRadioHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        }[char];
    });
}

function renderRadioDropdown() {
    if (!radioElements.dropdown) return;
    radioElements.dropdown.innerHTML = getRadioList().map((channel, index) => `
        <button class="radio-option" type="button" role="option" data-index="${index}" aria-selected="${index === radioIndex ? "true" : "false"}">
            <span class="radio-option-frequency">${channel.frequency}</span>
            <span class="radio-option-name">${channel.name}</span>
        </button>
    `).join("");

    radioElements.dropdown.querySelectorAll(".radio-option").forEach((button) => {
        button.addEventListener("click", () => selectRadioChannel(Number(button.dataset.index)));
    });
}

function selectRadioChannel(index) {
    const list = getRadioList();
    if (!list[index]) return;
    const wasPlaying = radioIsPlaying;
    if (wasPlaying) stopRadioPlayback();
    radioIndex = index;
    renderRadioSelection();
    closeRadioDropdown();
    if (wasPlaying) startRadioPlayback();
}

function stepRadioChannel(direction) {
    const fullList = getRadioList();
    const list = getRadioNavigationList();
    if (list.length <= 1) return;

    const current = getCurrentRadioChannel();
    const currentKey = getRadioFavoriteKey(current);
    let currentNavIndex = list.findIndex((channel) => getRadioFavoriteKey(channel) === currentKey);

    if (currentNavIndex < 0) {
        const currentFrequency = Number(current.frequency);
        if (direction > 0) {
            const higherIndex = list.findIndex((channel) => Number(channel.frequency) > currentFrequency);
            currentNavIndex = higherIndex >= 0 ? higherIndex - 1 : list.length - 1;
        } else {
            const lowerIndex = findLastRadioIndex(list, (channel) => Number(channel.frequency) < currentFrequency);
            currentNavIndex = lowerIndex >= 0 ? lowerIndex + 1 : 0;
        }
    }

    const nextNavIndex = (currentNavIndex + direction + list.length) % list.length;
    const nextKey = getRadioFavoriteKey(list[nextNavIndex]);
    const nextFullIndex = fullList.findIndex((channel) => getRadioFavoriteKey(channel) === nextKey);
    if (nextFullIndex >= 0) selectRadioChannel(nextFullIndex);
}

function getRadioNavigationList() {
    const list = getRadioList();
    if (radioScope !== "favorite") return list;

    const favoriteKeys = new Set(getRadioFavorites()
        .filter((item) => item.band === radioBand)
        .map((item) => item.key));
    return list.filter((channel) => favoriteKeys.has(getRadioFavoriteKey(channel)));
}

function findLastRadioIndex(list, predicate) {
    for (let index = list.length - 1; index >= 0; index -= 1) {
        if (predicate(list[index], index)) return index;
    }
    return -1;
}

function toggleRadioDropdown() {
    if (radioDropdownOpen) {
        closeRadioDropdown();
    } else {
        openRadioDropdown();
    }
}

function openRadioDropdown() {
    radioDropdownOpen = true;
    radioElements.dropdown.hidden = false;
    radioElements.listButton.setAttribute("aria-expanded", "true");
}

function closeRadioDropdown() {
    if (!radioElements.dropdown || !radioElements.listButton) return;
    radioDropdownOpen = false;
    radioElements.dropdown.hidden = true;
    radioElements.listButton.setAttribute("aria-expanded", "false");
}

function toggleRadioPlayback() {
    if (radioIsPlaying) {
        stopRadioPlayback();
    } else {
        startRadioPlayback();
    }
}

function startRadioPlayback() {
    const channel = getCurrentRadioChannel();
    if (!channel || !radioElements.player) return;
    radioIsPlaying = true;
    if (radioElements.playerBox) radioElements.playerBox.hidden = true;
    loadRadioStream(channel.stream);
    radioElements.player.play().catch(() => {
        if (radioElements.status) {
            radioElements.status.textContent = "재생 버튼을 한 번 더 눌러 주세요.";
        }
    });
    renderRadioSelection();
}

function stopRadioPlayback() {
    radioIsPlaying = false;
    destroyRadioHls();
    if (radioElements.player) {
        radioElements.player.pause();
        radioElements.player.removeAttribute("src");
        radioElements.player.load();
    }
    if (radioElements.playerBox) radioElements.playerBox.hidden = true;
    renderRadioSelection();
}

function loadRadioStream(streamUrl) {
    destroyRadioHls();
    if (window.Hls && window.Hls.isSupported()) {
        radioHls = new window.Hls();
        radioHls.loadSource(streamUrl);
        radioHls.attachMedia(radioElements.player);
        return;
    }
    radioElements.player.src = streamUrl;
}

function destroyRadioHls() {
    if (!radioHls) return;
    radioHls.destroy();
    radioHls = null;
}

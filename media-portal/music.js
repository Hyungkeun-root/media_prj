let musicChart = [];
let musicChartLoaded = false;
let musicLoading = false;
let youtubePlayer = null;
let youtubeApiReady = false;
let activeMusicRank = null;
let activeMusicState = "idle";
let activeMusicKey = "";
let musicPlayRequestId = 0;
let musicTimerId = null;
let activeMusicTimeText = "";
let activeMusicDisplaySeconds = 0;
let musicTimerBaseSeconds = 0;
let musicTimerStartedAt = 0;
let activeMusicView = "melon100";
let repeatMusicKey = "";
let sequenceMusicActive = false;
let activeMusicCandidates = [];
let activeMusicCandidateIndex = 0;
let activeMusicSourceText = "";
let savedMusicItems = [];
let musicSearchQuery = "";
const savedMusicKeys = new Set();

function setupMusicTab() {
    document.querySelectorAll("[data-action='play-all-music']").forEach(btn => {
        btn.addEventListener("click", () => toggleSequenceMusic());
    });
    document.querySelectorAll("[data-action='sequence-prev']").forEach(btn => {
        btn.addEventListener("click", () => moveSequenceMusic(-1));
    });
    document.querySelectorAll("[data-action='sequence-next']").forEach(btn => {
        btn.addEventListener("click", () => moveSequenceMusic(1));
    });
    const musicSearchInput = document.getElementById("musicSearchInput");
    if (musicSearchInput) {
        musicSearchInput.addEventListener("keydown", event => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            const keyword = musicSearchInput.value.trim();
            if (!keyword) return;
            activeMusicView = "melon100";
            updateMusicViewTabs();
            loadMusicSearch(keyword);
        });
    }
    document.querySelectorAll(".music-view-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const view = btn.dataset.musicView || "melon100";
            if (view === activeMusicView) {
                if (view === "melon100") {
                    musicSearchQuery = "";
                    loadMusicChart({ force: true });
                }
                return;
            }
            activeMusicView = view;
            updateMusicViewTabs();
            if (view === "melon100") {
                musicSearchQuery = "";
                loadMusicChart();
            } else {
                repeatMusicKey = "";
                sequenceMusicActive = false;
                updateSequenceMusicButton();
                stopMusicPlayback();
                renderMusicChart();
            }
        });
    });
    updateMusicViewTabs();
    loadSavedMusic();
}

function activateMusicTab() {
    if (activeMusicView === "melon100") {
        loadMusicChart();
    } else {
        renderMusicChart();
    }
}

function deactivateMusicTab() {
    repeatMusicKey = "";
    sequenceMusicActive = false;
    updateSequenceMusicButton();
    stopMusicPlayback();
}

function stopMusicPlayback() {
    musicPlayRequestId += 1;
    stopMusicTimer();

    if (youtubePlayer && typeof youtubePlayer.stopVideo === "function") {
        try {
            youtubePlayer.stopVideo();
        } catch (e) {
            console.warn("Failed to stop music playback:", e);
        }
    }

    activeMusicRank = null;
    activeMusicKey = "";
    activeMusicState = "idle";
    activeMusicTimeText = "";
    activeMusicDisplaySeconds = 0;
    activeMusicCandidates = [];
    activeMusicCandidateIndex = 0;
    activeMusicSourceText = "";
    renderMusicChart();
}

function updateMusicViewTabs() {
    document.querySelectorAll(".music-view-btn").forEach(btn => {
        const active = btn.dataset.musicView === activeMusicView;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".music-view-panel").forEach(panel => {
        panel.hidden = panel.dataset.musicPanel !== activeMusicView;
    });
    updateSequenceMusicButton();
}

function updateSequenceMusicButton() {
    const list = getActiveMusicList();
    document.querySelectorAll("[data-action='sequence-prev']").forEach(btn => {
        btn.disabled = !list.length;
        btn.setAttribute("aria-disabled", list.length ? "false" : "true");
    });
    document.querySelectorAll("[data-action='sequence-next']").forEach(btn => {
        btn.disabled = !list.length;
        btn.setAttribute("aria-disabled", list.length ? "false" : "true");
    });

    document.querySelectorAll("[data-action='play-all-music']").forEach(btn => {
        btn.classList.toggle("sequence-active", sequenceMusicActive);
        btn.innerHTML = "";

        if (!sequenceMusicActive) {
            btn.textContent = "전체재생";
            return;
        }

        const activeItem = getActiveMusicItem();
        const label = activeItem
            ? `전체재생중 - ${activeItem.title}, ${activeItem.artist}, ${activeItem.album}`
            : "전체재생중";
        const viewport = document.createElement("span");
        const track = document.createElement("span");
        viewport.className = "sequence-marquee";
        track.className = "sequence-marquee-track";
        track.textContent = label;
        viewport.appendChild(track);
        btn.appendChild(viewport);
    });
}

function getActiveMusicItem() {
    if (!activeMusicKey) return null;
    return getActiveMusicList().find(item => getMusicKey(item) === activeMusicKey) || null;
}

function renderMusicChartStatus(message) {
    const musicChartContainer = getActiveMusicContainer();
    if (!musicChartContainer) return;

    musicChartContainer.innerHTML = `<div class="empty-panel">${message}</div>`;
}

async function loadMusicChart(options = {}) {
    if (activeMusicView !== "melon100") return;
    if (musicLoading) return;
    if (musicChartLoaded && !options.force) {
        renderMusicChart();
        return;
    }

    musicLoading = true;
    musicSearchQuery = "";
    renderMusicChartStatus("Melon TOP 100을 불러오는 중입니다.");

    try {
        const res = await fetch('/api/music/melon-chart');
        if (!res.ok) {
            throw new Error(`차트 요청 실패 (${res.status})`);
        }
        const data = await res.json();
        musicChart = Array.isArray(data.items) ? data.items : [];
        musicChartLoaded = true;
        renderMusicChart();
    } catch (e) {
        console.error("Failed to load Melon chart:", e);
        renderMusicChartStatus("차트를 불러오지 못했습니다. 새로고침을 다시 눌러주세요.");
    } finally {
        musicLoading = false;
    }
}

async function loadMusicSearch(keyword) {
    if (musicLoading) return;

    musicLoading = true;
    musicSearchQuery = keyword;
    repeatMusicKey = "";
    sequenceMusicActive = false;
    updateSequenceMusicButton();
    stopMusicPlayback();
    renderMusicChartStatus(`'${escapeHtml(keyword)}' 검색 결과를 불러오는 중입니다.`);

    try {
        const params = new URLSearchParams({ q: keyword });
        const res = await fetch(`/api/music/melon-search?${params.toString()}`);
        if (!res.ok) {
            throw new Error(`검색 요청 실패 (${res.status})`);
        }
        const data = await res.json();
        musicChart = Array.isArray(data.items) ? data.items : [];
        musicChartLoaded = true;
        renderMusicChart();
    } catch (e) {
        console.error("Failed to search Melon songs:", e);
        renderMusicChartStatus("검색 결과를 불러오지 못했습니다.");
    } finally {
        musicLoading = false;
    }
}

function renderMusicChart() {
    const musicChartContainer = getActiveMusicContainer();
    if (!musicChartContainer) return;
    const list = getActiveMusicList();

    if (!list.length) {
        renderMusicChartStatus(activeMusicView === "mybox" ? "저장된 노래가 없습니다." : "표시할 차트가 없습니다.");
        return;
    }

    musicChartContainer.innerHTML = "";
    list.forEach((item, index) => {
        const itemKey = getMusicKey(item);
        const displayRank = activeMusicView === "mybox" ? index + 1 : item.rank || index + 1;
        const saved = isMusicSaved(item);
        const repeated = repeatMusicKey === itemKey;
        const row = document.createElement("div");
        row.className = `music-row ${activeMusicKey === itemKey ? 'playing' : ''}`;
        row.dataset.rank = String(displayRank);
        row.dataset.musicKey = itemKey;
        row.innerHTML = `
            <div class="music-rank">${displayRank}</div>
            <div class="music-title">
                ${item.image ? `<img class="music-cover" src="${escapeHtml(item.image)}" alt="">` : ''}
                <div class="music-info-text">
                    <div class="music-song-line">
                        <span class="music-song" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
                        <span class="music-artist" title="${escapeHtml(item.artist)}">${escapeHtml(item.artist)}</span>
                    </div>
                    <div class="music-album-name" title="${escapeHtml(item.album)}">${escapeHtml(item.album)}</div>
                </div>
            </div>
            <div class="music-controls">
                <div class="music-control-buttons">
                    <button class="btn music-control-btn" type="button" aria-label="처음으로 가기" title="처음으로 가기" data-action="start">
                        <span class="music-toggle-symbol music-text-icon" aria-hidden="true">&#x23EE;&#xFE0E;</span>
                    </button>
                    <button class="btn music-control-btn music-toggle-btn" type="button" aria-label="재생 또는 일시정지" data-action="toggle">
                        <span class="music-toggle-symbol">${activeMusicKey === itemKey && activeMusicState === 'playing' ? 'II' : '&#9654;'}</span>
                    </button>
                    <button class="btn music-control-btn ${repeated ? 'repeat-active' : ''}" type="button" aria-label="${repeated ? '반복재생 끄기' : '반복재생'}" title="${repeated ? '반복재생 끄기' : '반복재생'}" data-action="repeat">
                        <span class="music-toggle-symbol music-text-icon" aria-hidden="true">&#x21BB;</span>
                    </button>
                    <button class="btn music-control-btn ${saved ? 'saved' : ''}" type="button" aria-label="${saved ? '저장 삭제' : '저장'}" title="${saved ? '저장 삭제' : '저장'}" data-action="save">
                        <span class="music-toggle-symbol music-save-icon" aria-hidden="true">
                            <span class="music-save-stem"></span>
                            <span class="music-save-head"></span>
                            <span class="music-save-tray"></span>
                        </span>
                    </button>
                </div>
                <div class="music-time" data-role="time">${activeMusicKey === itemKey ? activeMusicTimeText : ''}</div>
                <div class="music-source" data-role="source">${activeMusicKey === itemKey ? escapeHtml(activeMusicSourceText) : ''}</div>
            </div>
        `;

        row.querySelector('[data-action="start"]').addEventListener("click", () => restartMusic(item));
        row.querySelector('[data-action="toggle"]').addEventListener("click", () => toggleMusic(item, { manual: true }));
        row.querySelector('[data-action="repeat"]').addEventListener("click", () => toggleRepeatMusic(item));
        row.querySelector('[data-action="save"]').addEventListener("click", () => toggleMusicSave(item));
        musicChartContainer.appendChild(row);
    });
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function getMusicKey(item) {
    return [item.title, item.artist, item.album].map(value => String(value || "").trim().toLowerCase()).join("|");
}

function isMusicSaved(item) {
    return savedMusicKeys.has(getMusicKey(item));
}

async function loadSavedMusic() {
    try {
        const res = await fetch('/api/music/saved');
        if (!res.ok) return;
        const data = await res.json();
        savedMusicKeys.clear();
        savedMusicItems = (Array.isArray(data.items) ? data.items : []).map((item, index) => ({
            ...item,
            rank: index + 1
        }));
        savedMusicItems.forEach(item => {
            savedMusicKeys.add(getMusicKey(item));
        });
        renderMusicChart();
    } catch (e) {
        console.error("Failed to load saved music:", e);
    }
}

async function toggleMusicSave(item) {
    const saved = isMusicSaved(item);
    const endpoint = saved ? '/api/music/delete' : '/api/music/save';
    const failureMessage = saved ? "저장 삭제를 하지 못했습니다." : "저장하지 못했습니다.";

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!res.ok) {
            throw new Error(`저장 상태 변경 실패 (${res.status})`);
        }
        if (saved) {
            savedMusicKeys.delete(getMusicKey(item));
            savedMusicItems = savedMusicItems.filter(savedItem => getMusicKey(savedItem) !== getMusicKey(item));
        } else {
            savedMusicKeys.add(getMusicKey(item));
            savedMusicItems.unshift({ ...item, rank: 1 });
            savedMusicItems = savedMusicItems.map((savedItem, index) => ({ ...savedItem, rank: index + 1 }));
        }
        renderMusicChart();
    } catch (e) {
        console.error("Failed to toggle saved music:", e);
        alert(failureMessage);
    }
}

function toggleRepeatMusic(item) {
    const key = getMusicKey(item);
    repeatMusicKey = repeatMusicKey === key ? "" : key;
    renderMusicChart();
}

async function toggleSequenceMusic() {
    if (sequenceMusicActive) {
        sequenceMusicActive = false;
        updateSequenceMusicButton();
        return;
    }

    if (activeMusicView === "melon100" && (!musicChartLoaded || !musicChart.length)) {
        await loadMusicChart();
    }
    const list = getActiveMusicList();
    if (!list.length) return;

    sequenceMusicActive = true;
    repeatMusicKey = "";
    updateSequenceMusicButton();
    stopMusicTimer();
    if (youtubePlayer && typeof youtubePlayer.stopVideo === "function") {
        youtubePlayer.stopVideo();
    }
    activeMusicRank = null;
    activeMusicKey = "";
    await toggleMusic(list[0], { sequence: true });
}

async function moveSequenceMusic(direction) {
    const list = getActiveMusicList();
    if (!list.length) return;
    const currentIndex = list.findIndex(item => getMusicKey(item) === activeMusicKey);
    const baseIndex = currentIndex >= 0 ? currentIndex : (direction > 0 ? -1 : 0);
    const nextIndex = (baseIndex + direction + list.length) % list.length;
    const nextItem = list[nextIndex];
    repeatMusicKey = "";
    sequenceMusicActive = true;
    updateSequenceMusicButton();
    await toggleMusic(nextItem, { sequence: true });
}

function getActiveMusicList() {
    return activeMusicView === "mybox" ? savedMusicItems : musicChart;
}

function getActiveMusicContainer() {
    return document.getElementById(activeMusicView === "mybox" ? "musicMyBoxContainer" : "musicChartContainer");
}

function ensureYoutubeApi() {
    return new Promise((resolve, reject) => {
        if (youtubePlayer) {
            resolve(youtubePlayer);
            return;
        }

        window.onYouTubeIframeAPIReady = () => {
            youtubeApiReady = true;
            youtubePlayer = new YT.Player('youtubeAudioHost', {
                width: '200',
                height: '200',
                playerVars: {
                    autoplay: 1,
                    controls: 0,
                    disablekb: 1,
                    playsinline: 1
                },
                events: {
                    onReady: () => resolve(youtubePlayer),
                    onStateChange: syncMusicPlayerState,
                    onError: handleMusicPlayerError
                }
            });
        };

        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            tag.onerror = () => reject(new Error("YouTube API 로드 실패"));
            document.head.appendChild(tag);
        } else if (youtubeApiReady && window.YT) {
            window.onYouTubeIframeAPIReady();
        }
    });
}

async function toggleMusic(item, options = {}) {
    try {
        const itemKey = getMusicKey(item);
        if (activeMusicKey === itemKey && youtubePlayer) {
            const state = youtubePlayer.getPlayerState();
            if (state === YT.PlayerState.PLAYING) {
                youtubePlayer.pauseVideo();
                updateMusicTimer();
                activeMusicState = "paused";
                stopMusicTimer();
            } else {
                youtubePlayer.playVideo();
                activeMusicState = "playing";
                startMusicTimer();
            }
            renderMusicChart();
            return;
        }

        if (!options.sequence) {
            sequenceMusicActive = false;
            updateSequenceMusicButton();
        }

        const requestId = musicPlayRequestId + 1;
        musicPlayRequestId = requestId;
        stopMusicTimer();
        repeatMusicKey = "";

        if (youtubePlayer && typeof youtubePlayer.stopVideo === "function") {
            youtubePlayer.stopVideo();
        }

        activeMusicRank = item.rank;
        activeMusicKey = itemKey;
        activeMusicState = "loading";
        activeMusicTimeText = "00:00 / 00:00";
        activeMusicDisplaySeconds = 0;
        activeMusicCandidates = [];
        activeMusicCandidateIndex = 0;
        activeMusicSourceText = "";
        updateSequenceMusicButton();
        renderMusicChart();

        const player = await ensureYoutubeApi();
        const params = new URLSearchParams({
            title: item.title,
            artist: item.artist,
            album: item.album
        });
        const res = await fetch(`/api/music/youtube-match?${params.toString()}`);
        if (!res.ok) {
            throw new Error(`YouTube 검색 실패 (${res.status})`);
        }
        const match = await res.json();
        if (!match.videoId) {
            throw new Error("재생 가능한 YouTube 항목을 찾지 못했습니다.");
        }

        if (requestId !== musicPlayRequestId || activeMusicKey !== itemKey) {
            return;
        }

        activeMusicCandidates = [match, ...(Array.isArray(match.alternatives) ? match.alternatives : [])]
            .filter(candidate => candidate && candidate.videoId);
        activeMusicCandidateIndex = 0;
        loadActiveMusicCandidate(player);
        renderMusicChart();
    } catch (e) {
        if (activeMusicKey !== getMusicKey(item)) return;
        console.error("Music playback failed:", e);
        sequenceMusicActive = false;
        updateSequenceMusicButton();
        activeMusicState = "idle";
        activeMusicKey = "";
        activeMusicTimeText = "";
        activeMusicDisplaySeconds = 0;
        stopMusicTimer();
        renderMusicChart();
        alert("재생 항목을 찾지 못했습니다.");
    }
}

function loadActiveMusicCandidate(player = youtubePlayer) {
    if (!player || !activeMusicCandidates.length) return;
    const candidate = activeMusicCandidates[activeMusicCandidateIndex];
    if (!candidate || !candidate.videoId) return;
    const fallbackLabel = activeMusicCandidateIndex > 0 ? `대체재생 ${activeMusicCandidateIndex + 1}순위` : "1순위";
    activeMusicSourceText = `${fallbackLabel} - ${candidate.channel || "YouTube"} / ${candidate.title || candidate.videoId}`;
    activeMusicState = "loading";
    activeMusicTimeText = "00:00 / 00:00";
    activeMusicDisplaySeconds = 0;
    stopMusicTimer();
    player.loadVideoById(candidate.videoId);
}

function handleMusicPlayerError(event) {
    if (!activeMusicKey || !youtubePlayer) return;
    if (activeMusicCandidateIndex + 1 < activeMusicCandidates.length) {
        activeMusicCandidateIndex += 1;
        loadActiveMusicCandidate(youtubePlayer);
        renderMusicChart();
        return;
    }

    console.warn("YouTube playback failed for all candidates:", event && event.data);
    sequenceMusicActive = false;
    updateSequenceMusicButton();
    activeMusicState = "idle";
    activeMusicKey = "";
    activeMusicTimeText = "";
    activeMusicDisplaySeconds = 0;
    activeMusicCandidates = [];
    activeMusicCandidateIndex = 0;
    activeMusicSourceText = "";
    stopMusicTimer();
    renderMusicChart();
}

function restartMusic(item) {
    if (activeMusicKey !== getMusicKey(item) || !youtubePlayer) return;
    youtubePlayer.seekTo(0, true);
    if (typeof youtubePlayer.playVideo === "function") {
        youtubePlayer.playVideo();
    }
    activeMusicState = "playing";
    startMusicTimer();
    updateMusicTimer();
    renderMusicChart();
}

function syncMusicPlayerState(event) {
    if (!window.YT || !activeMusicKey) return;
    if (event.data === YT.PlayerState.PLAYING) {
        activeMusicState = "playing";
        startMusicTimer();
    } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
        if (event.data === YT.PlayerState.ENDED && repeatMusicKey && repeatMusicKey === activeMusicKey) {
            youtubePlayer.seekTo(0, true);
            youtubePlayer.playVideo();
            activeMusicState = "playing";
            startMusicTimer();
            renderMusicChart();
            return;
        }
        if (event.data === YT.PlayerState.ENDED && sequenceMusicActive) {
            playNextSequenceMusic();
            return;
        }
        activeMusicState = "paused";
        updateMusicTimer();
        stopMusicTimer();
        if (event.data === YT.PlayerState.ENDED) {
            activeMusicDisplaySeconds = 0;
        }
    }
    renderMusicChart();
}

function playNextSequenceMusic() {
    const list = getActiveMusicList();
    const currentIndex = list.findIndex(item => getMusicKey(item) === activeMusicKey);
    const nextItem = currentIndex >= 0 ? list[currentIndex + 1] : null;
    if (!nextItem) {
        sequenceMusicActive = false;
        updateSequenceMusicButton();
        stopMusicTimer();
        activeMusicState = "paused";
        renderMusicChart();
        return;
    }
    toggleMusic(nextItem, { sequence: true });
}

function startMusicTimer() {
    stopMusicTimer();
    const playerCurrent = youtubePlayer && youtubePlayer.getCurrentTime ? Number(youtubePlayer.getCurrentTime()) || 0 : 0;
    musicTimerBaseSeconds = Math.max(activeMusicDisplaySeconds, playerCurrent);
    musicTimerStartedAt = Date.now();
    updateMusicTimer();
    musicTimerId = window.setInterval(updateMusicTimer, 500);
}

function stopMusicTimer() {
    if (musicTimerId !== null) {
        window.clearInterval(musicTimerId);
        musicTimerId = null;
    }
    musicTimerStartedAt = 0;
}

function updateMusicTimer() {
    if (!youtubePlayer || !activeMusicKey) return;
    const playerCurrent = youtubePlayer.getCurrentTime ? Number(youtubePlayer.getCurrentTime()) || 0 : 0;
    const duration = youtubePlayer.getDuration ? Number(youtubePlayer.getDuration()) || 0 : 0;
    let current = playerCurrent;

    if (activeMusicState === "playing" && musicTimerStartedAt) {
        const elapsed = (Date.now() - musicTimerStartedAt) / 1000;
        current = Math.max(playerCurrent, musicTimerBaseSeconds + elapsed);
        if (duration > 0) {
            current = Math.min(current, duration);
        }
    }

    activeMusicDisplaySeconds = current;
    activeMusicTimeText = `${formatMusicTime(current)} / ${formatMusicTime(duration)}`;

    const row = findActiveMusicRow();
    const timeEl = row ? row.querySelector('[data-role="time"]') : null;
    if (timeEl) {
        timeEl.textContent = activeMusicTimeText;
    }
}

function findActiveMusicRow() {
    return Array.from(document.querySelectorAll(".music-row"))
        .find(row => row.dataset.musicKey === activeMusicKey) || null;
}

function formatMusicTime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

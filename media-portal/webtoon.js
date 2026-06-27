let currentWebtoonMode = "favorite";
let currentWebtoonPlat = "all";
let webtoonLoading = false;
let webtoonItems = [];
let webtoonDetailVisible = false;
let activeWebtoonDetail = null;
let currentWebtoonSearchType = "title";
let currentWebtoonSort = "bookmark";
let currentWebtoonView = "list";
const WEBTOON_FAVORITES_KEY = "bonaWebtoonFavorites";
const WEBTOON_SORT_SEQUENCE = [
    { value: "bookmark", label: "북마크순" },
    { value: "views", label: "조회순" },
    { value: "latest", label: "최신순" },
];
const WEBTOON_PLAT_OPTIONS = {
    ing: [
        { value: "all", label: "전체" },
        { value: "1", label: "네이버" },
        { value: "2", label: "다음" },
        { value: "3", label: "카카오" },
    ],
    end: [
        { value: "all", label: "전체" },
        { value: "1", label: "네이버" },
        { value: "2", label: "다음" },
        { value: "3", label: "카카오" },
    ],
    novel: [
        { value: "all", label: "전체" },
        { value: "novelpia", label: "노벨피아" },
        { value: "series", label: "네이버" },
        { value: "kakaopage", label: "카카오" },
    ],
};

function setupWebtoonTab() {
    buildWebtoonPanel();

    document.querySelectorAll(".webtoon-mode-btn").forEach((button) => {
        button.addEventListener("click", () => {
            currentWebtoonMode = button.dataset.webtoonMode || "favorite";
            currentWebtoonPlat = "all";
            webtoonDetailVisible = false;
            currentWebtoonView = currentWebtoonMode === "favorite" ? "favorite" : "list";
            renderWebtoonSecondaryControls();
            updateWebtoonButtons();
            if (currentWebtoonMode === "favorite") renderWebtoonGrid(getWebtoonFavorites());
            else loadWebtoons();
        });
    });

    document.querySelector(".webtoon-plat-tabs")?.addEventListener("click", (event) => {
        const button = event.target.closest(".webtoon-plat-btn");
        if (!button) return;
        currentWebtoonPlat = button.dataset.webtoonPlat || "all";
        webtoonDetailVisible = false;
        updateWebtoonButtons();
        loadWebtoons();
    });

    document.getElementById("webtoonSearchForm")?.addEventListener("submit", (event) => {
        event.preventDefault();
        const keyword = document.getElementById("webtoonSearchInput")?.value.trim() || "";
        searchWebtoons(keyword);
    });

    document.querySelector(".webtoon-search-type-btn")?.addEventListener("click", () => {
        currentWebtoonSearchType = currentWebtoonSearchType === "title" ? "author" : "title";
        updateWebtoonSearchTypeButton();
        const keyword = document.getElementById("webtoonSearchInput")?.value.trim() || "";
        if (keyword) searchWebtoons(keyword);
    });

    document.querySelector(".webtoon-sort-btn")?.addEventListener("click", () => {
        const index = WEBTOON_SORT_SEQUENCE.findIndex((item) => item.value === currentWebtoonSort);
        currentWebtoonSort = WEBTOON_SORT_SEQUENCE[(index + 1) % WEBTOON_SORT_SEQUENCE.length].value;
        updateWebtoonSortButton();
        webtoonDetailVisible = false;
        loadWebtoons();
    });
}

function buildWebtoonPanel() {
    const panel = document.getElementById("webtoon-panel");
    if (!panel) return;
    panel.innerHTML = `
        <div class="webtoon-toolbar">
            <form class="webtoon-search-form" id="webtoonSearchForm" role="search">
                <input class="webtoon-search-input" id="webtoonSearchInput" type="search" placeholder="웹툰 검색" autocomplete="off">
                <button class="filter-btn webtoon-search-type-btn active" type="button" aria-pressed="false">검색:제목</button>
            </form>
        </div>
        <div class="webtoon-mode-row">
            <div class="filters webtoon-mode-tabs" role="tablist" aria-label="웹툰 구분">
                <button class="filter-btn webtoon-mode-btn active" type="button" data-webtoon-mode="favorite" role="tab" aria-selected="true">즐겨찾기</button>
                <button class="filter-btn webtoon-mode-btn" type="button" data-webtoon-mode="ing" role="tab" aria-selected="false">웹툰</button>
                <button class="filter-btn webtoon-mode-btn" type="button" data-webtoon-mode="end" role="tab" aria-selected="false">완결웹툰</button>
                <button class="filter-btn webtoon-mode-btn" type="button" data-webtoon-mode="novel" role="tab" aria-selected="false">소설</button>
            </div>
        </div>
        <div class="webtoon-secondary-row">
            <div class="filters webtoon-plat-tabs" role="tablist" aria-label="웹툰 플랫폼">
                ${buildWebtoonPlatButtons()}
            </div>
            <button class="filter-btn webtoon-sort-btn active" type="button">북마크순</button>
        </div>
        <div id="webtoonGridContainer" class="webtoon-grid" aria-live="polite">
            <div class="empty-panel webtoon-empty">즐겨찾기 목록을 불러옵니다.</div>
        </div>
    `;
    renderWebtoonSecondaryControls();
}

function buildWebtoonPlatButtons() {
    const options = WEBTOON_PLAT_OPTIONS[currentWebtoonMode] || WEBTOON_PLAT_OPTIONS.ing;
    return options.map((option) => {
        const active = option.value === currentWebtoonPlat;
        return `<button class="filter-btn webtoon-plat-btn${active ? " active" : ""}" type="button" data-webtoon-plat="${option.value}" role="tab" aria-selected="${String(active)}">${option.label}</button>`;
    }).join("");
}

function renderWebtoonPlatTabs() {
    const tabs = document.querySelector(".webtoon-plat-tabs");
    if (!tabs) return;
    tabs.innerHTML = buildWebtoonPlatButtons();
}

function renderWebtoonSecondaryControls() {
    renderWebtoonPlatTabs();
    const secondary = document.querySelector(".webtoon-secondary-row");
    if (!secondary) return;
    secondary.hidden = currentWebtoonMode === "favorite";
}

function activateWebtoonTab() {
    if (currentWebtoonMode === "favorite") {
        currentWebtoonView = "favorite";
        renderWebtoonGrid(getWebtoonFavorites());
        return;
    }
    if (!webtoonLoading) loadWebtoons();
}

function updateWebtoonButtons(activeGroup = "list") {
    document.querySelectorAll(".webtoon-mode-btn").forEach((button) => {
        const active = activeGroup !== "search" && button.dataset.webtoonMode === currentWebtoonMode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".webtoon-plat-btn").forEach((button) => {
        const active = activeGroup === "list" && button.dataset.webtoonPlat === currentWebtoonPlat;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
    });
}

async function loadWebtoons() {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    webtoonLoading = true;
    currentWebtoonView = "list";
    container.className = "webtoon-grid";
    container.innerHTML = `<div class="empty-panel webtoon-empty">웹툰 목록을 불러오는 중입니다.</div>`;
    try {
        const params = new URLSearchParams({ mode: currentWebtoonMode, plat: currentWebtoonPlat, sort: currentWebtoonSort });
        const url = typeof appendBaseUrlOverride === "function"
            ? appendBaseUrlOverride(`/api/webtoons?${params.toString()}`, "webtoon")
            : `/api/webtoons?${params.toString()}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        webtoonItems = Array.isArray(payload.items) ? payload.items : [];
        renderWebtoonGrid(webtoonItems);
    } catch (error) {
        console.error("Failed to load webtoons:", error);
        container.innerHTML = `<div class="empty-panel webtoon-empty">웹툰 목록을 불러오지 못했습니다.</div>`;
    } finally {
        webtoonLoading = false;
    }
}

function updateWebtoonSearchTypeButton() {
    const button = document.querySelector(".webtoon-search-type-btn");
    if (!button) return;
    const author = currentWebtoonSearchType === "author";
    button.textContent = author ? "검색:작가" : "검색:제목";
    button.classList.toggle("active", author);
    button.setAttribute("aria-pressed", String(author));
}

function updateWebtoonSortButton() {
    const button = document.querySelector(".webtoon-sort-btn");
    if (!button) return;
    const option = WEBTOON_SORT_SEQUENCE.find((item) => item.value === currentWebtoonSort) || WEBTOON_SORT_SEQUENCE[0];
    button.textContent = option.label;
}

async function searchWebtoons(keyword) {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    if (!keyword) {
        loadWebtoons();
        return;
    }
    webtoonDetailVisible = false;
    currentWebtoonView = "search";
    updateWebtoonButtons("search");
    container.className = "webtoon-search-results";
    container.innerHTML = `<div class="empty-panel webtoon-empty">검색 중입니다.</div>`;
    try {
        const url = typeof appendBaseUrlOverride === "function"
            ? appendBaseUrlOverride(`/api/webtoons?q=${encodeURIComponent(keyword)}&kind=webtoon&search=${encodeURIComponent(currentWebtoonSearchType)}`, "webtoon")
            : `/api/webtoons?q=${encodeURIComponent(keyword)}&kind=webtoon&search=${encodeURIComponent(currentWebtoonSearchType)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        renderWebtoonSearchResults(Array.isArray(payload.items) ? payload.items : []);
    } catch (error) {
        console.error("Failed to search webtoons:", error);
        container.innerHTML = `<div class="empty-panel webtoon-empty">검색 결과를 불러오지 못했습니다.</div>`;
    }
}

function renderWebtoonGrid(items) {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    container.className = "webtoon-grid";
    if (!items.length) {
        container.innerHTML = `<div class="empty-panel webtoon-empty">표시할 웹툰이 없습니다.</div>`;
        return;
    }
    container.innerHTML = "";
    items.forEach((item) => container.appendChild(createWebtoonCard(item)));
}

function renderWebtoonSearchResults(items) {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    if (!items.length) {
        container.className = "webtoon-grid";
        container.innerHTML = `<div class="empty-panel webtoon-empty">검색 결과가 없습니다.</div>`;
        return;
    }
    webtoonItems = items;
    renderWebtoonGrid(items);
}

function createWebtoonCard(item) {
    const card = document.createElement("div");
    card.className = "webtoon-card";
    card.addEventListener("click", () => openWebtoonDetail(item.sourceUrl));
    const fav = isWebtoonFavorite(item.sourceUrl);
    card.innerHTML = `
        <div class="webtoon-poster-wrap">
            <img class="webtoon-poster" src="${escapeWebtoonAttr(item.poster || "")}" alt="" loading="lazy">
            ${item.isCompleted ? `<span class="webtoon-card-badge webtoon-complete-badge">완결</span>` : ""}
            ${item.contentType ? `<span class="webtoon-card-badge webtoon-type-badge">${escapeWebtoonHtml(item.contentType)}</span>` : ""}
            <span class="movie-favorite-btn ${fav ? "active" : ""}" role="button" tabindex="0" data-action="webtoon-favorite">&#9733;</span>
            ${item.platformLogo ? `<img class="webtoon-platform-logo" src="${escapeWebtoonAttr(item.platformLogo)}" alt="" loading="lazy">` : ""}
        </div>
        <div class="webtoon-title" title="${escapeWebtoonAttr(item.title || "")}">
            <span class="webtoon-title-main">${escapeWebtoonHtml(item.title || "")}</span>
            ${item.episodeCountText ? `<span class="webtoon-episode-count">${escapeWebtoonHtml(item.episodeCountText)}</span>` : ""}
        </div>
    `;
    card.querySelector('[data-action="webtoon-favorite"]').addEventListener("click", (event) => {
        event.stopPropagation();
        toggleWebtoonFavorite(item);
    });
    return card;
}

async function openWebtoonDetail(sourceUrl) {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    webtoonDetailVisible = true;
    container.className = "";
    container.innerHTML = `<div class="empty-panel webtoon-empty">상세 정보를 불러오는 중입니다.</div>`;
    try {
        const url = typeof appendBaseUrlOverride === "function"
            ? appendBaseUrlOverride(`/api/webtoon-detail?url=${encodeURIComponent(sourceUrl)}`, "webtoon")
            : `/api/webtoon-detail?url=${encodeURIComponent(sourceUrl)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const detail = await response.json();
        activeWebtoonDetail = detail;
        renderWebtoonDetail(detail);
    } catch (error) {
        container.innerHTML = `<div class="movie-detail"><button class="btn movie-back-btn" type="button" data-action="webtoon-back">목록으로</button><div class="empty-panel webtoon-empty">상세 정보를 불러오지 못했습니다.</div></div>`;
        bindWebtoonBackButton();
    }
}

function renderWebtoonDetail(detail) {
    const container = document.getElementById("webtoonGridContainer");
    if (!container) return;
    const fav = isWebtoonFavorite(detail.sourceUrl);
    const episodes = Array.isArray(detail.episodes) ? detail.episodes : [];
    container.innerHTML = `
        <article class="movie-detail">
            <div class="movie-detail-toolbar">
                <button class="btn movie-back-btn" type="button" data-action="webtoon-back">목록으로</button>
                <button class="btn movie-detail-favorite-btn ${fav ? "active" : ""}" type="button" data-action="webtoon-detail-favorite"><span>&#9733;</span><span>${fav ? "즐겨찾기 해제" : "즐겨찾기"}</span></button>
            </div>
            <section class="movie-detail-hero">
                <div class="movie-detail-poster"><img src="${escapeWebtoonAttr(detail.poster || "")}" alt="" loading="lazy"></div>
                <div class="movie-detail-copy">
                    <h2 class="movie-detail-title">${escapeWebtoonHtml(detail.title || "웹툰 상세")}</h2>
                    ${detail.synopsis ? `<p>${escapeWebtoonHtml(detail.synopsis)}</p>` : ""}
                </div>
            </section>
            <section class="movie-detail-section">
                <h3>전체회차</h3>
                <div class="movie-episode-list">
                    ${episodes.length ? episodes.map((ep) => `<a class="movie-episode-btn" href="${escapeWebtoonAttr(ep.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeWebtoonHtml(ep.title || "회차")}</a>`).join("") : `<div class="empty-panel webtoon-empty">회차 정보가 없습니다.</div>`}
                </div>
            </section>
        </article>
    `;
    bindWebtoonBackButton();
    container.querySelector('[data-action="webtoon-detail-favorite"]').addEventListener("click", () => {
        toggleWebtoonFavorite(detail);
        renderWebtoonDetail({ ...detail });
    });
}

function bindWebtoonBackButton() {
    document.querySelectorAll('[data-action="webtoon-back"]').forEach((button) => {
        button.addEventListener("click", () => renderWebtoonGrid(webtoonItems));
    });
}

function getWebtoonFavorites() {
    try {
        const data = JSON.parse(localStorage.getItem(WEBTOON_FAVORITES_KEY) || "[]");
        return Array.isArray(data) ? data.map((item, index) => ({ ...item, rank: index + 1 })) : [];
    } catch (_) {
        return [];
    }
}

function saveWebtoonFavorites(items) {
    localStorage.setItem(WEBTOON_FAVORITES_KEY, JSON.stringify(items));
}

function webtoonKey(url) {
    try { return new URL(url).pathname; } catch (_) { return url || ""; }
}

function isWebtoonFavorite(sourceUrl) {
    const key = webtoonKey(sourceUrl);
    return getWebtoonFavorites().some((item) => webtoonKey(item.sourceUrl) === key);
}

function toggleWebtoonFavorite(item) {
    if (!item || !item.sourceUrl) return;
    const key = webtoonKey(item.sourceUrl);
    const favorites = getWebtoonFavorites();
    const exists = favorites.some((saved) => webtoonKey(saved.sourceUrl) === key);
    const normalized = { title: item.title, poster: item.poster, platformLogo: item.platformLogo, contentType: item.contentType, isCompleted: item.isCompleted, episodeCountText: item.episodeCountText, sourceUrl: key, savedAt: new Date().toISOString() };
    saveWebtoonFavorites(exists ? favorites.filter((saved) => webtoonKey(saved.sourceUrl) !== key) : [normalized, ...favorites]);
    if (webtoonDetailVisible && activeWebtoonDetail) renderWebtoonDetail({ ...activeWebtoonDetail });
    else if (currentWebtoonView === "favorite") renderWebtoonGrid(getWebtoonFavorites());
    else renderWebtoonGrid(webtoonItems);
}

function escapeWebtoonHtml(value) {
    return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function escapeWebtoonAttr(value) {
    return escapeWebtoonHtml(value);
}

const movieCategories = {
    favorite: "즐겨찾기",
    all: "전체",
    kor_movie: "한국영화",
    drama: "드라마",
    ent: "예능",
    movie: "영화",
    world: "해외드라마",
    ott_ent: "해외예능",
    animation: "애니"
};

let currentMovieCategory = "all";
let movieLoaded = false;
let movieLoading = false;
let movieDetailVisible = false;
let movieItems = [];
let movieLastCategory = "";
let movieSearchQuery = "";
let activeMovieDetail = null;
const MOVIE_FAVORITES_KEY = "bonaMovieFavorites";

function getMovieFetchMode() {
    try {
        return localStorage.getItem("bonaMovieFetchMode") === "bridge" ? "bridge" : "direct";
    } catch (_) {
        return "direct";
    }
}

function withMovieFetchMode(url) {
    const separator = url.includes("?") ? "&" : "?";
    const withMode = `${url}${separator}mode=${encodeURIComponent(getMovieFetchMode())}`;
    return typeof appendBaseUrlOverride === "function" ? appendBaseUrlOverride(withMode, "movie") : withMode;
}

function setupMovieTab() {
    setupMovieSearch();
    document.querySelectorAll(".movie-category-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const nextCategory = button.dataset.movieCategory || "all";
            if (nextCategory === currentMovieCategory && movieLoaded && nextCategory !== "favorite") return;

            currentMovieCategory = nextCategory;
            movieSearchQuery = "";
            const searchInput = document.getElementById("movieSearchInput");
            if (searchInput) searchInput.value = "";
            updateMovieCategoryButtons();
            if (currentMovieCategory === "favorite") {
                renderMovieGrid(getMovieFavorites());
            } else if (currentMovieCategory === "search") {
                renderMovieGrid(movieItems);
            } else {
                loadMovies();
            }
        });
    });
}


function setupMovieSearch() {
    const input = document.getElementById("movieSearchInput");
    if (!input) return;

    const submitSearch = () => {
        const keyword = input.value.trim();
        if (!keyword) {
            movieSearchQuery = "";
            currentMovieCategory = "all";
            updateMovieCategoryButtons();
            loadMovies();
            return;
        }
        loadMovieSearch(keyword);
    };

    input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        submitSearch();
    });
    input.addEventListener("search", submitSearch);
}

async function loadMovieSearch(keyword) {
    const container = document.getElementById("movieGridContainer");
    if (!container) return;

    movieSearchQuery = keyword.trim();
    currentMovieCategory = "search";
    movieDetailVisible = false;
    movieLoading = true;
    updateMovieCategoryButtons();
    container.innerHTML = `<div class="empty-panel movie-empty">검색 결과를 불러오는 중입니다.</div>`;

    try {
        const response = await fetch(withMovieFetchMode(`/api/movie-search?q=${encodeURIComponent(movieSearchQuery)}`));
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        const items = Array.isArray(payload.items) ? payload.items : [];
        movieItems = items;
        movieLastCategory = "search";
        renderMovieGrid(items);
        movieLoaded = true;
    } catch (error) {
        console.error("Failed to search movie list:", error);
        container.innerHTML = `<div class="empty-panel movie-empty">검색 결과를 불러오지 못했습니다.</div>`;
    } finally {
        movieLoading = false;
    }
}

function activateMovieTab() {
    if (!movieLoaded && !movieLoading) {
        loadMovies();
    }
}

function updateMovieCategoryButtons() {
    document.querySelectorAll(".movie-category-btn").forEach((button) => {
        const isActive = button.dataset.movieCategory === currentMovieCategory;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", String(isActive));
    });
}

async function loadMovies() {
    const container = document.getElementById("movieGridContainer");
    if (!container) return;

    if (currentMovieCategory === "favorite") {
        movieDetailVisible = false;
        renderMovieGrid(getMovieFavorites());
        movieLoaded = true;
        return;
    }

    movieDetailVisible = false;
    movieLoading = true;
    container.innerHTML = `<div class="empty-panel movie-empty">목록을 불러오는 중입니다.</div>`;

    try {
        const response = await fetch(withMovieFetchMode(`/api/movies?category=${encodeURIComponent(currentMovieCategory)}`));
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        const items = Array.isArray(payload.items) ? payload.items.slice(0, 30) : [];
        movieItems = items;
        movieLastCategory = currentMovieCategory;
        renderMovieGrid(items);
        movieLoaded = true;
    } catch (error) {
        console.error("Failed to load movie list:", error);
        container.innerHTML = `<div class="empty-panel movie-empty">영화 목록을 불러오지 못했습니다.</div>`;
    } finally {
        movieLoading = false;
    }
}

function renderMovieGrid(items) {
    const container = document.getElementById("movieGridContainer");
    if (!container) return;

    if (items.length === 0) {
        container.innerHTML = `<div class="empty-panel movie-empty">${currentMovieCategory === "favorite" ? "즐겨찾기한 콘텐츠가 없습니다." : "표시할 콘텐츠가 없습니다."}</div>`;
        return;
    }

    container.innerHTML = "";

    items.forEach((item, index) => {
        const card = document.createElement("a");
        card.className = "movie-card";
        card.href = "#";
        card.setAttribute("aria-label", item.title || "영화 상세 보기");
        card.addEventListener("click", (event) => {
            event.preventDefault();
            if (item.sourceUrl) {
                openMovieDetail(item.sourceUrl);
            }
        });

        const rank = Number(item.rank) || index + 1;
        const rankClass = rank <= 3 ? ` top-${rank}` : "";
        const poster = item.poster || "";
        const category = movieCategories[item.category] || item.categoryLabel || "콘텐츠";
        const favorite = isMovieFavorite(item.sourceUrl);

        card.innerHTML = `
            <div class="movie-poster-wrap">
                <img class="movie-poster" src="${escapeMovieAttr(poster)}" alt="" loading="lazy">
                <span class="movie-rank${rankClass}">${rank}</span>
                <span class="movie-favorite-btn ${favorite ? 'active' : ''}" role="button" tabindex="0" aria-label="${favorite ? '즐겨찾기 해제' : '즐겨찾기'}" title="${favorite ? '즐겨찾기 해제' : '즐겨찾기'}" data-action="movie-favorite">★</span>
            </div>
            <div class="movie-title" title="${escapeMovieAttr(item.title || "")}">${escapeMovieHtml(item.title || "")}</div>
            <div class="movie-meta">${escapeMovieHtml(category)}</div>
        `;

        const favoriteButton = card.querySelector('[data-action="movie-favorite"]');
        favoriteButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleMovieFavorite(item);
        });
        favoriteButton.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            toggleMovieFavorite(item);
        });
        container.appendChild(card);
    });
}

async function openMovieDetail(sourceUrl) {
    const container = document.getElementById("movieGridContainer");
    if (!container) return;

    movieDetailVisible = true;
    container.innerHTML = `<div class="empty-panel movie-empty">상세 정보를 불러오는 중입니다.</div>`;

    try {
        const response = await fetch(withMovieFetchMode(`/api/movie-detail?url=${encodeURIComponent(sourceUrl)}`));
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const detail = await response.json();
        activeMovieDetail = detail;
        renderMovieDetail(detail);
        container.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
        console.error("Failed to load movie detail:", error);
        container.innerHTML = `
            <div class="movie-detail">
                <button class="btn movie-back-btn" type="button" data-action="movie-back">목록으로</button>
                <div class="empty-panel movie-empty">상세 정보를 불러오지 못했습니다.</div>
            </div>
        `;
        bindMovieBackButton();
    }
}

function renderMovieDetail(detail) {
    const container = document.getElementById("movieGridContainer");
    if (!container) return;

    const detailFavorite = isMovieFavorite(detail.sourceUrl);
    const infoHtml = Array.isArray(detail.info) && detail.info.length
        ? detail.info.map((item) => `<span>${escapeMovieHtml(item)}</span>`).join("")
        : "";
    const tagsHtml = Array.isArray(detail.tags) && detail.tags.length
        ? detail.tags.map((tag) => `<span>${escapeMovieHtml(tag)}</span>`).join("")
        : "";
    const episodes = Array.isArray(detail.episodes) ? detail.episodes : [];
    const episodesHtml = episodes.length
        ? episodes.map((episode) => `
            <button class="movie-episode-btn" type="button" data-source-url="${escapeMovieAttr(episode.sourceUrl || "")}">
                ${escapeMovieHtml(episode.title || "회차")}
            </button>
        `).join("")
        : `<div class="empty-panel movie-empty">회차 정보가 없습니다.</div>`;

    container.innerHTML = `
        <article class="movie-detail">
            <div class="movie-detail-toolbar">
                <button class="btn movie-back-btn" type="button" data-action="movie-back">목록으로</button>
                <button class="btn movie-detail-favorite-btn ${detailFavorite ? 'active' : ''}" type="button" data-action="movie-detail-favorite" aria-label="${detailFavorite ? '즐겨찾기 해제' : '즐겨찾기'}">
                    <span aria-hidden="true">★</span>
                    <span>${detailFavorite ? '즐겨찾기 해제' : '즐겨찾기'}</span>
                </button>
            </div>
            <section class="movie-player-shell" aria-label="영상 재생">
                <div class="movie-player-frame">
                    <div id="moviePlayerContainer" class="movie-player-container">
                        ${detail.playerUrl ? `
                        <iframe id="moviePlayerIframe"
                            src="${escapeMovieAttr(detail.playerUrl)}"
                            width="100%" height="100%"
                            frameborder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowfullscreen
                            importance="high"
                            loading="eager">
                        </iframe>
                        <div class="movie-player-info">
                            <span class="movie-player-title">${escapeMovieHtml(detail.title || detail.itemTitle || "영상")}</span>
                        </div>
                        ` : `
                        <div class="movie-player-state" id="moviePlayerPlaceholder">
                            <div class="movie-player-title">${escapeMovieHtml(detail.title || detail.itemTitle || "영상")}</div>
                            <div class="movie-player-note">회차를 선택하면 영상이 재생됩니다.</div>
                        </div>
                        `}
                    </div>
                </div>
            </section>
            <section class="movie-detail-hero">
                <div class="movie-detail-poster">
                    <img src="${escapeMovieAttr(detail.poster || "")}" alt="" loading="lazy">
                </div>
                <div class="movie-detail-copy">
                    <div class="movie-detail-kicker">${escapeMovieHtml(detail.registered || "상세 정보")}</div>
                    <h2 class="movie-detail-title">${escapeMovieHtml(detail.itemTitle || detail.title || "상세 정보")}</h2>
                    ${detail.originalTitle ? `<div class="movie-detail-original">원제: ${escapeMovieHtml(detail.originalTitle)}</div>` : ""}
                    ${infoHtml ? `<div class="movie-detail-info">${infoHtml}</div>` : ""}
                    ${tagsHtml ? `<div class="movie-detail-tags">${tagsHtml}</div>` : ""}
                </div>
            </section>
            ${detail.synopsis ? `
                <section class="movie-detail-section">
                    <h3>줄거리</h3>
                    <p>${escapeMovieHtml(detail.synopsis)}</p>
                </section>
            ` : ""}
            <section class="movie-detail-section">
                <h3>전체회차</h3>
                <div class="movie-episode-list">${episodesHtml}</div>
            </section>
        </article>
    `;

    bindMovieBackButton();
    bindMovieDetailFavoriteButton(detail);
    // Mark the current episode button as active
    const currentUrl = detail.sourceUrl || "";
    container.querySelectorAll(".movie-episode-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sourceUrl === currentUrl);
    });
    container.querySelectorAll(".movie-episode-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const nextUrl = button.dataset.sourceUrl;
            if (nextUrl) loadMoviePlayer(nextUrl);
        });
    });
}

async function loadMoviePlayer(sourceUrl) {
    const container = document.getElementById("moviePlayerContainer");
    if (!container) return;

    // Show loading state
    container.innerHTML = `
        <div class="movie-player-state" style="text-align: center; padding: 40px 20px;">
            <div style="width: 40px; height: 40px; border: 4px solid rgba(255,255,255,0.1); border-top-color: var(--accent-primary, #999); border-radius: 50%; animation: movieSpin 0.8s linear infinite; margin: 0 auto 16px;"></div>
            <div class="movie-player-title">스트리밍 주소를 불러오는 중입니다...</div>
        </div>
        <style>
            @keyframes movieSpin { to { transform: rotate(360deg); } }
        </style>
    `;

    try {
        const response = await fetch(withMovieFetchMode(`/api/movie-play?url=${encodeURIComponent(sourceUrl)}`));
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data.playerUrl) {
            container.innerHTML = `
                <iframe id="moviePlayerIframe"
                    src="${escapeMovieAttr(data.playerUrl)}"
                    width="100%" height="100%"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                    importance="high"
                    loading="eager">
                </iframe>
                <div class="movie-player-info">
                    <span class="movie-player-title">${escapeMovieHtml(data.title || "영상")}</span>
                </div>
            `;

            // Mark the clicked episode as active
            document.querySelectorAll(".movie-episode-btn").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.sourceUrl === sourceUrl);
            });
        } else {
            throw new Error("No player URL in response");
        }
    } catch (error) {
        console.error("Failed to load movie player:", error);
        container.innerHTML = `
            <div class="movie-player-state" style="text-align: center; padding: 40px 20px;">
                <div class="movie-player-title">영상을 불러오지 못했습니다</div>
                <div class="movie-player-note">회차를 선택하면 영상이 재생됩니다.</div>
            </div>
        `;
    }
}

function bindMovieBackButton() {
    document.querySelectorAll('[data-action="movie-back"]').forEach((button) => {
        button.addEventListener("click", () => {
            if (currentMovieCategory === "favorite") {
                renderMovieGrid(getMovieFavorites());
            } else if (currentMovieCategory === "search") {
                renderMovieGrid(movieItems);
            } else {
                loadMovies();
            }
        });
    });
}

function bindMovieDetailFavoriteButton(detail) {
    document.querySelectorAll('[data-action="movie-detail-favorite"]').forEach((button) => {
        button.addEventListener("click", () => {
            toggleMovieFavorite(movieDetailToFavoriteItem(detail));
            renderMovieDetail({ ...detail });
        });
    });
}

function getMovieFavorites() {
    try {
        const data = JSON.parse(localStorage.getItem(MOVIE_FAVORITES_KEY) || "[]");
        return Array.isArray(data)
            ? data.map((item, index) => ({ ...item, rank: index + 1 }))
            : [];
    } catch (error) {
        console.error("Failed to load movie favorites:", error);
        return [];
    }
}

function saveMovieFavorites(items) {
    localStorage.setItem(MOVIE_FAVORITES_KEY, JSON.stringify(items.map((item, index) => ({
        ...item,
        rank: index + 1
    }))));
}

function isMovieFavorite(sourceUrl) {
    if (!sourceUrl) return false;
    // Extract path for comparison (favorites store path-only URLs)
    const compareKey = (url) => {
        try { const p = new URL(url); return p.pathname; } catch (_) { return url; }
    };
    const targetPath = compareKey(sourceUrl);
    return getMovieFavorites().some((item) => compareKey(item.sourceUrl) === targetPath);
}

function toggleMovieFavorite(item) {
    if (!item || !item.sourceUrl) return;
    const compareKey = (url) => {
        try { const p = new URL(url); return p.pathname; } catch (_) { return url; }
    };
    const favorites = getMovieFavorites();
    const existing = favorites.some((saved) => compareKey(saved.sourceUrl) === compareKey(item.sourceUrl));
    const nextFavorites = existing
        ? favorites.filter((saved) => compareKey(saved.sourceUrl) !== compareKey(item.sourceUrl))
        : [normalizeMovieFavoriteItem(item), ...favorites];

    saveMovieFavorites(nextFavorites);

    if (movieDetailVisible && activeMovieDetail && (activeMovieDetail.sourceUrl === item.sourceUrl || compareKey(activeMovieDetail.sourceUrl) === compareKey(item.sourceUrl))) {
        renderMovieDetail({ ...activeMovieDetail });
        return;
    }
    if (currentMovieCategory === "favorite") {
        renderMovieGrid(getMovieFavorites());
        return;
    }
    renderMovieGrid(movieItems.length ? movieItems : getMovieFavorites());
}

function normalizeMovieFavoriteItem(item) {
    // Strip domain: store only the path so favorites survive domain changes
    let pathOnly = item.sourceUrl || "";
    try {
        const parsed = new URL(pathOnly);
        if (parsed.hostname && parsed.hostname.includes("tvwiki")) {
            pathOnly = parsed.pathname;
        }
    } catch (_) { /* keep as-is if not a valid URL */ }
    return {
        rank: 1,
        title: item.title || item.itemTitle || "콘텐츠",
        poster: item.poster || "",
        sourceUrl: pathOnly,
        category: item.category || movieLastCategory || "all",
        categoryLabel: item.categoryLabel || movieCategories[item.category] || movieCategories[movieLastCategory] || "콘텐츠",
        savedAt: item.savedAt || new Date().toISOString()
    };
}

function movieDetailToFavoriteItem(detail) {
    return normalizeMovieFavoriteItem({
        title: detail.itemTitle || detail.title,
        poster: detail.poster,
        sourceUrl: detail.sourceUrl,
        category: currentMovieCategory === "favorite" ? "all" : currentMovieCategory,
        categoryLabel: movieCategories[currentMovieCategory] || "콘텐츠"
    });
}

function escapeMovieHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function escapeMovieAttr(value) {
    return escapeMovieHtml(value);
}

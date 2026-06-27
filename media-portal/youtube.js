(function () {
    let initialized = false;

    const FAVORITES_KEY = "localtube:favorites:v2";
    const RECENTS_KEY = "localtube:recents:v2";
    const QUERIES_KEY = "localtube:queries:v2";
    const ACTIVE_KEY = "localtube:active:v2";

    const state = {
        favorites: [],
        recents: [],
        queries: [],
        results: [],
        visibleResults: [],
        activeView: "results",
        activeVideoId: ""
    };

    let els = {};

    window.setupYoutubeTab = function setupYoutubeTab() {
        if (initialized) return;

        els = {
            form: document.querySelector("#youtubeSearchForm"),
            input: document.querySelector("#youtubeSearchInput"),
            player: document.querySelector("#youtubePlayer"),
            results: document.querySelector("#youtubeResults"),
            favorites: document.querySelector("#youtubeFavorites"),
            recents: document.querySelector("#youtubeRecents"),
            statusText: document.querySelector("#youtubeStatus"),
            resultCount: document.querySelector("#youtubeResultCount"),
            favoriteCount: document.querySelector("#youtubeFavoriteCount"),
            recentCount: document.querySelector("#youtubeRecentCount"),
            panelHeading: document.querySelector("#youtube-heading"),
            resultsViewBtn: document.querySelector("#youtubeResultsViewBtn"),
            favoritesViewBtn: document.querySelector("#youtubeFavoritesViewBtn"),
            recentViewBtn: document.querySelector("#youtubeRecentViewBtn"),
            filters: document.querySelector("#youtubeFilters"),
            sortSelect: document.querySelector("#youtubeSortSelect"),
            lengthSelect: document.querySelector("#youtubeLengthSelect"),
            filter4k: document.querySelector("#youtubeFilter4k"),
            filterCaptions: document.querySelector("#youtubeFilterCaptions"),
            filterLive: document.querySelector("#youtubeFilterLive"),
            withinSearchWrap: document.querySelector("#youtubeWithinSearchWrap"),
            withinSearch: document.querySelector("#youtubeWithinSearch"),
            quickRow: document.querySelector("#youtubeQuickRow"),
            template: document.querySelector("#youtubeResultTemplate")
        };

        if (!els.form || !els.template) return;

        state.favorites = loadList(FAVORITES_KEY);
        state.recents = loadList(RECENTS_KEY);
        state.queries = loadList(QUERIES_KEY);
        state.activeVideoId = localStorage.getItem(ACTIVE_KEY) || "";

        els.form.addEventListener("submit", async (event) => {
            event.preventDefault();
            try {
                await searchYoutube(els.input.value);
            } catch (error) {
                els.statusText.textContent = "검색 실패";
                els.results.replaceChildren();
                els.results.append(makeListMessage("검색 서버 응답이 없습니다."));
            }
        });

        [els.sortSelect, els.lengthSelect, els.filter4k, els.filterCaptions, els.filterLive].forEach((control) => {
            control.addEventListener("change", applyFilters);
        });

        els.withinSearch.addEventListener("input", () => {
            if (state.activeView === "favorites") renderFavorites();
            if (state.activeView === "recents") renderRecents();
            els.statusText.textContent = `${filterByText(getCurrentList()).length}개`;
        });

        els.resultsViewBtn.addEventListener("click", () => setView("results"));
        els.favoritesViewBtn.addEventListener("click", () => setView("favorites"));
        els.recentViewBtn.addEventListener("click", () => setView("recents"));

        renderQueries();
        renderFavorites();
        renderRecents();
        applyFilters();
        setView("results");
        initialized = true;
    };

    window.activateYoutubeTab = function activateYoutubeTab() {
        if (!initialized && typeof window.setupYoutubeTab === "function") {
            window.setupYoutubeTab();
        }
    };

    window.deactivateYoutubeTab = function deactivateYoutubeTab() {
        // Keep playback state when leaving the tab, matching LocalTube behavior.
    };

    function loadList(key) {
        try {
            const saved = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(saved) ? saved : [];
        } catch {
            localStorage.removeItem(key);
            return [];
        }
    }

    function saveList(key, list) {
        localStorage.setItem(key, JSON.stringify(list));
    }

    function extractVideoId(value) {
        try {
            const url = new URL(value);
            if (url.hostname.includes("youtu.be")) return url.pathname.slice(1);
            if (url.hostname.includes("youtube.com")) {
                if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2];
                if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2];
                return url.searchParams.get("v") || "";
            }
        } catch {
            return "";
        }
        return "";
    }

    function videoUrl(id) {
        const params = new URLSearchParams({
            autoplay: "1",
            playsinline: "1",
            rel: "0",
            enablejsapi: "1",
            origin: window.location.origin,
            widget_referrer: window.location.href
        });

        return `https://www.youtube.com/embed/${id}?${params.toString()}`;
    }

    function play(video) {
        if (!video || !video.id) return;

        const iframe = document.createElement("iframe");
        iframe.title = video.title || "YouTube video";
        iframe.src = videoUrl(video.id);
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

        state.activeVideoId = video.id;
        localStorage.setItem(ACTIVE_KEY, video.id);
        els.player.replaceChildren(iframe);
        addRecent(video);
        markActiveRows();
    }

    function addRecent(video) {
        state.recents = [video, ...state.recents.filter((item) => item.id !== video.id)].slice(0, 50);
        saveList(RECENTS_KEY, state.recents);
        renderRecents();
    }

    function addQuery(query) {
        if (!query) return;
        state.queries = [query, ...state.queries.filter((item) => item !== query)].slice(0, 8);
        saveList(QUERIES_KEY, state.queries);
        renderQueries();
    }

    function renderQueries() {
        els.quickRow.replaceChildren();
        state.queries.forEach((query) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = query;
            button.addEventListener("click", () => {
                els.input.value = query;
                searchYoutube(query);
            });
            els.quickRow.append(button);
        });
        els.quickRow.classList.toggle("hidden", state.queries.length === 0);
    }

    function getCurrentList() {
        if (state.activeView === "favorites") return state.favorites;
        if (state.activeView === "recents") return state.recents;
        return state.visibleResults;
    }

    function filterByText(items) {
        const term = els.withinSearch.value.trim().toLowerCase();
        if (!term) return items;
        return items.filter((video) => {
            return [video.title, video.channel, video.views, video.published, ...(video.badges || [])]
                .join(" ")
                .toLowerCase()
                .includes(term);
        });
    }

    function renderList(target, items) {
        target.replaceChildren();
        filterByText(items).forEach((video) => {
            const fragment = els.template.content.cloneNode(true);
            const item = fragment.querySelector(".youtube-video-item");
            const button = fragment.querySelector(".youtube-video-button");
            const favoriteButton = fragment.querySelector(".youtube-favorite-button");
            const img = fragment.querySelector("img");
            const title = fragment.querySelector("strong");
            const meta = fragment.querySelector("small");
            const badges = fragment.querySelector(".youtube-badges");

            item.dataset.videoId = video.id;
            button.dataset.videoId = video.id;
            img.src = video.thumbnail;
            img.alt = "";
            title.textContent = video.title || video.id;
            meta.textContent = formatMeta(video);
            badges.replaceChildren(...badgeNodes(video));
            syncFavoriteButton(favoriteButton, video.id);

            button.addEventListener("click", () => play(video));
            favoriteButton.addEventListener("click", () => {
                toggleFavorite(video);
            });

            target.append(fragment);
        });
        markActiveRows();
    }

    function badgeNodes(video) {
        const labels = Array.isArray(video.badges) ? video.badges : [];
        return labels.map((label) => {
            const node = document.createElement("span");
            node.textContent = label;
            return node;
        });
    }

    function formatMeta(video) {
        return [video.channel, video.duration, video.views, video.published].filter(Boolean).join(" · ") || video.id;
    }

    function isFavorite(id) {
        return state.favorites.some((video) => video.id === id);
    }

    function favoriteChannelSet() {
        return new Set(state.favorites.map((video) => video.channel).filter(Boolean));
    }

    function personalScore(video) {
        const favoriteChannels = favoriteChannelSet();
        let score = 0;
        if (isFavorite(video.id)) score += 1000000000;
        if (favoriteChannels.has(video.channel)) score += 10000000;
        if (state.recents.some((item) => item.id === video.id)) score += 2000000;
        if (video.badges && (video.badges.includes("4K") || video.badges.includes("8K"))) score += 600000;
        if (video.badges && video.badges.includes("자막")) score += 250000;
        if (video.badges && video.badges.includes("LIVE")) score += 150000;
        score += Math.min(Number(video.viewCount || 0), 1000000000) / 1000;
        score -= Number(video.rank || 0) * 10;
        return score;
    }

    function applyFilters() {
        let items = [...state.results];

        if (els.filter4k.checked) {
            items = items.filter((video) => video.badges && (video.badges.includes("4K") || video.badges.includes("8K")));
        }
        if (els.filterCaptions.checked) {
            items = items.filter((video) => video.badges && video.badges.includes("자막"));
        }
        if (els.filterLive.checked) {
            items = items.filter((video) => video.badges && video.badges.includes("LIVE"));
        }
        if (els.lengthSelect.value !== "all") {
            items = items.filter((video) => {
                const seconds = Number(video.lengthSeconds || 0);
                if (els.lengthSelect.value === "short") return seconds > 0 && seconds <= 240;
                if (els.lengthSelect.value === "medium") return seconds > 240 && seconds < 1200;
                if (els.lengthSelect.value === "long") return seconds >= 1200;
                return true;
            });
        }

        if (els.sortSelect.value === "personal") {
            items.sort((a, b) => personalScore(b) - personalScore(a));
        } else if (els.sortSelect.value === "views") {
            items.sort((a, b) => Number(b.viewCount || 0) - Number(a.viewCount || 0));
        } else if (els.sortSelect.value === "newest") {
            items.sort((a, b) => Number(b.publishedAt || 0) - Number(a.publishedAt || 0));
        } else if (els.sortSelect.value === "duration") {
            items.sort((a, b) => Number(b.lengthSeconds || 0) - Number(a.lengthSeconds || 0));
        } else {
            items.sort((a, b) => Number(a.rank || 0) - Number(b.rank || 0));
        }

        state.visibleResults = items;
        els.resultCount.textContent = String(items.length);
        els.statusText.textContent = state.results.length ? `${items.length}/${state.results.length}` : "대기 중";
        renderList(els.results, items);
    }

    function toggleFavorite(video) {
        if (isFavorite(video.id)) {
            state.favorites = state.favorites.filter((item) => item.id !== video.id);
        } else {
            state.favorites = [video, ...state.favorites.filter((item) => item.id !== video.id)].slice(0, 100);
        }

        saveList(FAVORITES_KEY, state.favorites);
        renderFavorites();
        applyFilters();
    }

    function syncFavoriteButton(button, id) {
        const active = isFavorite(id);
        button.classList.toggle("active", active);
        button.textContent = active ? "★" : "☆";
        button.title = active ? "즐겨찾기 해제" : "즐겨찾기";
    }

    function renderFavorites() {
        els.favoriteCount.textContent = String(state.favorites.length);
        renderList(els.favorites, state.favorites);
    }

    function renderRecents() {
        els.recentCount.textContent = String(state.recents.length);
        renderList(els.recents, state.recents);
    }

    function markActiveRows() {
        document.querySelectorAll(".youtube-video-item").forEach((item) => {
            item.classList.toggle("playing", item.dataset.videoId === state.activeVideoId);
        });
    }

    function setView(view) {
        state.activeView = view;
        const showingResults = view === "results";
        const showingFavorites = view === "favorites";
        const showingRecents = view === "recents";

        els.results.classList.toggle("hidden", !showingResults);
        els.favorites.classList.toggle("hidden", !showingFavorites);
        els.recents.classList.toggle("hidden", !showingRecents);
        els.filters.classList.toggle("hidden", !showingResults);
        els.withinSearchWrap.classList.toggle("hidden", showingResults);
        els.resultsViewBtn.classList.toggle("active", showingResults);
        els.favoritesViewBtn.classList.toggle("active", showingFavorites);
        els.recentViewBtn.classList.toggle("active", showingRecents);
        els.panelHeading.textContent = showingResults ? "검색 결과" : showingFavorites ? "즐겨찾기" : "최근 재생";
        els.statusText.textContent = showingResults ? `${state.visibleResults.length}/${state.results.length}` : `${filterByText(getCurrentList()).length}개`;

        if (showingFavorites) renderFavorites();
        if (showingRecents) renderRecents();
    }

    async function searchYoutube(rawQuery) {
        const query = rawQuery.trim();
        if (!query) return;

        const directId = extractVideoId(query);
        if (directId) {
            const directVideo = {
                id: directId,
                title: "YouTube 영상",
                channel: "직접 입력",
                duration: "",
                lengthSeconds: 0,
                views: "",
                viewCount: 0,
                published: "",
                publishedAt: 0,
                badges: [],
                thumbnail: `https://img.youtube.com/vi/${directId}/hqdefault.jpg`,
                rank: 0
            };
            state.results = [directVideo];
            state.visibleResults = [directVideo];
            addQuery(query);
            applyFilters();
            setView("results");
            play(directVideo);
            return;
        }

        setView("results");
        els.statusText.textContent = "검색 중";
        els.results.replaceChildren();

        const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error("search failed");

        const data = await response.json();
        const items = Array.isArray(data.items) ? data.items : [];
        state.results = items.map((item, rank) => ({ ...item, rank }));
        addQuery(query);
        applyFilters();

        if (state.visibleResults[0]) {
            play(state.visibleResults[0]);
        } else {
            els.statusText.textContent = "결과 없음";
            els.player.replaceChildren(makeEmpty("검색 결과가 없습니다."));
        }
    }

    function makeEmpty(text) {
        const node = document.createElement("div");
        node.className = "youtube-empty";
        node.textContent = text;
        return node;
    }

    function makeListMessage(text) {
        const item = document.createElement("li");
        item.className = "youtube-list-message";
        item.textContent = text;
        return item;
    }
})();

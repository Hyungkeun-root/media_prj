let activeHls = null;
let currentTargetChannelId = null;
let syncWatchdogTimer = null;
// epgData is globally declared in app.js and shared here


// Global Error Handler for remote debugging
window.onerror = function(message, source, lineno, colno, error) {
    const errMsg = `${message} at ${source}:${lineno}:${colno}`;
    console.error(errMsg);
    fetch(`/api/log?msg=${encodeURIComponent(errMsg)}`).catch(()=>{});
};

document.addEventListener("DOMContentLoaded", () => {
    // 1. Get channel ID from query parameter (?ch=channelId)
    const params = new URLSearchParams(window.location.search);
    const channelId = params.get("ch");
    
    // Check if channel database from app.js is loaded
    if (typeof channels === "undefined" || !channels) {
        console.error("Channels database is not loaded.");
        window.location.href = "index.html";
        return;
    }

    const currentChannel = channels.find(c => c.id === channelId);
    
    // If invalid channel, redirect to main dashboard
    if (!currentChannel) {
        window.location.href = "index.html";
        return;
    }

    // Update document title
    document.title = `${currentChannel.name} 시청하기 | Free Web TV Player`;

    // 2. Render Player Content
    renderPlayer(currentChannel);

    // 3. Render Sidebar Channel List
    renderSidebarList(currentChannel.id);

    // Fetch EPG data and update metadata once loaded
    fetchEpgData().then(() => {
        const currentParams = new URLSearchParams(window.location.search);
        const currentChId = currentParams.get("ch");
        const activeCh = channels.find(c => c.id === currentChId);
        if (activeCh) {
            renderPlayerMetadata(activeCh);
        }
    });

    // Scroll active item into view on initial load
    setTimeout(() => {
        const activeItem = document.querySelector(".sidebar-item.active");
        if (activeItem) {
            activeItem.scrollIntoView({ block: "nearest" });
        }
    }, 100);

    // Listen for browser back/forward navigation
    window.addEventListener("popstate", (event) => {
        const currentParams = new URLSearchParams(window.location.search);
        const currentChId = currentParams.get("ch");
        const ch = channels.find(c => c.id === currentChId);
        if (ch) {
            document.title = `${ch.name} 시청하기 | Free Web TV Player`;
            renderPlayer(ch);
            updateSidebarActiveState(currentChId);
        }
    });

    // Auto-scroll the player frame back into view on orientation change (mobile rotation)
    let resizeTimeout;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Ultimate iOS Safari viewport scale reset hack
            const viewport = document.querySelector('meta[name="viewport"]');
            if (viewport) {
                viewport.setAttribute('content', 'width=device-width, initial-scale=1.0');
                setTimeout(() => {
                    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
                }, 50);
            }

            const theaterFrame = document.getElementById("theaterFrame");
            if (theaterFrame && window.innerWidth <= 1024) {
                // Force layout reflow to fix dimension recalculation bugs on rotation
                theaterFrame.style.display = 'none';
                theaterFrame.offsetHeight; // Triggers reflow
                theaterFrame.style.display = '';

                // Also force reflow on the video player element if it exists
                const videoPlayer = document.getElementById("videoPlayer");
                if (videoPlayer) {
                    videoPlayer.style.width = '99%';
                    videoPlayer.offsetHeight; // Triggers reflow
                    videoPlayer.style.width = '100%';
                }

                theaterFrame.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        }, 150);
    });

    // Configure Fullscreen button click handler
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener("click", () => {
            toggleFullscreen();
        });
    }

    // Setup Enter key / click to toggle fullscreen on theaterFrame
    const theaterFrame = document.getElementById("theaterFrame");
    if (theaterFrame) {
        theaterFrame.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                toggleFullscreen();
            }
        });
        theaterFrame.addEventListener("dblclick", () => {
            toggleFullscreen();
        });

        // Fullscreen Mode Overlay Controls Behavior
        const backBtnWrapper = document.querySelector(".back-btn-wrapper");
        let controlsTimeout = null;

        function showFullscreenControls() {
            if (!document.body.classList.contains("fullscreen-mode")) return;
            
            if (backBtnWrapper) {
                backBtnWrapper.classList.add("show-controls");
            }
            
            if (controlsTimeout) {
                clearTimeout(controlsTimeout);
            }
            
            controlsTimeout = setTimeout(() => {
                if (document.body.classList.contains("fullscreen-mode") && backBtnWrapper) {
                    backBtnWrapper.classList.remove("show-controls");
                }
            }, 3000);
        }

        // Show overlay controls on mousemove, click, or touchstart
        theaterFrame.addEventListener("mousemove", showFullscreenControls);
        theaterFrame.addEventListener("click", showFullscreenControls);
        theaterFrame.addEventListener("touchstart", showFullscreenControls, { passive: true });
    }

    // Auto-fullscreen on load for TV
    if (isAndroidTV()) {
        setTimeout(() => {
            if (!document.body.classList.contains("fullscreen-mode")) {
                toggleFullscreen();
            }
        }, 1000);
    }

    startEpgTimer();
});

// Render Player Metadata (EPG details) without interrupting video stream
function renderPlayerMetadata(ch) {
    const playerLogo = document.getElementById("playerLogo");
    const playerChannelName = document.getElementById("playerChannelName");
    const playerBadge = document.getElementById("playerBadge");
    const playerDescription = document.getElementById("playerDescription");

    if (!playerLogo) return;

    // Update Metadata
    playerLogo.innerHTML = ch.logoSvg;
    playerChannelName.textContent = ch.name;
    playerBadge.textContent = translateCategory(ch.category);
    
    // Render EPG metadata dynamically if available
    let epgHtml = '';
    const hasEpg = epgData[ch.id] && epgData[ch.id].live && epgData[ch.id].start && epgData[ch.id].end;
    if (hasEpg) {
        const info = epgData[ch.id];
        const progress = calculateProgress(info.start, info.end);
        
        let nextHtml = '';
        if (info.nextTitle) {
            nextHtml = `
                <div class="epg-next" style="margin-top: 10px; font-size: 0.85rem; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 8px;">
                    <span style="background: rgba(255, 255, 255, 0.05); padding: 2px 6px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; color: var(--text-muted);">NEXT</span>
                    <span>${info.nextStart ? `[${info.nextStart}]` : ''} ${info.nextTitle}</span>
                </div>
            `;
        }

        epgHtml = `
            <div class="epg-info" style="margin-top: 12px; gap: 10px;">
                <div class="epg-title" style="font-size: 1.15rem; font-weight: 800;" title="${info.title}">${info.title}</div>
                <div class="epg-time" style="font-size: 0.9rem;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span class="epg-time-text">${info.start} ~ ${info.end} (${progress}%)</span>
                </div>
                <div class="epg-progress-bar" style="height: 6px; margin-top: 6px;">
                    <div class="epg-progress-fill" style="width: ${progress}%; background: linear-gradient(90deg, ${ch.accentStart || 'var(--accent-primary)'}, ${ch.accentEnd || 'var(--accent-secondary)'});"></div>
                </div>
                ${nextHtml}
            </div>
        `;
    } else {
        epgHtml = ch.description;
    }
    
    playerDescription.innerHTML = epgHtml;
}

// Render Main Player Frame & Metadata
function renderPlayer(ch) {
    currentTargetChannelId = ch.id;
    const theaterFrame = document.getElementById("theaterFrame");

    if (!theaterFrame) return;

    // Clean up previous HLS instance if any
    if (activeHls) {
        activeHls.destroy();
        activeHls = null;
    }
    if (syncWatchdogTimer) {
        clearInterval(syncWatchdogTimer);
        syncWatchdogTimer = null;
    }

    // Render metadata
    renderPlayerMetadata(ch);

    // Render Video Screen based on Stream Type
    if (ch.streamType === "embed") {
        if (ch.ytHandle) {
            // Show premium loading spinner
            showLoadingSpinner(theaterFrame, "실시간 스트림을 분석하는 중입니다...");

            // Request the active live video ID from the local Python scraper
            const apiUrl = `/api/live-id?handle=${encodeURIComponent(ch.ytHandle)}`;
            fetch(apiUrl)
                .then(response => {
                    if (currentTargetChannelId !== ch.id) return null;
                    if (!response.ok) {
                        throw new Error(`Scraper API returned HTTP ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    if (!data || currentTargetChannelId !== ch.id) return;
                    if (data && data.videoId) {
                        console.log(`Successfully scraped active YouTube live video ID: ${data.videoId}`);
                        const origin = encodeURIComponent(window.location.origin);
                        theaterFrame.innerHTML = `
                            <iframe 
                                src="https://www.youtube.com/embed/${data.videoId}?autoplay=1&mute=1&origin=${origin}" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                referrerpolicy="no-referrer-when-downgrade"
                                allowfullscreen>
                            </iframe>
                        `;
                    } else {
                        throw new Error("Invalid scraper response format (missing videoId)");
                    }
                })
                .catch(err => {
                    if (currentTargetChannelId !== ch.id) return;
                    console.warn("Failed to retrieve dynamic live video ID. Falling back to generic embed:", err);
                    const origin = encodeURIComponent(window.location.origin);
                    theaterFrame.innerHTML = `
                        <iframe 
                            src="${ch.streamUrl}&origin=${origin}" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                            referrerpolicy="no-referrer-when-downgrade"
                            allowfullscreen>
                        </iframe>
                    `;
                });
        } else {
            // Fallback for embed stream types without handle
            const origin = encodeURIComponent(window.location.origin);
            theaterFrame.innerHTML = `
                <iframe 
                    src="${ch.streamUrl}&origin=${origin}" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    referrerpolicy="no-referrer-when-downgrade"
                    allowfullscreen>
                </iframe>
            `;
        }
    } else if (ch.streamType === "hls") {
        playHlsStream(ch.streamUrl, ch, theaterFrame);
    } else if (ch.streamType === "cors_hls") {
        playHlsStream(`/api/cors-proxy?url=${encodeURIComponent(ch.streamUrl)}`, ch, theaterFrame);
    } else if (ch.streamType === "sbs_api") {
        if (activeHls) {
            try { activeHls.destroy(); } catch(e){}
            activeHls = null;
        }
        showLoadingSpinner(theaterFrame, "SBS 실시간 라이브 스트림 주소를 발급받는 중입니다...");
        fetch(`/api/sbs-stream?ch=${ch.apiId}`)
            .then(res => {
                if (currentTargetChannelId !== ch.id) return null;
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (!data || currentTargetChannelId !== ch.id) return;
                if (data.streamUrl) {
                    playHlsStream(data.streamUrl, ch, theaterFrame);
                } else {
                    throw new Error("No streamUrl in SBS response");
                }
            })
            .catch(err => {
                if (currentTargetChannelId !== ch.id) return;
                console.error("SBS stream resolution failed:", err);
                showPlaybackError(theaterFrame, ch.webUrl);
            });
    } else if (ch.streamType === "mbc_api") {
        if (activeHls) {
            try { activeHls.destroy(); } catch(e){}
            activeHls = null;
        }
        showLoadingSpinner(theaterFrame, "MBC 프록시 실시간 라이브 스트림을 연결하는 중입니다...");
        fetch(`/api/mbc-stream?ch=${ch.apiId}`)
            .then(res => {
                if (currentTargetChannelId !== ch.id) return null;
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (!data || currentTargetChannelId !== ch.id) return;
                if (data.streamUrl) {
                    playHlsStream(data.streamUrl, ch, theaterFrame);
                } else {
                    throw new Error("No streamUrl in MBC response");
                }
            })
            .catch(err => {
                if (currentTargetChannelId !== ch.id) return;
                console.error("MBC stream resolution failed:", err);
                showPlaybackError(theaterFrame, ch.webUrl);
            });
    } else if (ch.streamType === "kbs_api") {
        if (activeHls) {
            try { activeHls.destroy(); } catch(e){}
            activeHls = null;
        }
        showLoadingSpinner(theaterFrame, "KBS 실시간 라이브 스트림 주소를 발급받는 중입니다...");
        fetch(`/api/kbs-stream?ch=${ch.apiId}`)
            .then(res => {
                if (currentTargetChannelId !== ch.id) return null;
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (!data || currentTargetChannelId !== ch.id) return;
                if (data.streamUrl) {
                    playHlsStream(data.streamUrl, ch, theaterFrame);
                } else {
                    throw new Error("No streamUrl in KBS response");
                }
            })
            .catch(err => {
                if (currentTargetChannelId !== ch.id) return;
                console.error("KBS stream resolution failed:", err);
                showPlaybackError(theaterFrame, ch.webUrl);
            });
    } else if (ch.streamType === "youtube_live") {
        if (activeHls) {
            try { activeHls.destroy(); } catch(e){}
            activeHls = null;
        }
        showLoadingSpinner(theaterFrame, "유튜브 실시간 스트림을 분석하는 중입니다...");
        const apiUrl = `/api/live-id?handle=${encodeURIComponent(ch.ytHandle)}`;
        fetch(apiUrl)
            .then(response => {
                if (currentTargetChannelId !== ch.id) return null;
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(data => {
                if (!data || currentTargetChannelId !== ch.id) return;
                if (data && data.videoId) {
                    console.log(`Scraped YouTube live video ID: ${data.videoId}`);
                    const origin = encodeURIComponent(window.location.origin);
                    theaterFrame.innerHTML = `
                        <iframe 
                            src="https://www.youtube.com/embed/${data.videoId}?autoplay=1&mute=1&origin=${origin}" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                            referrerpolicy="no-referrer-when-downgrade"
                            allowfullscreen>
                        </iframe>
                    `;
                } else {
                    throw new Error("Missing videoId in scraper response");
                }
            })
            .catch(err => {
                if (currentTargetChannelId !== ch.id) return;
                console.warn("YouTube live scraping failed. Falling back to default embed URL:", err);
                const origin = encodeURIComponent(window.location.origin);
                theaterFrame.innerHTML = `
                    <iframe 
                        src="${ch.streamUrl}&origin=${origin}" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        referrerpolicy="no-referrer-when-downgrade"
                        allowfullscreen>
                    </iframe>
                `;
            });
    }
}

// Show dynamic loading spinner
function showLoadingSpinner(container, text) {
    container.innerHTML = `
        <div class="fallback-screen loading-screen" style="background: #000; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <div class="spinner" style="width: 50px; height: 50px; border: 5px solid rgba(255,255,255,0.1); border-top-color: var(--accent-primary); border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <div style="margin-top: 20px; font-size: 1.1rem; color: var(--text-secondary); font-weight: 500;">${text}</div>
            <style>
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            </style>
        </div>
    `;
}

function playHlsStream(streamUrl, ch, theaterFrame) {
    theaterFrame.innerHTML = `
        <video id="videoPlayer" style="width: 100%; height: 100%; object-fit: contain; background: #000;" controls autoplay></video>
    `;
    
    const video = document.getElementById("videoPlayer");

    if (video) {
        video.addEventListener('webkitbeginfullscreen', () => {
            onFullscreenChange(true);
        });
        video.addEventListener('webkitendfullscreen', () => {
            onFullscreenChange(false);
        });
    }

    if (Hls.isSupported()) {
        activeHls = new Hls({
            maxMaxBufferLength: 15,
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 60,
            liveSyncDurationCount: 5,
            liveMaxLatencyDurationCount: 12,
            enableSoftwareAES: true
        });
        activeHls.loadSource(streamUrl);
        activeHls.attachMedia(video);
        
        activeHls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().catch(e => {
                console.log("Autoplay blocked, waiting for user interaction.", e);
            });

            // Start sync watchdog to prevent AV desync
            if (syncWatchdogTimer) clearInterval(syncWatchdogTimer);
            syncWatchdogTimer = setInterval(() => {
                if (video && !video.paused && activeHls && activeHls.liveSyncPosition) {
                    const livePos = activeHls.liveSyncPosition;
                    const curTime = video.currentTime;
                    const drift = livePos - curTime;
                    if (drift > 4.5) {
                        console.warn(`Sync watchdog: detected AV desync/drift of ${drift.toFixed(2)}s. Nudging player to live edge...`);
                        video.currentTime = livePos - 3;
                    }
                }
            }, 5000);
        });

        // Handle errors
        let networkRetryCount = 0;
        activeHls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        if (networkRetryCount < 3) {
                            networkRetryCount++;
                            console.warn(`Network error, retry ${networkRetryCount}/3...`, data);
                            activeHls.startLoad();
                        } else {
                            console.error("Fatal network error: reached max retries.", data);
                            if (activeHls) {
                                try { activeHls.destroy(); } catch(e){}
                                activeHls = null;
                            }
                            if (syncWatchdogTimer) {
                                clearInterval(syncWatchdogTimer);
                                syncWatchdogTimer = null;
                            }
                            showPlaybackError(theaterFrame, ch.webUrl);
                        }
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        console.error("Media error, trying to recover...", data);
                        activeHls.recoverMediaError();
                        break;
                    default:
                        console.error("Fatal playback error, cannot recover.", data);
                        if (activeHls) {
                            try { activeHls.destroy(); } catch(e){}
                            activeHls = null;
                        }
                        if (syncWatchdogTimer) {
                            clearInterval(syncWatchdogTimer);
                            syncWatchdogTimer = null;
                        }
                        showPlaybackError(theaterFrame, ch.webUrl);
                        break;
                }
            } else {
                // Non-fatal errors like buffer stalls (which cause audio-video desync)
                if (data.details === 'bufferStalledError') {
                    console.warn("Buffer stalled, seeking to live edge to prevent desync...");
                    const livePosition = activeHls.liveSyncPosition;
                    if (livePosition) {
                        video.currentTime = livePosition - 3;
                    }
                }
            }
        });
    } 
    // Native HLS support (Safari/macOS/iOS)
    else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.addEventListener('loadedmetadata', () => {
            video.play().catch(e => {
                console.log("Autoplay blocked, waiting for user interaction.", e);
            });
        });
    } 
    else {
        showPlaybackError(theaterFrame, ch.webUrl);
    }
}

// Show Playback Error Fallback UI
function showPlaybackError(container, webUrl) {
    const targetUrl = webUrl || "index.html";
    const btnText = webUrl ? "공식 실시간 온에어 페이지 열기" : "홈 대시보드로 돌아가기";
    const descText = webUrl 
        ? "일시적인 방송 송출 네트워크 문제 또는 브라우저의 비호환성으로 인해 실시간 스트림을 내장 플레이어에서 재생할 수 없습니다. 공식 페이지로 이동하여 안전하게 무료 시청해 주세요."
        : "일시적인 방송 송출 네트워크 문제 또는 라이브 채널 연결 실패로 실시간 스트림을 가져올 수 없습니다. 다른 채널을 시청해 주시기 바랍니다.";

    container.innerHTML = `
        <div class="fallback-screen">
            <div class="fallback-icon" style="border-color: rgba(239, 68, 68, 0.3);">
                <svg viewBox="0 0 24 24" fill="none" stroke="hsl(0, 84%, 60%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            </div>
            <div class="fallback-title">스트림 재생 실패</div>
            <p class="fallback-desc">${descText}</p>
            <a href="${targetUrl}" ${webUrl ? 'target="_blank"' : ''} class="btn" style="max-width: 320px; text-decoration: none;">
                ${btnText}
            </a>
        </div>
    `;
}

// Render Sidebar List of Other Channels (Divided into Favorites and Others)
function renderSidebarList(activeId) {
    const favoritesList = document.getElementById("favoritesList");
    const othersList = document.getElementById("othersList");
    if (!favoritesList || !othersList) return;

    favoritesList.innerHTML = "";
    othersList.innerHTML = "";

    // Retrieve bookmarks from global scope helper
    const bookmarks = typeof getBookmarks === "function" ? getBookmarks() : [];

    const favChannels = [];
    const otherChannels = [];

    channels.forEach(ch => {
        if (bookmarks.includes(ch.id)) {
            favChannels.push(ch);
        } else {
            otherChannels.push(ch);
        }
    });

    // 1. Render Bookmarked Channels
    if (favChannels.length === 0) {
        const placeholder = document.createElement("div");
        placeholder.className = "sidebar-placeholder";
        placeholder.style.cssText = "text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 24px 0; border: 1px dashed rgba(255,255,255,0.05); border-radius: var(--border-radius-md); background: rgba(255,255,255,0.01);";
        placeholder.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin: 0 auto 8px; display: block; opacity: 0.5;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            즐겨찾기한 채널이 없습니다.
        `;
        favoritesList.appendChild(placeholder);
    } else {
        favChannels.forEach(ch => {
            const item = createSidebarItem(ch, activeId);
            favoritesList.appendChild(item);
        });
    }

    // 2. Render Other Channels
    otherChannels.forEach(ch => {
        const item = createSidebarItem(ch, activeId);
        othersList.appendChild(item);
    });
}

// Helper to construct a single sidebar channel list item
function createSidebarItem(ch, activeId) {
    const item = document.createElement("a");
    item.href = `player.html?ch=${ch.id}`;
    item.className = `sidebar-item ${ch.id === activeId ? 'active' : ''}`;
    item.setAttribute("data-id", ch.id);
    
    item.innerHTML = `
        <div class="sidebar-logo">
            ${ch.logoSvg}
        </div>
        <div class="sidebar-info">
            <span class="sidebar-name">${ch.name}</span>
            <span class="sidebar-category">${translateCategory(ch.category)}</span>
        </div>
    `;

    item.addEventListener("click", (e) => {
        e.preventDefault();
        switchChannel(ch.id);
    });

    return item;
}

// Update Active Class and Scroll Into View in Sidebar
function updateSidebarActiveState(activeId) {
    const items = document.querySelectorAll(".sidebar-item");
    items.forEach(item => {
        const itemChId = item.getAttribute("data-id");
        if (itemChId === activeId) {
            item.classList.add("active");
            // Focus active item to prevent focus loss in spatial D-Pad navigation
            item.focus();
            item.scrollIntoView({ behavior: isAndroidTV() ? "auto" : "smooth", block: "nearest" });
        } else {
            item.classList.remove("active");
        }
    });
}

// Switch Channel dynamically without page reload (conserving scroll positions)
function switchChannel(channelId) {
    const nextChannel = channels.find(c => c.id === channelId);
    if (!nextChannel) return;

    // Update URL dynamically without reloading the page
    const newUrl = `${window.location.pathname}?ch=${channelId}`;
    window.history.pushState({ channelId }, "", newUrl);

    // Update document title
    document.title = `${nextChannel.name} 시청하기 | Free Web TV Player`;

    // Render new player and info metadata
    renderPlayer(nextChannel);

    // Re-render sidebar to ensure correct favorites allocation
    renderSidebarList(channelId);

    // Update sidebar active status and scroll viewport
    updateSidebarActiveState(channelId);
}

// EPG Helpers & Timers for Player Page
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
    // 1분 간격으로 진행 바 업데이트
    setInterval(() => {
        updatePlayerEpgProgress();
    }, 60000);
    
    // 10분 간격으로 EPG 데이터 백엔드 조회
    setInterval(async () => {
        await fetchEpgData();
        updatePlayerEpgProgress();
    }, 600000);
}

function updatePlayerEpgProgress() {
    const params = new URLSearchParams(window.location.search);
    const channelId = params.get("ch");
    if (!channelId || !epgData[channelId] || !epgData[channelId].live) return;

    const info = epgData[channelId];
    const progress = calculateProgress(info.start, info.end);
    
    const bar = document.querySelector('.epg-progress-fill');
    if (bar) {
        bar.style.width = `${progress}%`;
    }
    const timeText = document.querySelector('.epg-time-text');
    if (timeText) {
        timeText.textContent = `${info.start} ~ ${info.end} (${progress}%)`;
    }

    const nextElem = document.querySelector('.epg-next');
    if (nextElem && info.nextTitle) {
        nextElem.innerHTML = `
            <span style="background: rgba(255, 255, 255, 0.05); padding: 2px 6px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; color: var(--text-muted);">NEXT</span>
            <span>${info.nextStart ? `[${info.nextStart}]` : ''} ${info.nextTitle}</span>
        `;
    }
}

// Check if running on Android TV or Smart TV environment (excludes mobile phones)
function isAndroidTV() {
    if (window.AndroidApp && typeof window.AndroidApp.isAndroidTV === "function") {
        return window.AndroidApp.isAndroidTV();
    }
    const ua = navigator.userAgent.toLowerCase();
    // Exclude mobile and phone devices to prevent false Smart TV detection in portrait/webview
    if (ua.includes("mobi") || ua.includes("mobile") || ua.includes("phone")) {
        return false;
    }
    return ua.includes("android tv") || ua.includes("googletv") || ua.includes("smarttv") || ua.includes("appletv") || ua.includes("large screen") || ua.includes("tizen") || ua.includes("webos");
}

// Toggle CSS Fullscreen Mode on player screen
function toggleFullscreen() {
    const body = document.body;
    const isFullscreen = !body.classList.contains("fullscreen-mode");
    const isApp = !!(window.AndroidApp);
    
    if (isFullscreen) {
        if (isApp || isAndroidTV()) {
            enterCssFullscreen();
        } else {
            const frame = document.getElementById("theaterFrame");
            if (frame) {
                if (frame.requestFullscreen) {
                    frame.requestFullscreen().catch(() => {
                        enterCssFullscreen();
                    });
                } else if (frame.webkitRequestFullscreen) {
                    frame.webkitRequestFullscreen();
                } else {
                    enterCssFullscreen();
                }
            } else {
                enterCssFullscreen();
            }
        }
    } else {
        if (!isApp && !isAndroidTV() && (document.fullscreenElement || document.webkitFullscreenElement)) {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else {
                exitCssFullscreen();
            }
        } else {
            exitCssFullscreen();
        }
    }
}

function enterCssFullscreen() {
    const body = document.body;
    body.classList.add("fullscreen-mode");
    if (window.AndroidApp && typeof window.AndroidApp.setFullscreen === "function") {
        window.AndroidApp.setFullscreen(true);
    }
    updateFullscreenButton(true);
    
    // 전체화면 진입 시 일시적으로 컨트롤바 노출
    const backBtnWrapper = document.querySelector(".back-btn-wrapper");
    if (backBtnWrapper) {
        backBtnWrapper.classList.add("show-controls");
        setTimeout(() => {
            if (body.classList.contains("fullscreen-mode")) {
                backBtnWrapper.classList.remove("show-controls");
            }
        }, 3000);
    }
    
    window.dispatchEvent(new Event("resize"));
}

function exitCssFullscreen() {
    const body = document.body;
    body.classList.remove("fullscreen-mode");
    if (window.AndroidApp && typeof window.AndroidApp.setFullscreen === "function") {
        window.AndroidApp.setFullscreen(false);
    }
    updateFullscreenButton(false);
    
    // 컨트롤바 상태 초기화
    const backBtnWrapper = document.querySelector(".back-btn-wrapper");
    if (backBtnWrapper) {
        backBtnWrapper.classList.remove("show-controls");
    }
    
    window.dispatchEvent(new Event("resize"));
}

function updateFullscreenButton(isFullscreen) {
    const btn = document.getElementById("fullscreenBtn");
    if (btn) {
        if (isFullscreen) {
            btn.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6m10-6h-6v6M4 10h6V4m10 6h-6V4"></path></svg>
                기본화면
            `;
        } else {
            btn.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
                전체화면
            `;
        }
    }
}

// Synchronize native HTML5 fullscreen changes with CSS class and Android bridge
function onFullscreenChange(forceState) {
    const isNativeFullscreen = (forceState !== undefined)
        ? forceState
        : !!(document.fullscreenElement || 
             document.webkitFullscreenElement || 
             document.mozFullScreenElement || 
             document.msFullscreenElement);
    const body = document.body;
    
    if (isNativeFullscreen) {
        if (!body.classList.contains("fullscreen-mode")) {
            body.classList.add("fullscreen-mode");
            if (window.AndroidApp && typeof window.AndroidApp.setFullscreen === "function") {
                window.AndroidApp.setFullscreen(true);
            }
            updateFullscreenButton(true);
            window.dispatchEvent(new Event("resize"));
        }
    } else {
        if (body.classList.contains("fullscreen-mode")) {
            body.classList.remove("fullscreen-mode");
            if (window.AndroidApp && typeof window.AndroidApp.setFullscreen === "function") {
                window.AndroidApp.setFullscreen(false);
            }
            updateFullscreenButton(false);
            window.dispatchEvent(new Event("resize"));
        }
    }
}

document.addEventListener("fullscreenchange", onFullscreenChange);
document.addEventListener("webkitfullscreenchange", onFullscreenChange);


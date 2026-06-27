// Smart TV Remote Control Spatial Navigation Engine
document.addEventListener("DOMContentLoaded", () => {
    // Initial focus: first action-btn (방송 시청하기) so TV remote is immediately usable
    setTimeout(() => {
        const firstActionBtn = document.querySelector(".channel-card .action-btn");
        if (firstActionBtn) {
            firstActionBtn.focus();
        } else {
            const elements = getFocusableElements();
            if (elements.length > 0) elements[0].focus();
        }
    }, 300);

    // Keyboard/Remote keydown event listener
    window.addEventListener("keydown", (e) => {
        let direction = null;

        switch (e.key) {
            case "ArrowUp":
            case "Up": // TV Remote legacy value
                direction = "up";
                break;
            case "ArrowDown":
            case "Down": // TV Remote legacy value
                direction = "down";
                break;
            case "ArrowLeft":
            case "Left": // TV Remote legacy value
                direction = "left";
                break;
            case "ArrowRight":
            case "Right": // TV Remote legacy value
                direction = "right";
                break;
            case "Backspace":
            case "Escape":
            case "Back": // TV Remote legacy value
                // If in fullscreen mode, exit fullscreen first
                if (document.body.classList.contains("fullscreen-mode")) {
                    e.preventDefault();
                    if (typeof toggleFullscreen === "function") {
                        toggleFullscreen();
                    } else {
                        document.body.classList.remove("fullscreen-mode");
                        window.dispatchEvent(new Event("resize"));
                    }
                } else if (window.location.pathname.includes("player.html")) {
                    e.preventDefault();
                    window.location.href = "index.html";
                }
                break;
            case "Enter":
                if (document.activeElement) {
                    const el = document.activeElement;
                    // action-btn / btn: trigger directly (native button, handles Enter natively too)
                    if (el.classList.contains("action-btn") || el.classList.contains("btn")) {
                        e.preventDefault();
                        el.click();
                    }
                    // sidebar-item (anchor tag): trigger navigation
                    else if (el.classList.contains("sidebar-item")) {
                        e.preventDefault();
                        el.click();
                    }
                    // filter-btn: toggle category
                    else if (el.classList.contains("filter-btn")) {
                        e.preventDefault();
                        el.click();
                    }
                }
                break;
        }

        if (direction) {
            // Allow native arrow key scrolling and cursor placement inside inputs
            if (document.activeElement && document.activeElement.tagName === "INPUT") {
                if (direction === "left" || direction === "right") {
                    return; // Don't intercept left/right navigation within input fields
                }
            }

            e.preventDefault();
            navigate(direction);
        }
    });
});

// Retrieve all visible, enabled, focusable DOM elements
function getFocusableElements() {
    const selectors = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
    ];

    const elements = Array.from(document.querySelectorAll(selectors.join(',')));

    return elements.filter(el => {
        // Ensure element is visible
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
            return false;
        }

        // Ensure element has dimensions
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
            return false;
        }

        return true;
    });
}

// 2D Spatial Navigation Core Logic
function navigate(direction) {
    const active = document.activeElement;
    const elements = getFocusableElements();

    if (elements.length === 0) return;

    // Focus the first element if nothing is active
    if (!active || !elements.includes(active)) {
        elements[0].focus();
        return;
    }

    const activeRect = active.getBoundingClientRect();
    let bestCandidate = null;
    let minDistance = Infinity;

    elements.forEach(candidate => {
        if (candidate === active) return;

        const candidateRect = candidate.getBoundingClientRect();
        const dist = getDistance(activeRect, candidateRect, direction);

        if (dist < minDistance) {
            minDistance = dist;
            bestCandidate = candidate;
        }
    });

    if (bestCandidate) {
        bestCandidate.focus();
        
        // Ensure the newly focused element is scrolled into view (use auto/instant scroll on TV for responsiveness)
        bestCandidate.scrollIntoView({ behavior: isAndroidTV() ? 'auto' : 'smooth', block: 'nearest' });
    }
}

// Calculate Manhattan-based weighted distance between active element and candidate
function getDistance(rectA, rectB, direction) {
    const centerA = {
        x: rectA.left + rectA.width / 2,
        y: rectA.top + rectA.height / 2
    };
    const centerB = {
        x: rectB.left + rectB.width / 2,
        y: rectB.top + rectB.height / 2
    };

    const dx = centerB.x - centerA.x;
    const dy = centerB.y - centerA.y;

    // Direction threshold checks to exclude elements behind or opposite
    if (direction === 'right') {
        if (rectB.left <= rectA.left + 5) return Infinity;
    } else if (direction === 'left') {
        if (rectB.right >= rectA.right - 5) return Infinity;
    } else if (direction === 'down') {
        if (rectB.top <= rectA.top + 5) return Infinity;
    } else if (direction === 'up') {
        if (rectB.bottom >= rectA.bottom - 5) return Infinity;
    }

    // Weight vertical/horizontal distance depending on navigation direction
    // A heavier orthogonal weight prevents diagonal jumping
    const orthogonalWeight = 2.2;
    if (direction === 'left' || direction === 'right') {
        return Math.abs(dx) + Math.abs(dy) * orthogonalWeight;
    } else {
        return Math.abs(dy) + Math.abs(dx) * orthogonalWeight;
    }
}

// Check if running on Android TV or Smart TV environment (excludes mobile phones)
function isAndroidTV() {
    if (window.AndroidApp && typeof window.AndroidApp.isAndroidTV === "function") {
        return window.AndroidApp.isAndroidTV();
    }
    const ua = navigator.userAgent.toLowerCase();
    // Exclude phones/tablets from being detected as TV
    if (ua.includes("mobi") || ua.includes("mobile") || ua.includes("phone")) {
        return false;
    }
    return ua.includes("android tv") || ua.includes("googletv") || ua.includes("smarttv") || ua.includes("appletv") || ua.includes("large screen") || ua.includes("tizen") || ua.includes("webos");
}

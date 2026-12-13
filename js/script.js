document.addEventListener('DOMContentLoaded', function () {
    var body = document.body;

    // Footer year
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();

    // Mobile navigation
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('main-nav');
    function closeNav() {
        if (!nav) return;
        nav.classList.remove('open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
    }

    // Highlight the nav link of the section currently in view
    var links = {};
    document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && links[en.target.id]) {
                    Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
                    links[en.target.id].classList.add('active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(links).forEach(function (id) {
            var el = document.getElementById(id);
            if (el) obs.observe(el);
        });
    }

    // Dashboard size: as big as the screen allows, keeping the report's own ratio (no empty bands inside it)
    var dashInner = document.getElementById('dash-inner');
    var frameBox = document.getElementById('report-frame');
    var RATIO = 600 / 373.5;
    function sizeDashboard() {
        if (!dashInner || !frameBox) return;
        if (window.innerWidth <= 900) {            // phones / small tablets: natural width, page scrolls
            dashInner.classList.remove('side');
            frameBox.style.width = '';
            return;
        }
        var content = Math.min(1240, document.documentElement.clientWidth - 32);
        var vh = window.innerHeight;
        var wHeader = Math.min(content, Math.max(560, RATIO * (vh - 190)));          // title row above the report
        var wSide   = Math.min(content - 240, Math.max(560, RATIO * (vh - 100)));    // title panel beside the report
        var side = wSide > wHeader;
        dashInner.classList.toggle('side', side);
        frameBox.style.width = Math.floor(side ? wSide : wHeader) + 'px';
    }
    sizeDashboard();
    window.addEventListener('resize', sizeDashboard);
    window.addEventListener('orientationchange', sizeDashboard);

    // Tap-to-interact overlay (so a phone can scroll past the report)
    var overlay = document.getElementById('tap-overlay');
    var lockBtn = document.getElementById('scroll-lock-btn');
    if (overlay) {
        overlay.addEventListener('click', function () {
            overlay.classList.add('hidden');
            if (lockBtn) lockBtn.hidden = false;
        });
    }
    if (lockBtn) {
        lockBtn.addEventListener('click', function () {
            if (overlay) overlay.classList.remove('hidden');
            lockBtn.hidden = true;
        });
    }

    
// ==========================================
// EXPLORE CARDS -> POWER BI PAGE NAVIGATION
// ==========================================

var pbiFrame = document.getElementById('pbi-frame');
var newTabLink = document.getElementById('newtab-link');
var dashSection = document.getElementById('dashboard');

// Original Publish to web URL
var publishUrl = pbiFrame ? pbiFrame.getAttribute('src') : '';

// Actual Power BI page URLs provided by the user
var powerBIPageLinks = {
    overview:
        'https://app.powerbi.com/groups/me/reports/83dad451-155d-435c-9b5c-bef8225845a6/overview?experience=power-bi',

    diseases:
        'https://app.powerbi.com/groups/me/reports/83dad451-155d-435c-9b5c-bef8225845a6/diseases?experience=power-bi',

    lifeexp:
        'https://app.powerbi.com/groups/me/reports/83dad451-155d-435c-9b5c-bef8225845a6/lifeexp?experience=power-bi',

    correlation:
        'https://app.powerbi.com/groups/me/reports/83dad451-155d-435c-9b5c-bef8225845a6/correlation?experience=power-bi',

    demographics:
        'https://app.powerbi.com/groups/me/reports/83dad451-155d-435c-9b5c-bef8225845a6/demographics?experience=power-bi'
};

// Get the page name from the supplied Power BI URL
function getPowerBIPageName(pageKey) {
    var pageUrl = powerBIPageLinks[pageKey];

    if (!pageUrl) return null;

    var parsedUrl = new URL(pageUrl);
    return parsedUrl.pathname.split('/').filter(Boolean).pop();
}

// Display the selected Power BI page in the SAME iframe
function showReportPage(pageKey) {
    if (!pbiFrame || !publishUrl) return;

    var pageName = getPowerBIPageName(pageKey);

    if (!pageName) {
        console.error('Power BI page not found:', pageKey);
        return;
    }

    var embedUrl = new URL(publishUrl);
    embedUrl.searchParams.set('pageName', pageName);

    pbiFrame.src = embedUrl.toString();

    // Keep Open in new tab consistent with the selected page
    if (newTabLink) {
        newTabLink.href = embedUrl.toString();
    }

    console.log('Opening Power BI page:', pageKey, pageName);
}

// Handle all five Explore Cards
document.querySelectorAll('.feature-card[data-page]').forEach(function (card) {
    card.addEventListener('click', function (event) {
        event.preventDefault();

        var selectedPage = card.getAttribute('data-page');

        // Change to the corresponding Power BI report page
        showReportPage(selectedPage);

        // Scroll to the dashboard section
        if (dashSection) {
            dashSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }

        if (history.replaceState) {
            history.replaceState(null, '', '#dashboard');
        }
    });
});

    // Full view modal (iframe is created on open so the report is not loaded twice up front)
    var modal = document.getElementById('fullview-modal');
    var modalBody = document.getElementById('modal-body');
    var openBtn = document.getElementById('fullview-btn');
    var closeBtn = document.getElementById('fullview-close');
    var srcFrame = document.getElementById('pbi-frame');

    function openModal() {
        if (!modal || !srcFrame) return;
        modalBody.innerHTML = '';
        var f = document.createElement('iframe');
        f.title = srcFrame.title + ' (full view)';
        f.src = srcFrame.src;
        f.setAttribute('allowfullscreen', 'true');
        f.setAttribute('frameborder', '0');
        modalBody.appendChild(f);
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        body.classList.add('no-scroll');
    }
    function closeModal() {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        modalBody.innerHTML = '';
        body.classList.remove('no-scroll');
    }
    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
    });
});

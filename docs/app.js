(() => {
  const STORAGE_KEY = "bg_news_intel_state_v1";
  const UPCOMING_STORAGE_KEY = "bg_upcoming_radar_state_v1";
  const THEME_KEY = "bg_news_intel_theme_v1";
  const VIEW_KEY = "bg_news_intel_view_v1";
  const PAGE_SIZE = 24;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  const ICONS = {
    flame: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    alert: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/></svg>`,
    trend: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
    dice: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M16 8h.01M8 8h.01M12 12h.01M16 16h.01M8 16h.01"/></svg>`,
    bulb: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z"/><path d="M9 21h6"/></svg>`,
    rocket: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>`,
    building: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>`,
    megaphone: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    star: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starFill: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    check: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    eyeOff: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`,
    copy: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    sparkle: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    image: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
    external: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>`,
    sun: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  };

  const CATEGORY_META = {
    "Hot Debate": { icon: ICONS.flame, cls: "cat-hot" },
    "Drama & Controversy": { icon: ICONS.alert, cls: "cat-drama" },
    "Industry & Business": { icon: ICONS.trend, cls: "cat-industry" },
    "New Release & Hype": { icon: ICONS.dice, cls: "cat-release" },
    "Design & Culture": { icon: ICONS.bulb, cls: "cat-culture" },
  };

  const CHANNEL_META = {
    Crowdfunding: { icon: ICONS.rocket, cls: "cat-hot" },
    Publisher: { icon: ICONS.building, cls: "cat-industry" },
    "Release News": { icon: ICONS.megaphone, cls: "cat-release" },
  };

  let allArticles = [];
  let allUpcoming = [];
  let newsUpdatedAt = null;
  let upcomingUpdatedAt = null;
  let currentMode = "news";
  let viewMode = localStorage.getItem(VIEW_KEY) || "expanded";
  let activeCategory = "ALL";
  let activeChannel = "ALL";
  let newsVisibleLimit = PAGE_SIZE;
  let upVisibleLimit = PAGE_SIZE;
  let userState = loadJsonStorage(STORAGE_KEY);
  let upcomingState = loadJsonStorage(UPCOMING_STORAGE_KEY);
  let activeDrawerItemId = null;
  let lastFocusedBeforeDrawer = null;

  const el = {
    lastUpdated: document.getElementById("lastUpdated"),
    themeToggle: document.getElementById("themeToggle"),
    modeNewsBtn: document.getElementById("modeNewsBtn"),
    modeUpcomingBtn: document.getElementById("modeUpcomingBtn"),
    modeStudioBtn: document.getElementById("modeStudioBtn"),
    modeNewsCount: document.getElementById("modeNewsCount"),
    modeUpcomingCount: document.getElementById("modeUpcomingCount"),
    modeStudioCount: document.getElementById("modeStudioCount"),
    newsView: document.getElementById("newsView"),
    upcomingView: document.getElementById("upcomingView"),
    studioView: document.getElementById("studioView"),
    statTotal: document.getElementById("statTotal"),
    statHot: document.getElementById("statHot"),
    statPinned: document.getElementById("statPinned"),
    statDone: document.getElementById("statDone"),
    categoryTabs: document.getElementById("categoryTabs"),
    searchInput: document.getElementById("searchInput"),
    timeFilter: document.getElementById("timeFilter"),
    queueFilter: document.getElementById("queueFilter"),
    sourceFilter: document.getElementById("sourceFilter"),
    minScoreFilter: document.getElementById("minScoreFilter"),
    sortSelect: document.getElementById("sortSelect"),
    resultsCount: document.getElementById("resultsCount"),
    viewCompactBtn: document.getElementById("viewCompactBtn"),
    viewExpandedBtn: document.getElementById("viewExpandedBtn"),
    resetFilters: document.getElementById("resetFilters"),
    articlesList: document.getElementById("articlesList"),
    newsLoadMoreWrap: document.getElementById("newsLoadMoreWrap"),
    newsLoadMoreBtn: document.getElementById("newsLoadMoreBtn"),
    upStatTotal: document.getElementById("upStatTotal"),
    upStatCrowd: document.getElementById("upStatCrowd"),
    upStatPub: document.getElementById("upStatPub"),
    upStatPinned: document.getElementById("upStatPinned"),
    upcomingChannelTabs: document.getElementById("upcomingChannelTabs"),
    upSearchInput: document.getElementById("upSearchInput"),
    upQueueFilter: document.getElementById("upQueueFilter"),
    upSourceFilter: document.getElementById("upSourceFilter"),
    upResultsCount: document.getElementById("upResultsCount"),
    upResetFilters: document.getElementById("upResetFilters"),
    upcomingList: document.getElementById("upcomingList"),
    upLoadMoreWrap: document.getElementById("upLoadMoreWrap"),
    upLoadMoreBtn: document.getElementById("upLoadMoreBtn"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    detailDrawer: document.getElementById("detailDrawer"),
    drawerMeta: document.getElementById("drawerMeta"),
    drawerBody: document.getElementById("drawerBody"),
    drawerFooter: document.getElementById("drawerFooter"),
    drawerCloseBtn: document.getElementById("drawerCloseBtn"),
    toast: document.getElementById("toast"),
  };

  function loadJsonStorage(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}");
    } catch {
      return {};
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
  }

  function saveUpcomingState() {
    localStorage.setItem(UPCOMING_STORAGE_KEY, JSON.stringify(upcomingState));
  }

  function debounce(fn, wait = 200) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  function getStatus(id) {
    return userState[id] || { pinned: false, done: false, hidden: false };
  }

  function toggleStatus(id, field) {
    const current = getStatus(id);
    current[field] = !current[field];
    if (field === "hidden" && current.hidden) {
      current.pinned = false;
    }
    userState[id] = current;
    saveState();
    updateStats();
    render();
    if (activeDrawerItemId === id) {
      const art = allArticles.find((a) => a.id === id);
      if (art) renderDrawerContent(art);
    }
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.toast.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function getItemTimestamp(item) {
    const raw = item.published_at || item.fetched_at;
    if (!raw) return 0;
    const ts = Date.parse(raw);
    return Number.isNaN(ts) ? 0 : ts;
  }

  function isFreshArticle(item) {
    const now = Date.now();
    const pub = item.published_at ? Date.parse(item.published_at) : 0;
    const fetched = item.fetched_at ? Date.parse(item.fetched_at) : 0;
    return (pub && now - pub <= ONE_DAY_MS) || (fetched && now - fetched <= ONE_DAY_MS);
  }

  function formatThaiDate(iso) {
    if (!iso) return "-";
    try {
      return new Intl.DateTimeFormat("th-TH", {
        timeZone: "Asia/Bangkok",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function formatThaiFullDateTime(iso) {
    if (!iso) return "-";
    try {
      const dt = new Date(iso);
      const datePart = new Intl.DateTimeFormat("th-TH", {
        timeZone: "Asia/Bangkok",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(dt);
      const timePart = new Intl.DateTimeFormat("th-TH", {
        timeZone: "Asia/Bangkok",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(dt);
      return `${datePart} เวลา ${timePart} น.`;
    } catch {
      return iso;
    }
  }

  function updateLastUpdatedBadge() {
    if (currentMode === "upcoming") {
      el.lastUpdated.textContent = upcomingUpdatedAt
        ? `อัปเดตเกมล่าสุด: ${formatThaiFullDateTime(upcomingUpdatedAt)}`
        : "ยังไม่มีข้อมูลอัปเดตเกมออกใหม่";
      return;
    }
    el.lastUpdated.textContent = newsUpdatedAt
      ? `อัปเดตข่าวล่าสุด: ${formatThaiFullDateTime(newsUpdatedAt)}`
      : "ยังไม่มีข้อมูลอัปเดตข่าว";
  }

  function buildAgyPrompt(article) {
    const bullets = (article.summary_bullets || []).map((b) => `- ${b}`).join("\n");
    const talks = (article.talking_points || []).map((t) => `- ${t}`).join("\n");
    return [
      `ช่วยแตกประเด็นจากข่าวบอร์ดเกมนี้เป็นสคริปต์/โครงร่างสำหรับทำไลฟ์ชวนคุยและโพสต์สรุปหน่อยครับ:`,
      ``,
      `หัวข้อ: ${article.title_th}`,
      `ต้นฉบับ: ${article.original_title}`,
      `หมวดหมู่: ${article.category} (Score ${article.score}/10)`,
      `แหล่งที่มา: ${article.source_name} (${article.url})`,
      ``,
      `สรุปประเด็นหลัก:`,
      bullets,
      ``,
      `มุมชวนคุยเบื้องต้น:`,
      talks,
      ``,
      `สิ่งที่อยากได้:`,
      `1. Hook เปิดคลิป/เปิดไลฟ์ 30 วินาทีให้คนหยุดฟัง`,
      `2. โครงเรื่อง 4-5 ช่วงสำหรับคุยในไลฟ์ 20-30 นาที`,
      `3. คำถามโพล/ชวนคนดูคอมเมนต์ในแชท`,
      `4. แคปชันสรุปสั้นๆ สำหรับโพสต์ Facebook`,
    ].join("\n");
  }

  function updateStats() {
    const readyCount = allArticles.filter((a) => (a.score || 0) >= 7).length;
    el.statTotal.textContent = allArticles.length;
    el.statHot.textContent = readyCount;
    if (el.modeStudioCount) el.modeStudioCount.textContent = readyCount;
    el.statPinned.textContent = allArticles.filter((a) => getStatus(a.id).pinned).length;
    el.statDone.textContent = allArticles.filter((a) => getStatus(a.id).done).length;
    syncStatCardHighlights();
  }

  function syncStatCardHighlights() {
    const q = el.queueFilter.value;
    const minScore = Number(el.minScoreFilter.value || 0);
    document.querySelectorAll("[data-stat-filter]").forEach((btn) => {
      const f = btn.dataset.statFilter;
      const active =
        (f === "all" && q === "ACTIVE" && minScore === 0) ||
        (f === "hot" && q === "ACTIVE" && minScore >= 7) ||
        (f === "pinned" && q === "PINNED") ||
        (f === "done" && q === "DONE");
      btn.classList.toggle("is-active", active);
    });
  }

  function populateSources() {
    const names = [...new Set(allArticles.map((a) => a.source_name).filter(Boolean))].sort();
    el.sourceFilter.innerHTML =
      `<option value="ALL">ทุกแหล่งข่าว (${names.length})</option>` +
      names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
  }

  function smartRankValue(article, now) {
    const ageDays = Math.max(0, (now - getItemTimestamp(article)) / ONE_DAY_MS);
    const recencyBoost = ageDays <= 1 ? 2.5 : ageDays <= 3 ? 1.5 : ageDays <= 7 ? 0.6 : 0;
    return (article.score || 0) + recencyBoost;
  }

  function getFiltered() {
    const q = el.searchInput.value.trim().toLowerCase();
    const queue = el.queueFilter.value;
    const src = el.sourceFilter.value;
    const minScore = Number(el.minScoreFilter.value || 0);
    const days = el.timeFilter.value === "ALL" ? 0 : Number(el.timeFilter.value);
    const sortBy = el.sortSelect.value;
    const now = Date.now();

    const list = allArticles.filter((a) => {
      const st = getStatus(a.id);
      if (queue === "ACTIVE" && st.hidden) return false;
      if (queue === "PINNED" && !st.pinned) return false;
      if (queue === "UNREAD" && (st.done || st.hidden)) return false;
      if (queue === "DONE" && !st.done) return false;
      if (queue === "HIDDEN" && !st.hidden) return false;

      if (activeCategory !== "ALL" && a.category !== activeCategory) return false;
      if (src !== "ALL" && a.source_name !== src) return false;
      if ((a.score || 0) < minScore) return false;

      if (days > 0) {
        const ts = getItemTimestamp(a);
        if (!ts || now - ts > days * ONE_DAY_MS) return false;
      }

      if (q) {
        const hay = [
          a.title_th,
          a.original_title,
          a.score_reason,
          a.source_name,
          ...(a.summary_bullets || []),
          ...(a.talking_points || []),
          ...(a.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const pa = getStatus(a.id).pinned ? 1 : 0;
      const pb = getStatus(b.id).pinned ? 1 : 0;
      if (queue !== "HIDDEN" && pa !== pb) return pb - pa;
      if (sortBy === "smart") {
        const diff = smartRankValue(b, now) - smartRankValue(a, now);
        if (Math.abs(diff) > 0.01) return diff;
      } else if (sortBy === "score") {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      }
      return String(b.published_at || "").localeCompare(String(a.published_at || ""));
    });

    return list;
  }

  function renderArticleActions(a, st, forceStudio = false) {
    const showStudio = forceStudio || (a.score || 0) >= 7;
    return `
      <div class="actions-group">
        <button class="btn ${st.pinned ? "btn-active-pin" : ""}" data-action="pin" aria-pressed="${st.pinned}" type="button">
          ${st.pinned ? ICONS.starFill : ICONS.star}
          <span>${st.pinned ? "ปักหมุดแล้ว" : "ปักหมุด"}</span>
        </button>
        <button class="btn ${st.done ? "btn-active-done" : ""}" data-action="done" aria-pressed="${st.done}" type="button">
          ${ICONS.check}
          <span>ทำแล้ว</span>
        </button>
        <button class="btn btn-subtle" data-action="hide" type="button" title="${st.hidden ? "เลิกซ่อนข่าวนี้" : "ซ่อนข่าวนี้"}">
          ${ICONS.eyeOff}
          <span>${st.hidden ? "เลิกซ่อน" : "ซ่อน"}</span>
        </button>
      </div>
      <div class="actions-group">
        ${
          showStudio
            ? `<button class="btn btn-studio-inline" data-action="studio" type="button">
                ${ICONS.sparkle}
                <span>สร้างโพสต์</span>
              </button>`
            : ""
        }
        <button class="btn btn-primary" data-action="copy" type="button">
          ${ICONS.copy}
          <span>คัดลอก Prompt</span>
        </button>
        <a class="btn" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <span>ต้นฉบับ</span>
          ${ICONS.external}
        </a>
      </div>
    `;
  }

  function getArticleImageCount(a) {
    const urls = Array.isArray(a.image_urls) ? a.image_urls.filter(Boolean) : [];
    if (urls.length) return urls.length;
    return a.ai_image || a.image_url ? 1 : 0;
  }

  function renderImageBadge(a) {
    const cnt = getArticleImageCount(a);
    if (!cnt) return "";
    const label = cnt > 1 ? `${cnt} รูป` : "มีรูป";
    return `<span class="badge badge-has-img" title="ข่าวนี้มีรูปจากแหล่งข่าวเก็บไว้แล้ว ${cnt} รูป">${ICONS.image} ${label}</span>`;
  }

  function render() {
    const items = getFiltered();
    const visible = items.slice(0, newsVisibleLimit);
    const remaining = items.length - visible.length;

    el.resultsCount.textContent = `แสดง ${visible.length} จาก ${items.length} ข่าว (ทั้งหมด ${allArticles.length})`;
    el.articlesList.classList.toggle("is-compact", viewMode === "compact");
    syncStatCardHighlights();

    if (!items.length) {
      el.articlesList.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบข่าวตามเงื่อนไขที่เลือก ลองเปลี่ยนตัวกรองหรือล้างคำค้นหาครับ</p>
        </div>
      `;
      el.newsLoadMoreWrap.hidden = true;
      return;
    }

    el.articlesList.innerHTML = visible
      .map((a) => {
        const meta = CATEGORY_META[a.category] || { icon: ICONS.bulb, cls: "cat-culture" };
        const st = getStatus(a.id);
        const scoreHigh = (a.score || 0) >= 7 ? "high" : "";
        const freshBadge = isFreshArticle(a) ? `<span class="badge badge-new">NEW</span>` : "";
        const imgBadge = renderImageBadge(a);

        if (viewMode === "compact") {
          return `
            <article class="card card-compact ${st.pinned ? "is-pinned" : ""} ${st.done ? "is-done" : ""}" data-id="${escapeHtml(a.id)}">
              <div class="card-top">
                <div class="meta-left">
                  <span class="badge ${meta.cls}">${meta.icon} ${escapeHtml(a.category)}</span>
                  ${freshBadge}
                  ${imgBadge}
                  <span class="source-meta">${escapeHtml(a.source_name)} · ${escapeHtml(formatThaiDate(a.published_at))}</span>
                </div>
                <span class="score-pill ${scoreHigh}">Score ${escapeHtml(a.score)}/10</span>
              </div>

              <button class="card-title-btn" data-action="open-drawer" type="button">
                <h2 class="card-title">${escapeHtml(a.title_th)}</h2>
              </button>
              <p class="card-original">${escapeHtml(a.original_title)}</p>
              ${a.score_reason ? `<p class="compact-reason">${escapeHtml(a.score_reason)}</p>` : ""}

              <div class="card-actions">
                ${renderArticleActions(a, st)}
              </div>
            </article>
          `;
        }

        const bulletsHtml = (a.summary_bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("");
        const talkingHtml = (a.talking_points || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
        const tagsHtml = (a.tags || []).map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("");

        return `
          <article class="card ${st.pinned ? "is-pinned" : ""} ${st.done ? "is-done" : ""}" data-id="${escapeHtml(a.id)}">
            <div class="card-top">
              <div class="meta-left">
                <span class="badge ${meta.cls}">${meta.icon} ${escapeHtml(a.category)}</span>
                ${freshBadge}
                ${imgBadge}
                <span class="source-meta">${escapeHtml(a.source_name)} · ${escapeHtml(formatThaiDate(a.published_at))}</span>
              </div>
              <span class="score-pill ${scoreHigh}">Score ${escapeHtml(a.score)}/10</span>
            </div>

            <button class="card-title-btn" data-action="open-drawer" type="button">
              <h2 class="card-title">${escapeHtml(a.title_th)}</h2>
            </button>
            <p class="card-original">${escapeHtml(a.original_title)}</p>

            ${a.score_reason ? `<div class="score-reason"><strong>ทำไมน่าสนใจ:</strong> ${escapeHtml(a.score_reason)}</div>` : ""}

            <div>
              <p class="section-heading">สรุปประเด็นหลัก</p>
              <ul class="bullet-list">${bulletsHtml}</ul>
            </div>

            ${
              talkingHtml
                ? `<div class="talking-box">
                    <p class="section-heading">มุมชวนคุย / คำถามเปิดไลฟ์</p>
                    <ul class="bullet-list">${talkingHtml}</ul>
                  </div>`
                : ""
            }

            ${tagsHtml ? `<div class="tags-row">${tagsHtml}</div>` : ""}

            <div class="card-actions">
              ${renderArticleActions(a, st)}
            </div>
          </article>
        `;
      })
      .join("");

    if (remaining > 0) {
      el.newsLoadMoreWrap.hidden = false;
      el.newsLoadMoreBtn.textContent = `โหลดข่าวเพิ่ม (เหลืออีก ${remaining} ข่าว)`;
    } else {
      el.newsLoadMoreWrap.hidden = true;
    }
  }

  /* Detail Drawer */
  function renderDrawerContent(article) {
    const meta = CATEGORY_META[article.category] || { icon: ICONS.bulb, cls: "cat-culture" };
    const st = getStatus(article.id);
    const scoreHigh = (article.score || 0) >= 7 ? "high" : "";
    const bulletsHtml = (article.summary_bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("");
    const talkingHtml = (article.talking_points || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    const tagsHtml = (article.tags || []).map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("");

    el.drawerMeta.innerHTML = `
      <span class="badge ${meta.cls}">${meta.icon} ${escapeHtml(article.category)}</span>
      ${renderImageBadge(article)}
      <span class="score-pill ${scoreHigh}">Score ${escapeHtml(article.score)}/10</span>
    `;

    el.drawerBody.innerHTML = `
      <div>
        <p class="source-meta">${escapeHtml(article.source_name)} · ${escapeHtml(formatThaiFullDateTime(article.published_at))}</p>
        <h2 id="drawerTitle" class="card-title" style="font-size:1.25rem;margin-top:6px;">${escapeHtml(article.title_th)}</h2>
        <p class="card-original" style="margin-top:4px;">${escapeHtml(article.original_title)}</p>
      </div>
      ${article.score_reason ? `<div class="score-reason"><strong>ทำไมน่าสนใจ:</strong> ${escapeHtml(article.score_reason)}</div>` : ""}
      <div>
        <p class="section-heading">สรุปประเด็นหลัก</p>
        <ul class="bullet-list">${bulletsHtml}</ul>
      </div>
      ${
        talkingHtml
          ? `<div class="talking-box">
              <p class="section-heading">มุมชวนคุย / คำถามเปิดไลฟ์</p>
              <ul class="bullet-list">${talkingHtml}</ul>
            </div>`
          : ""
      }
      ${tagsHtml ? `<div class="tags-row">${tagsHtml}</div>` : ""}
    `;

    el.drawerFooter.dataset.id = article.id;
    el.drawerFooter.innerHTML = renderArticleActions(article, st, true);
  }

  function openDrawer(articleId, triggerEl) {
    const art = allArticles.find((a) => a.id === articleId);
    if (!art) return;
    activeDrawerItemId = articleId;
    lastFocusedBeforeDrawer = triggerEl || document.activeElement;
    renderDrawerContent(art);
    el.drawerBackdrop.hidden = false;
    el.detailDrawer.hidden = false;
    document.body.classList.add("drawer-open");
    el.drawerCloseBtn.focus();
  }

  function closeDrawer() {
    if (el.detailDrawer.hidden) return;
    activeDrawerItemId = null;
    el.drawerBackdrop.hidden = true;
    el.detailDrawer.hidden = true;
    document.body.classList.remove("drawer-open");
    if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === "function") {
      lastFocusedBeforeDrawer.focus();
    }
  }

  /* Theme & View Mode */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    el.themeToggle.setAttribute("aria-pressed", String(isDark));
    el.themeToggle.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span class="theme-label">${isDark ? "โหมดสว่าง" : "โหมดมืด"}</span>`;
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
    el.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function setViewMode(mode) {
    viewMode = mode === "compact" ? "compact" : "expanded";
    localStorage.setItem(VIEW_KEY, viewMode);
    el.viewCompactBtn.classList.toggle("active", viewMode === "compact");
    el.viewCompactBtn.setAttribute("aria-pressed", String(viewMode === "compact"));
    el.viewExpandedBtn.classList.toggle("active", viewMode === "expanded");
    el.viewExpandedBtn.setAttribute("aria-pressed", String(viewMode === "expanded"));
    render();
  }

  /* Upcoming Radar */
  function getUpcomingStatus(id) {
    return upcomingState[id] || { pinned: false, hidden: false };
  }

  function toggleUpcomingStatus(id, field) {
    const current = getUpcomingStatus(id);
    current[field] = !current[field];
    if (field === "hidden" && current.hidden) {
      current.pinned = false;
    }
    upcomingState[id] = current;
    saveUpcomingState();
    updateUpcomingStats();
    renderUpcoming();
  }

  function buildUpcomingPrompt(item) {
    return [
      `ช่วยค้นหาข้อมูลเพิ่มเติม แปล และสรุปจุดเด่นของบอร์ดเกมออกใหม่นี้ให้หน่อยครับ:`,
      ``,
      `ชื่อเรื่อง/เกม: ${item.title}`,
      `ช่องทาง: ${item.channel} (${item.source_name})`,
      `ลิงก์: ${item.url}`,
      `รายละเอียดเบื้องต้น: ${item.snippet || "-"}`,
      ``,
      `สิ่งที่อยากได้:`,
      `1. เกมนี้เกี่ยวกับอะไร ระบบการเล่นหลักคืออะไร (สรุปสั้นๆ 3-4 ข้อ)`,
      `2. จุดขายหรือความน่าสนใจสำหรับผู้เล่นไทย`,
      `3. แคปชันสั้นๆ สำหรับโพสต์แนะนำเกมใหม่บนเพจ Facebook`,
    ].join("\n");
  }

  function updateUpcomingStats() {
    el.upStatTotal.textContent = allUpcoming.length;
    el.upStatCrowd.textContent = allUpcoming.filter((i) => i.channel === "Crowdfunding").length;
    el.upStatPub.textContent = allUpcoming.filter((i) => i.channel === "Publisher").length;
    el.upStatPinned.textContent = allUpcoming.filter((i) => getUpcomingStatus(i.id).pinned).length;
    el.modeUpcomingCount.textContent = allUpcoming.length;
    syncUpcomingStatHighlights();
  }

  function syncUpcomingStatHighlights() {
    const q = el.upQueueFilter.value;
    document.querySelectorAll("[data-up-stat]").forEach((btn) => {
      const f = btn.dataset.upStat;
      const active =
        (f === "all" && q === "ACTIVE" && activeChannel === "ALL") ||
        (f === "Crowdfunding" && activeChannel === "Crowdfunding") ||
        (f === "Publisher" && activeChannel === "Publisher") ||
        (f === "pinned" && q === "PINNED");
      btn.classList.toggle("is-active", active);
    });
  }

  function populateUpcomingSources() {
    const names = [...new Set(allUpcoming.map((i) => i.source_name).filter(Boolean))].sort();
    el.upSourceFilter.innerHTML =
      `<option value="ALL">ทุกแหล่งข้อมูล (${names.length})</option>` +
      names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
  }

  function getFilteredUpcoming() {
    const q = el.upSearchInput.value.trim().toLowerCase();
    const queue = el.upQueueFilter.value;
    const src = el.upSourceFilter.value;

    const list = allUpcoming.filter((i) => {
      const st = getUpcomingStatus(i.id);
      if (queue === "ACTIVE" && st.hidden) return false;
      if (queue === "PINNED" && !st.pinned) return false;
      if (queue === "HIDDEN" && !st.hidden) return false;
      if (activeChannel !== "ALL" && i.channel !== activeChannel) return false;
      if (src !== "ALL" && i.source_name !== src) return false;
      if (q) {
        const hay = `${i.title} ${i.snippet} ${i.source_name} ${i.channel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const pa = getUpcomingStatus(a.id).pinned ? 1 : 0;
      const pb = getUpcomingStatus(b.id).pinned ? 1 : 0;
      if (queue !== "HIDDEN" && pa !== pb) return pb - pa;
      return String(b.published_at || "").localeCompare(String(a.published_at || ""));
    });

    return list;
  }

  function renderUpcoming() {
    const items = getFilteredUpcoming();
    const visible = items.slice(0, upVisibleLimit);
    const remaining = items.length - visible.length;

    el.upResultsCount.textContent = `แสดง ${visible.length} จาก ${items.length} รายการ (ทั้งหมด ${allUpcoming.length})`;
    syncUpcomingStatHighlights();

    if (!items.length) {
      el.upcomingList.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบเกมตามเงื่อนไขที่เลือก ลองเปลี่ยนตัวกรองหรือล้างคำค้นหาครับ</p>
        </div>
      `;
      el.upLoadMoreWrap.hidden = true;
      return;
    }

    el.upcomingList.innerHTML = visible
      .map((i) => {
        const meta = CHANNEL_META[i.channel] || { icon: ICONS.dice, cls: "cat-release" };
        const st = getUpcomingStatus(i.id);
        return `
          <article class="card ${st.pinned ? "is-pinned" : ""}" data-id="${escapeHtml(i.id)}">
            <div class="card-top">
              <div class="meta-left">
                <span class="badge ${meta.cls}">${meta.icon} ${escapeHtml(i.channel)}</span>
                <span class="source-meta">${escapeHtml(i.source_name)} · ${escapeHtml(formatThaiDate(i.published_at))}</span>
              </div>
            </div>
            <h2 class="card-title">${escapeHtml(i.title)}</h2>
            ${i.snippet ? `<p class="up-snippet">${escapeHtml(i.snippet)}</p>` : ""}
            <div class="card-actions">
              <div class="actions-group">
                <button class="btn ${st.pinned ? "btn-active-pin" : ""}" data-action="pin" aria-pressed="${st.pinned}" type="button">
                  ${st.pinned ? ICONS.starFill : ICONS.star}
                  <span>${st.pinned ? "ติดตามแล้ว" : "ติดตาม"}</span>
                </button>
                <button class="btn btn-subtle" data-action="hide" type="button">
                  ${ICONS.eyeOff}
                  <span>${st.hidden ? "เลิกซ่อน" : "ซ่อน"}</span>
                </button>
              </div>
              <div class="actions-group">
                <button class="btn btn-studio-inline" data-action="studio-upcoming" type="button">
                  ${ICONS.sparkle}
                  <span>สร้างโพสต์</span>
                </button>
                <button class="btn btn-primary" data-action="copy" type="button">
                  ${ICONS.copy}
                  <span>คัดลอก Prompt</span>
                </button>
                <a class="btn" href="${escapeHtml(i.url)}" target="_blank" rel="noopener noreferrer">
                  <span>รายละเอียด</span>
                  ${ICONS.external}
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (remaining > 0) {
      el.upLoadMoreWrap.hidden = false;
      el.upLoadMoreBtn.textContent = `โหลดเกมเพิ่ม (เหลืออีก ${remaining} รายการ)`;
    } else {
      el.upLoadMoreWrap.hidden = true;
    }
  }

  function setMode(mode) {
    currentMode = mode;
    const isNews = mode === "news";
    const isUp = mode === "upcoming";
    const isStudio = mode === "studio";
    el.newsView.hidden = !isNews;
    el.upcomingView.hidden = !isUp;
    if (el.studioView) el.studioView.hidden = !isStudio;
    el.modeNewsBtn.classList.toggle("active", isNews);
    el.modeNewsBtn.setAttribute("aria-selected", String(isNews));
    el.modeUpcomingBtn.classList.toggle("active", isUp);
    el.modeUpcomingBtn.setAttribute("aria-selected", String(isUp));
    if (el.modeStudioBtn) {
      el.modeStudioBtn.classList.toggle("active", isStudio);
      el.modeStudioBtn.setAttribute("aria-selected", String(isStudio));
    }
    updateLastUpdatedBadge();
    if (isStudio && window.BGEStudio && typeof window.BGEStudio.onTabVisible === "function") {
      window.BGEStudio.onTabVisible();
    }
  }

  async function handleArticleAction(id, action, triggerEl) {
    if (!id) return;
    if (action === "open-drawer") {
      openDrawer(id, triggerEl);
    } else if (action === "pin") {
      toggleStatus(id, "pinned");
      showToast("อัปเดตสถานะปักหมุดแล้ว");
    } else if (action === "done") {
      toggleStatus(id, "done");
      showToast("อัปเดตสถานะทำคอนเทนต์แล้ว");
    } else if (action === "hide") {
      toggleStatus(id, "hidden");
      showToast("อัปเดตการซ่อนข่าวแล้ว");
    } else if (action === "studio") {
      const art = allArticles.find((a) => a.id === id);
      if (!art) return;
      closeDrawer();
      setMode("studio");
      if (window.BGEStudio && typeof window.BGEStudio.loadArticle === "function") {
        window.BGEStudio.loadArticle(art);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "copy") {
      const art = allArticles.find((a) => a.id === id);
      if (!art) return;
      try {
        await navigator.clipboard.writeText(buildAgyPrompt(art));
        showToast("คัดลอก Prompt แล้ว! นำไปวางใน AGY ได้เลย");
      } catch {
        showToast("คัดลอกไม่สำเร็จ กรุณาอนุญาตสิทธิ์ Clipboard");
      }
    }
  }

  function bindEvents() {
    el.modeNewsBtn.addEventListener("click", () => setMode("news"));
    el.modeUpcomingBtn.addEventListener("click", () => setMode("upcoming"));
    if (el.modeStudioBtn) el.modeStudioBtn.addEventListener("click", () => setMode("studio"));

    el.viewCompactBtn.addEventListener("click", () => setViewMode("compact"));
    el.viewExpandedBtn.addEventListener("click", () => setViewMode("expanded"));

    // Clickable Stat Cards (News)
    document.querySelectorAll("[data-stat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = btn.dataset.statFilter;
        newsVisibleLimit = PAGE_SIZE;
        if (f === "all") {
          el.queueFilter.value = "ACTIVE";
          el.minScoreFilter.value = "0";
        } else if (f === "hot") {
          el.queueFilter.value = "ACTIVE";
          el.minScoreFilter.value = "7";
        } else if (f === "pinned") {
          el.queueFilter.value = "PINNED";
          el.minScoreFilter.value = "0";
        } else if (f === "done") {
          el.queueFilter.value = "DONE";
          el.minScoreFilter.value = "0";
        }
        render();
      });
    });

    // Clickable Stat Cards (Upcoming)
    document.querySelectorAll("[data-up-stat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = btn.dataset.upStat;
        upVisibleLimit = PAGE_SIZE;
        if (f === "all") {
          activeChannel = "ALL";
          el.upQueueFilter.value = "ACTIVE";
        } else if (f === "Crowdfunding" || f === "Publisher") {
          activeChannel = f;
          el.upQueueFilter.value = "ACTIVE";
        } else if (f === "pinned") {
          activeChannel = "ALL";
          el.upQueueFilter.value = "PINNED";
        }
        el.upcomingChannelTabs.querySelectorAll(".tab").forEach((t) => {
          const isMatch = t.dataset.channel === activeChannel;
          t.classList.toggle("active", isMatch);
          t.setAttribute("aria-selected", String(isMatch));
        });
        renderUpcoming();
      });
    });

    el.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      el.categoryTabs.querySelectorAll(".tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      activeCategory = btn.dataset.category;
      newsVisibleLimit = PAGE_SIZE;
      render();
    });

    const debouncedNewsRender = debounce(() => {
      newsVisibleLimit = PAGE_SIZE;
      render();
    }, 200);
    el.searchInput.addEventListener("input", debouncedNewsRender);

    [el.timeFilter, el.queueFilter, el.sourceFilter, el.minScoreFilter, el.sortSelect].forEach((node) => {
      node.addEventListener("change", () => {
        newsVisibleLimit = PAGE_SIZE;
        render();
      });
    });

    el.resetFilters.addEventListener("click", () => {
      activeCategory = "ALL";
      el.categoryTabs.querySelectorAll(".tab").forEach((t) => {
        const isAll = t.dataset.category === "ALL";
        t.classList.toggle("active", isAll);
        t.setAttribute("aria-selected", String(isAll));
      });
      el.searchInput.value = "";
      el.timeFilter.value = "ALL";
      el.queueFilter.value = "ACTIVE";
      el.sourceFilter.value = "ALL";
      el.minScoreFilter.value = "0";
      el.sortSelect.value = "smart";
      newsVisibleLimit = PAGE_SIZE;
      render();
    });

    el.newsLoadMoreBtn.addEventListener("click", () => {
      newsVisibleLimit += PAGE_SIZE;
      render();
    });

    el.articlesList.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const card = btn.closest(".card");
      handleArticleAction(card?.dataset.id, btn.dataset.action, btn);
    });

    el.drawerFooter.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      handleArticleAction(el.drawerFooter.dataset.id, btn.dataset.action, btn);
    });

    el.drawerCloseBtn.addEventListener("click", closeDrawer);
    el.drawerBackdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });

    // Upcoming events
    el.upcomingChannelTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      el.upcomingChannelTabs.querySelectorAll(".tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      activeChannel = btn.dataset.channel;
      upVisibleLimit = PAGE_SIZE;
      renderUpcoming();
    });

    const debouncedUpRender = debounce(() => {
      upVisibleLimit = PAGE_SIZE;
      renderUpcoming();
    }, 200);
    el.upSearchInput.addEventListener("input", debouncedUpRender);

    [el.upQueueFilter, el.upSourceFilter].forEach((node) => {
      node.addEventListener("change", () => {
        upVisibleLimit = PAGE_SIZE;
        renderUpcoming();
      });
    });

    el.upResetFilters.addEventListener("click", () => {
      activeChannel = "ALL";
      el.upcomingChannelTabs.querySelectorAll(".tab").forEach((t) => {
        const isAll = t.dataset.channel === "ALL";
        t.classList.toggle("active", isAll);
        t.setAttribute("aria-selected", String(isAll));
      });
      el.upSearchInput.value = "";
      el.upQueueFilter.value = "ACTIVE";
      el.upSourceFilter.value = "ALL";
      upVisibleLimit = PAGE_SIZE;
      renderUpcoming();
    });

    el.upLoadMoreBtn.addEventListener("click", () => {
      upVisibleLimit += PAGE_SIZE;
      renderUpcoming();
    });

    el.upcomingList.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const card = btn.closest(".card");
      const id = card?.dataset.id;
      const action = btn.dataset.action;
      if (!id) return;

      if (action === "pin") {
        toggleUpcomingStatus(id, "pinned");
        showToast("อัปเดตการติดตามเกมแล้ว");
      } else if (action === "hide") {
        toggleUpcomingStatus(id, "hidden");
        showToast("อัปเดตการซ่อนเกมแล้ว");
      } else if (action === "studio-upcoming") {
        const item = allUpcoming.find((i) => i.id === id);
        if (!item) return;
        setMode("studio");
        if (window.BGEStudio && typeof window.BGEStudio.loadUpcoming === "function") {
          window.BGEStudio.loadUpcoming(item);
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "copy") {
        const item = allUpcoming.find((i) => i.id === id);
        if (!item) return;
        try {
          await navigator.clipboard.writeText(buildUpcomingPrompt(item));
          showToast("คัดลอก Prompt เกมใหม่แล้ว! นำไปวางใน AGY ได้เลย");
        } catch {
          showToast("คัดลอกไม่สำเร็จ กรุณาอนุญาตสิทธิ์ Clipboard");
        }
      }
    });
  }

  window.BGNewsBridge = {
    getArticles: () => allArticles,
    getUpcoming: () => allUpcoming,
    setMode,
    showToast,
    markArticleDone: (id) => {
      const st = getStatus(id);
      if (!st.done) toggleStatus(id, "done");
    },
  };

  async function init() {
    initTheme();
    bindEvents();
    setViewMode(viewMode);

    try {
      const resp = await fetch("data/news.json?v=" + Date.now());
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      allArticles = Array.isArray(data.articles) ? data.articles : [];
      newsUpdatedAt = data.updated_at || null;
      el.modeNewsCount.textContent = allArticles.length;
      updateLastUpdatedBadge();
      populateSources();
      updateStats();
      render();
      if (window.BGEStudio && typeof window.BGEStudio.refreshNewsList === "function") {
        window.BGEStudio.refreshNewsList();
      }
    } catch {
      el.lastUpdated.textContent = "โหลดข้อมูลไม่สำเร็จ";
      el.articlesList.innerHTML = `
        <div class="empty-state">
          <p>ยังไม่มีไฟล์ <code>docs/data/news.json</code> หรือต้องเปิดผ่าน Local Web Server</p>
          <p>รันคำสั่ง <code>python3 -m http.server 8000 --directory docs</code> แล้วเปิด <code>http://localhost:8000</code></p>
        </div>
      `;
    }

    try {
      const upResp = await fetch("data/upcoming.json?v=" + Date.now());
      if (upResp.ok) {
        const upData = await upResp.json();
        allUpcoming = Array.isArray(upData.items) ? upData.items : [];
        upcomingUpdatedAt = upData.updated_at || null;
        if (currentMode === "upcoming") updateLastUpdatedBadge();
        populateUpcomingSources();
        updateUpcomingStats();
        renderUpcoming();
      }
    } catch {
      // upcoming.json optional until first run
    }
  }

  init();
})();

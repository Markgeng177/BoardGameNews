(() => {
  const STORAGE_KEY = "bg_news_intel_state_v1";
  const UPCOMING_STORAGE_KEY = "bg_upcoming_radar_state_v1";
  const THEME_KEY = "bg_news_intel_theme_v1";

  const CATEGORY_META = {
    "Hot Debate": { emoji: "🔥", cls: "cat-hot" },
    "Drama & Controversy": { emoji: "⚠️", cls: "cat-drama" },
    "Industry & Business": { emoji: "💰", cls: "cat-industry" },
    "New Release & Hype": { emoji: "🎲", cls: "cat-release" },
    "Design & Culture": { emoji: "🧠", cls: "cat-culture" },
  };

  const CHANNEL_META = {
    Crowdfunding: { emoji: "🚀", cls: "cat-hot" },
    Publisher: { emoji: "🏢", cls: "cat-industry" },
    "Release News": { emoji: "📢", cls: "cat-release" },
  };

  let allArticles = [];
  let allUpcoming = [];
  let newsUpdatedAt = null;
  let upcomingUpdatedAt = null;
  let currentMode = "news";
  let activeCategory = "ALL";
  let activeChannel = "ALL";
  let userState = loadJsonStorage(STORAGE_KEY);
  let upcomingState = loadJsonStorage(UPCOMING_STORAGE_KEY);

  const el = {
    lastUpdated: document.getElementById("lastUpdated"),
    themeToggle: document.getElementById("themeToggle"),
    modeNewsBtn: document.getElementById("modeNewsBtn"),
    modeUpcomingBtn: document.getElementById("modeUpcomingBtn"),
    modeNewsCount: document.getElementById("modeNewsCount"),
    modeUpcomingCount: document.getElementById("modeUpcomingCount"),
    newsView: document.getElementById("newsView"),
    upcomingView: document.getElementById("upcomingView"),
    statTotal: document.getElementById("statTotal"),
    statHot: document.getElementById("statHot"),
    statPinned: document.getElementById("statPinned"),
    statDone: document.getElementById("statDone"),
    categoryTabs: document.getElementById("categoryTabs"),
    searchInput: document.getElementById("searchInput"),
    queueFilter: document.getElementById("queueFilter"),
    sourceFilter: document.getElementById("sourceFilter"),
    minScoreFilter: document.getElementById("minScoreFilter"),
    sortSelect: document.getElementById("sortSelect"),
    resultsCount: document.getElementById("resultsCount"),
    resetFilters: document.getElementById("resetFilters"),
    articlesList: document.getElementById("articlesList"),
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
    el.statTotal.textContent = allArticles.length;
    el.statHot.textContent = allArticles.filter((a) => (a.score || 0) >= 8).length;
    el.statPinned.textContent = allArticles.filter((a) => getStatus(a.id).pinned).length;
    el.statDone.textContent = allArticles.filter((a) => getStatus(a.id).done).length;
  }

  function populateSources() {
    const names = [...new Set(allArticles.map((a) => a.source_name).filter(Boolean))].sort();
    el.sourceFilter.innerHTML =
      `<option value="ALL">ทุกแหล่งข่าว (${names.length})</option>` +
      names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
  }

  function getFiltered() {
    const q = el.searchInput.value.trim().toLowerCase();
    const queue = el.queueFilter.value;
    const src = el.sourceFilter.value;
    const minScore = Number(el.minScoreFilter.value || 0);
    const sortBy = el.sortSelect.value;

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
      if (sortBy === "score") {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      }
      return String(b.published_at || "").localeCompare(String(a.published_at || ""));
    });

    return list;
  }

  function render() {
    const items = getFiltered();
    el.resultsCount.textContent = `แสดง ${items.length} จาก ${allArticles.length} ข่าว`;

    if (!items.length) {
      el.articlesList.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบข่าวตามเงื่อนไขที่เลือก ลองเปลี่ยนตัวกรองหรือล้างคำค้นหาครับ</p>
        </div>
      `;
      return;
    }

    el.articlesList.innerHTML = items
      .map((a) => {
        const meta = CATEGORY_META[a.category] || { emoji: "📰", cls: "cat-culture" };
        const st = getStatus(a.id);
        const scoreHigh = (a.score || 0) >= 8 ? "high" : "";
        const bulletsHtml = (a.summary_bullets || [])
          .map((b) => `<li>${escapeHtml(b)}</li>`)
          .join("");
        const talkingHtml = (a.talking_points || [])
          .map((t) => `<li>${escapeHtml(t)}</li>`)
          .join("");
        const tagsHtml = (a.tags || [])
          .map((t) => `<span class="tag">#${escapeHtml(t)}</span>`)
          .join("");

        return `
          <article class="card ${st.pinned ? "is-pinned" : ""} ${st.done ? "is-done" : ""}" data-id="${escapeHtml(a.id)}">
            <div class="card-top">
              <div class="meta-left">
                <span class="badge ${meta.cls}">${meta.emoji} ${escapeHtml(a.category)}</span>
                <span class="source-meta">${escapeHtml(a.source_name)} · ${escapeHtml(formatThaiDate(a.published_at))}</span>
              </div>
              <span class="score-pill ${scoreHigh}">Score ${escapeHtml(a.score)}/10</span>
            </div>

            <h2 class="card-title">${escapeHtml(a.title_th)}</h2>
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
              <button class="btn ${st.pinned ? "btn-active-pin" : ""}" data-action="pin" type="button">
                ${st.pinned ? "⭐ ปักหมุดแล้ว" : "☆ ปักหมุดไลฟ์"}
              </button>
              <button class="btn ${st.done ? "btn-active-done" : ""}" data-action="done" type="button">
                ${st.done ? "✅ ทำแล้ว" : "ทำแล้ว"}
              </button>
              <button class="btn" data-action="hide" type="button">
                ${st.hidden ? "เลิกซ่อน" : "ซ่อน"}
              </button>
              <button class="btn btn-primary" data-action="copy" type="button">
                คัดลอก Prompt ไป AGY
              </button>
              <a class="btn" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
                อ่านต้นฉบับ ↗
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    el.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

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
    el.upResultsCount.textContent = `แสดง ${items.length} จาก ${allUpcoming.length} รายการ`;

    if (!items.length) {
      el.upcomingList.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบเกมตามเงื่อนไขที่เลือก ลองเปลี่ยนตัวกรองหรือล้างคำค้นหาครับ</p>
        </div>
      `;
      return;
    }

    el.upcomingList.innerHTML = items
      .map((i) => {
        const meta = CHANNEL_META[i.channel] || { emoji: "🎲", cls: "cat-release" };
        const st = getUpcomingStatus(i.id);
        return `
          <article class="card ${st.pinned ? "is-pinned" : ""}" data-id="${escapeHtml(i.id)}">
            <div class="card-top">
              <div class="meta-left">
                <span class="badge ${meta.cls}">${meta.emoji} ${escapeHtml(i.channel)}</span>
                <span class="source-meta">${escapeHtml(i.source_name)} · ${escapeHtml(formatThaiDate(i.published_at))}</span>
              </div>
            </div>
            <h2 class="card-title">${escapeHtml(i.title)}</h2>
            ${i.snippet ? `<p class="up-snippet">${escapeHtml(i.snippet)}</p>` : ""}
            <div class="card-actions">
              <button class="btn ${st.pinned ? "btn-active-pin" : ""}" data-action="pin" type="button">
                ${st.pinned ? "⭐ ติดตามแล้ว" : "☆ ติดตามเกมนี้"}
              </button>
              <button class="btn" data-action="hide" type="button">
                ${st.hidden ? "เลิกซ่อน" : "ซ่อน"}
              </button>
              <button class="btn btn-primary" data-action="copy" type="button">
                คัดลอก Prompt ไป AGY
              </button>
              <a class="btn" href="${escapeHtml(i.url)}" target="_blank" rel="noopener noreferrer">
                ดูรายละเอียด ↗
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setMode(mode) {
    currentMode = mode;
    const isNews = mode === "news";
    el.newsView.hidden = !isNews;
    el.upcomingView.hidden = isNews;
    el.modeNewsBtn.classList.toggle("active", isNews);
    el.modeUpcomingBtn.classList.toggle("active", !isNews);
    updateLastUpdatedBadge();
  }

  function bindEvents() {
    el.modeNewsBtn.addEventListener("click", () => setMode("news"));
    el.modeUpcomingBtn.addEventListener("click", () => setMode("upcoming"));

    el.upcomingChannelTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      el.upcomingChannelTabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      activeChannel = btn.dataset.channel;
      renderUpcoming();
    });

    [el.upSearchInput, el.upQueueFilter, el.upSourceFilter].forEach((node) => {
      node.addEventListener("input", renderUpcoming);
      node.addEventListener("change", renderUpcoming);
    });

    el.upResetFilters.addEventListener("click", () => {
      activeChannel = "ALL";
      el.upcomingChannelTabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.channel === "ALL"));
      el.upSearchInput.value = "";
      el.upQueueFilter.value = "ACTIVE";
      el.upSourceFilter.value = "ALL";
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
    el.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      el.categoryTabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });

    [el.searchInput, el.queueFilter, el.sourceFilter, el.minScoreFilter, el.sortSelect].forEach((node) => {
      node.addEventListener("input", render);
      node.addEventListener("change", render);
    });

    el.resetFilters.addEventListener("click", () => {
      activeCategory = "ALL";
      el.categoryTabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.category === "ALL"));
      el.searchInput.value = "";
      el.queueFilter.value = "ACTIVE";
      el.sourceFilter.value = "ALL";
      el.minScoreFilter.value = "0";
      el.sortSelect.value = "score";
      render();
    });

    el.articlesList.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const card = btn.closest(".card");
      const id = card?.dataset.id;
      const action = btn.dataset.action;
      if (!id) return;

      if (action === "pin") {
        toggleStatus(id, "pinned");
        showToast("อัปเดตสถานะปักหมุดแล้ว");
      } else if (action === "done") {
        toggleStatus(id, "done");
        showToast("อัปเดตสถานะทำคอนเทนต์แล้ว");
      } else if (action === "hide") {
        toggleStatus(id, "hidden");
        showToast("อัปเดตการซ่อนข่าวแล้ว");
      } else if (action === "copy") {
        const art = allArticles.find((a) => a.id === id);
        if (!art) return;
        const prompt = buildAgyPrompt(art);
        try {
          await navigator.clipboard.writeText(prompt);
          showToast("คัดลอก Prompt แล้ว! นำไปวางใน AGY ได้เลย");
        } catch {
          showToast("คัดลอกไม่สำเร็จ กรุณาอนุญาตสิทธิ์ Clipboard");
        }
      }
    });
  }

  async function init() {
    initTheme();
    bindEvents();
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
    } catch (err) {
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

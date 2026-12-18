(() => {
  const STORAGE_KEY = "bg_news_intel_state_v1";
  const THEME_KEY = "bg_news_intel_theme_v1";

  const CATEGORY_META = {
    "Hot Debate": { emoji: "🔥", cls: "cat-hot" },
    "Drama & Controversy": { emoji: "⚠️", cls: "cat-drama" },
    "Industry & Business": { emoji: "💰", cls: "cat-industry" },
    "New Release & Hype": { emoji: "🎲", cls: "cat-release" },
    "Design & Culture": { emoji: "🧠", cls: "cat-culture" },
  };

  let allArticles = [];
  let activeCategory = "ALL";
  let userState = loadState();

  const el = {
    lastUpdated: document.getElementById("lastUpdated"),
    themeToggle: document.getElementById("themeToggle"),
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
    toast: document.getElementById("toast"),
  };

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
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

  function bindEvents() {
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
      el.lastUpdated.textContent = data.updated_at
        ? `อัปเดตล่าสุด: ${formatThaiDate(data.updated_at)} น.`
        : "ยังไม่มีข้อมูลอัปเดต";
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
  }

  init();
})();

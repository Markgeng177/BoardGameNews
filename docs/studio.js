(() => {
  const AI_CONFIG_KEY = "bge_studio_ai_config_v1";
  const HISTORY_KEY = "bge_studio_history_v1";
  const CANVAS_W = 1080;
  const CANVAS_H = 1350;
  const ACCENT = "#95E449";

  const PILLARS = [
    { id: "news", label: "ข่าวเกม", targetMin: 30, targetMax: 35, targetMid: 32.5, color: "#7bc142" },
    { id: "poll", label: "คำถาม/โหวต", targetMin: 25, targetMax: 30, targetMid: 27.5, color: "#f59e0b" },
    { id: "store", label: "เรื่องร้าน O2O", targetMin: 20, targetMax: 25, targetMid: 22.5, color: "#3b82f6" },
    { id: "founder", label: "ตัวตนพี่มรรค", targetMin: 15, targetMax: 20, targetMid: 17.5, color: "#a855f7" },
  ];

  const BRANCHES = [
    { name: "หลังมอ มข.", detail: "U-Center (เปิดถึงเที่ยงคืน · โซน TCG)" },
    { name: "เซ็นทรัลขอนแก่น", detail: "ชั้น 5" },
    { name: "เซ็นทรัลโคราช", detail: "ชั้น 4 หน้า SF Cinema" },
    { name: "เซ็นทรัลอุดร", detail: "ชั้น 5" },
    { name: "เซ็นทรัลอยุธยา", detail: "ชั้น 2 ตรงข้าม SF Cinema" },
  ];

  const DEFAULT_STYLE_RULES = `คุณคือ "พี่มรรค" เจ้าของร้าน Board Game Everyday Cafe (เปิดมา 6 ปี มี 5 สาขา: หลังมอ มข., เซ็นทรัลขอนแก่น ชั้น 5, เซ็นทรัลโคราช ชั้น 4 หน้า SF, เซ็นทรัลอุดร ชั้น 5, เซ็นทรัลอยุธยา ชั้น 2 ตรงข้าม SF)
3 คีย์หลักของร้านที่มีครบทุกสาขา: มี GM สอนเล่นมือใหม่เล่นได้เลย / มีบอร์ดเกม 1,000+ เกม / มี Nintendo Switch

กติกาการออกแบบโพสต์สไตล์ Editorial 2027 (FB + IG 4:5):
1. ข้อความบนรูป (card_headline) ต้องสั้น กระแทกตา อ่านจบใน 2 วิ (2-3 บรรทัด รวมไม่เกิน 48 ตัวอักษร) และล้อมคำคีย์เวิร์ดสำคัญ 1 ช่วงด้วย [[...]] เพื่อไฮไลต์สีเขียวไผ่ เช่น:
   Richard Garfield เสนอ
   [[“เลิกใช้คะแนนรวม”]]
   บน BGG ถาวร
2. ซับพาดหัว (card_subhook) เป็นประโยคสรุปคมๆ แค่ 1 ประโยค (ไม่เกิน 95 ตัวอักษร) ห้ามใส่เป็นรายการ 1-2-3 บนรูป
3. เนื้อหาสรุป 3 ประเด็นให้ไปอยู่ในแคปชันหลัก (caption) แทน ด้วยน้ำเสียงเป็นกันเอง จริงใจ เหมือนพี่มรรคคุยกับเพื่อนคอเกม
4. ปิดแคปชันด้วยคำถามปลายเปิดชวนคอมเมนต์ (ห้าม Engagement Bait แนว 'กด 1') + หยอด CTA 5 สาขาแบบเนียนๆ เฉพาะเวลาเข้ากับเรื่อง
5. ห้ามใส่ URL/ลิงก์นอกในแคปชันหลักเด็ดขาด ให้ใส่ไว้ใน first_comment แทน
6. ถ้าเป็นเสาตัวตนพี่มรรค (founder) ให้ลงท้ายด้วย "— มรรค"`;

  const state = {
    pillar: "news",
    sourceItem: null,
    photoImg: null,
    insetImg: null,
    logoImg: null,
    grainPattern: null,
    pasteTarget: "main", // "main" | "inset"
    sourceImageTarget: "main", // "main" | "inset"
    selectedSourceImgUrl: "",
    aiConfig: loadAiConfig(),
    history: loadHistory(),
    isGenerating: false,
    isGeneratingImage: false,
  };

  const el = {
    ratioBars: document.getElementById("ratioBars"),
    ratioTotalPill: document.getElementById("ratioTotalPill"),
    ratioSuggestion: document.getElementById("ratioSuggestion"),
    ratioHistoryToggle: document.getElementById("ratioHistoryToggle"),
    ratioHistoryBox: document.getElementById("ratioHistoryBox"),

    pillarTabs: document.getElementById("studioPillarTabs"),
    newsPickerWrap: document.getElementById("studioNewsPickerWrap"),
    newsSelect: document.getElementById("studioNewsSelect"),
    clearSourceBtn: document.getElementById("studioClearSource"),
    sourceInfo: document.getElementById("studioSourceInfo"),
    topicInput: document.getElementById("studioTopicInput"),

    aiSettingsToggle: document.getElementById("aiSettingsToggle"),
    aiSettingsBox: document.getElementById("aiSettingsBox"),
    aiApiKeyInput: document.getElementById("aiApiKeyInput"),
    aiKeyVisibilityBtn: document.getElementById("aiKeyVisibilityBtn"),
    aiModelSelect: document.getElementById("aiModelSelect"),
    aiStyleRulesInput: document.getElementById("aiStyleRulesInput"),
    aiFewShotInput: document.getElementById("aiFewShotInput"),
    aiSaveSettingsBtn: document.getElementById("aiSaveSettingsBtn"),
    aiResetStyleBtn: document.getElementById("aiResetStyleBtn"),
    aiExportStyleBtn: document.getElementById("aiExportStyleBtn"),
    aiImportStyleInput: document.getElementById("aiImportStyleInput"),
    aiGenerateBtn: document.getElementById("aiGenerateBtn"),
    aiCopyManualPromptBtn: document.getElementById("aiCopyManualPromptBtn"),
    aiRefineInput: document.getElementById("aiRefineInput"),
    aiRefineBtn: document.getElementById("aiRefineBtn"),
    aiStatusMsg: document.getElementById("aiStatusMsg"),

    cardEditorPanel: document.getElementById("studioCardEditorPanel"),
    photoDropZone: document.getElementById("photoDropZone"),
    cardPhotoInput: document.getElementById("cardPhotoInput"),
    photoDropLabel: document.getElementById("photoDropLabel"),
    cardPhotoClearBtn: document.getElementById("cardPhotoClearBtn"),
    sourceImagesWrap: document.getElementById("sourceImagesWrap"),
    sourceImagesGallery: document.getElementById("sourceImagesGallery"),
    srcTargetMainBtn: document.getElementById("srcTargetMainBtn"),
    srcTargetInsetBtn: document.getElementById("srcTargetInsetBtn"),
    sourceImageNotice: document.getElementById("sourceImageNotice"),
    aiFindImagesBtn: document.getElementById("aiFindImagesBtn"),
    openGoogleImgBtn: document.getElementById("openGoogleImgBtn"),
    openBggImgBtn: document.getElementById("openBggImgBtn"),
    aiGenImageBtn: document.getElementById("aiGenImageBtn"),
    copyImgPromptBtn: document.getElementById("copyImgPromptBtn"),
    cardImagePromptInput: document.getElementById("cardImagePromptInput"),
    imgSearchChips: document.getElementById("imgSearchChips"),
    imgGenStatus: document.getElementById("imgGenStatus"),
    photoAdjustRow: document.getElementById("photoAdjustRow"),
    photoZoomRange: document.getElementById("photoZoomRange"),
    photoOffsetYRange: document.getElementById("photoOffsetYRange"),

    cardInsetGroup: document.getElementById("cardInsetGroup"),
    insetDropZone: document.getElementById("insetDropZone"),
    cardInsetInput: document.getElementById("cardInsetInput"),
    insetDropLabel: document.getElementById("insetDropLabel"),
    cardInsetClearBtn: document.getElementById("cardInsetClearBtn"),
    cardInsetLabelInput: document.getElementById("cardInsetLabelInput"),
    cardInsetShapeSelect: document.getElementById("cardInsetShapeSelect"),

    cardHeadlineInput: document.getElementById("cardHeadlineInput"),
    cardSubhookGroup: document.getElementById("cardSubhookGroup"),
    cardSubhookInput: document.getElementById("cardSubhookInput"),
    cardPollOptionsGroup: document.getElementById("cardPollOptionsGroup"),
    cardPollOptionsInput: document.getElementById("cardPollOptionsInput"),
    cardFontScaleRange: document.getElementById("cardFontScaleRange"),
    cardScrimRange: document.getElementById("cardScrimRange"),
    cardShowFooterCheck: document.getElementById("cardShowFooterCheck"),
    cardGrainCheck: document.getElementById("cardGrainCheck"),

    captionInput: document.getElementById("studioCaptionInput"),
    firstCommentInput: document.getElementById("studioFirstCommentInput"),
    copyCaptionBtn: document.getElementById("copyCaptionBtn"),
    copyFirstCommentBtn: document.getElementById("copyFirstCommentBtn"),
    logPostBtn: document.getElementById("studioLogPostBtn"),

    canvasPreviewBox: document.getElementById("canvasPreviewBox"),
    organicPreviewBox: document.getElementById("organicPreviewBox"),
    organicPhotoPreview: document.getElementById("organicPhotoPreview"),
    organicPhotoInput: document.getElementById("organicPhotoInput"),
    canvas: document.getElementById("studioCanvas"),
    downloadPngBtn: document.getElementById("downloadPngBtn"),
  };

  if (!el.canvas) return;
  const ctx = el.canvas.getContext("2d");

  function toast(msg) {
    if (window.BGNewsBridge && typeof window.BGNewsBridge.showToast === "function") {
      window.BGNewsBridge.showToast(msg);
    }
  }

  function loadAiConfig() {
    const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.0-flash"]);
    try {
      const saved = JSON.parse(localStorage.getItem(AI_CONFIG_KEY) || "{}");
      const rawModel = saved.model || "gemini-3.5-flash-lite";
      const model = DEPRECATED_MODELS.has(rawModel) ? "gemini-3.5-flash-lite" : rawModel;
      return {
        apiKey: saved.apiKey || "",
        model,
        styleRules: saved.styleRules || DEFAULT_STYLE_RULES,
        fewShotExamples: saved.fewShotExamples || "",
      };
    } catch {
      return {
        apiKey: "",
        model: "gemini-3.5-flash-lite",
        styleRules: DEFAULT_STYLE_RULES,
        fewShotExamples: "",
      };
    }
  }

  function saveAiConfig() {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(state.aiConfig));
  }

  function loadHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  /* =====================================================
     ASSETS: LOGO & PROCEDURAL FILM GRAIN
     ===================================================== */
  function loadLogo() {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      state.logoImg = img;
      renderCanvas();
    };
    img.src = "assets/bge-logo.png?v=20261226";
  }

  function initFilmGrain() {
    const gc = document.createElement("canvas");
    gc.width = 180;
    gc.height = 180;
    const gctx = gc.getContext("2d");
    const imgData = gctx.createImageData(180, 180);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 16; // subtle tactile grain
    }
    gctx.putImageData(imgData, 0, 0);
    state.grainPattern = ctx.createPattern(gc, "repeat");
  }

  /* =====================================================
     THAI-AWARE WRAPPING + [[HIGHLIGHT]] PARSER
     ===================================================== */
  const thaiSegmenter =
    typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter("th", { granularity: "word" })
      : null;

  function segmentText(text) {
    if (!text) return [];
    if (thaiSegmenter) {
      return [...thaiSegmenter.segment(text)].map((s) => s.segment);
    }
    return text.split(/(\s+)/);
  }

  function wrapPlainLines(context, text, maxWidth, maxLines = 3) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const lines = [];
    let truncated = false;

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const tokens = segmentText(paragraphs[pIdx].trim());
      if (!tokens.length) continue;
      let current = "";
      for (const token of tokens) {
        const test = current ? current + token : token.trimStart();
        if (context.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          if (current) lines.push(current.trimEnd());
          if (lines.length >= maxLines) {
            truncated = true;
            current = "";
            break;
          }
          current = token.trimStart();
        }
      }
      if (current) {
        if (lines.length < maxLines) lines.push(current.trimEnd());
        else truncated = true;
      }
      if (lines.length >= maxLines && pIdx < paragraphs.length - 1) {
        truncated = true;
        break;
      }
    }
    if (truncated && lines.length > 0) {
      let last = lines[lines.length - 1];
      while (last.length > 1 && context.measureText(last + "…").width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[lines.length - 1] = last + "…";
    }
    return lines;
  }

  // Parses "text [[highlighted]] text" into rich wrapped lines of [{ text, highlight }]
  function wrapRichLines(context, rawText, maxWidth, maxLines = 4) {
    const paragraphs = String(rawText || "").split(/\r?\n/);
    const lines = [];

    for (const para of paragraphs) {
      if (!para.trim()) continue;
      // Split into styled chunks
      const chunks = [];
      const rx = /\[\[([\s\S]*?)\]\]/g;
      let lastIdx = 0;
      let match;
      while ((match = rx.exec(para)) !== null) {
        if (match.index > lastIdx) {
          chunks.push({ text: para.slice(lastIdx, match.index), highlight: false });
        }
        chunks.push({ text: match[1], highlight: true });
        lastIdx = rx.lastIndex;
      }
      if (lastIdx < para.length) {
        chunks.push({ text: para.slice(lastIdx), highlight: false });
      }

      // Segment each chunk into Thai word tokens preserving highlight flag
      const tokens = [];
      for (const ch of chunks) {
        for (const seg of segmentText(ch.text)) {
          tokens.push({ text: seg, highlight: ch.highlight });
        }
      }

      let lineTokens = [];
      let lineWidth = 0;

      for (const tok of tokens) {
        const cleanText = lineTokens.length === 0 ? tok.text.trimStart() : tok.text;
        if (!cleanText) continue;
        const w = context.measureText(cleanText).width;
        if (lineWidth + w <= maxWidth || lineTokens.length === 0) {
          lineTokens.push({ text: cleanText, highlight: tok.highlight });
          lineWidth += w;
        } else {
          lines.push(lineTokens);
          if (lines.length >= maxLines) break;
          const nextText = tok.text.trimStart();
          lineTokens = nextText ? [{ text: nextText, highlight: tok.highlight }] : [];
          lineWidth = nextText ? context.measureText(nextText).width : 0;
        }
      }
      if (lineTokens.length && lines.length < maxLines) {
        lines.push(lineTokens);
      }
      if (lines.length >= maxLines) break;
    }

    return lines.slice(0, maxLines);
  }

  function drawRichLine(tokens, x, y, align = "left") {
    const totalW = tokens.reduce((acc, t) => acc + ctx.measureText(t.text).width, 0);
    let drawX = align === "center" ? x - totalW / 2 : x;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (const tok of tokens) {
      ctx.fillStyle = tok.highlight ? ACCENT : "#FFFFFF";
      ctx.fillText(tok.text, drawX, y);
      drawX += ctx.measureText(tok.text).width;
    }
  }

  /* =====================================================
     CANVAS PRIMITIVES (STYLE A — EDITORIAL 2027)
     ===================================================== */
  function roundRectPath(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  function drawFullBleedBackdrop() {
    if (state.photoImg) {
      const img = state.photoImg;
      const zoom = Number(el.photoZoomRange.value || 1);
      const offsetPct = Number(el.photoOffsetYRange.value || 0) / 100;
      const imgRatio = img.width / img.height;
      const boxRatio = CANVAS_W / CANVAS_H;

      let drawW, drawH;
      if (imgRatio > boxRatio) {
        drawH = CANVAS_H * zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = CANVAS_W * zoom;
        drawH = drawW / imgRatio;
      }
      const dx = (CANVAS_W - drawW) / 2;
      const maxShiftY = Math.max(120, (drawH - CANVAS_H) / 2 + 120);
      const dy = (CANVAS_H - drawH) / 2 + offsetPct * maxShiftY;

      ctx.fillStyle = "#0A0D10";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      // Moody Editorial Obsidian Studio Backdrop (when no image yet)
      const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      bg.addColorStop(0, "#12171B");
      bg.addColorStop(0.55, "#0D1215");
      bg.addColorStop(1, "#080B0E");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle architectural ambient glow
      const g1 = ctx.createRadialGradient(CANVAS_W * 0.72, CANVAS_H * 0.28, 20, CANVAS_W * 0.72, CANVAS_H * 0.28, 480);
      g1.addColorStop(0, "rgba(149, 228, 73, 0.16)");
      g1.addColorStop(0.6, "rgba(65, 130, 42, 0.06)");
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const g2 = ctx.createRadialGradient(CANVAS_W * 0.24, CANVAS_H * 0.36, 10, CANVAS_W * 0.24, CANVAS_H * 0.36, 380);
      g2.addColorStop(0, "rgba(217, 119, 6, 0.10)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Tasteful subtle geometric hex grid in upper visual space
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
      ctx.lineWidth = 1.5;
      const r = 64;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 12; col++) {
          const cx = col * dx + 30;
          const cy = row * dy + (col % 2 ? dy / 2 : 0) + 120;
          if (cy > 820) continue;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i;
            const px = cx + r * 0.88 * Math.cos(ang);
            const py = cy + r * 0.88 * Math.sin(ang);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Top scrim for masthead legibility
    const topScrim = ctx.createLinearGradient(0, 0, 0, 230);
    topScrim.addColorStop(0, "rgba(8, 11, 14, 0.78)");
    topScrim.addColorStop(1, "rgba(8, 11, 14, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, CANVAS_W, 230);

    // Cinematic lower-third scrim (adjustable)
    const s = Number(el.cardScrimRange.value || 1);
    const botScrim = ctx.createLinearGradient(0, CANVAS_H * 0.34, 0, CANVAS_H);
    botScrim.addColorStop(0, "rgba(10, 13, 16, 0)");
    botScrim.addColorStop(0.32, `rgba(10, 13, 16, ${Math.min(0.85, 0.48 * s)})`);
    botScrim.addColorStop(0.62, `rgba(10, 13, 16, ${Math.min(0.97, 0.90 * s)})`);
    botScrim.addColorStop(1, "rgba(9, 12, 15, 0.99)");
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, CANVAS_H * 0.34, CANVAS_W, CANVAS_H * 0.66);

    // Subtle film grain overlay
    if (el.cardGrainCheck.checked && state.grainPattern) {
      ctx.save();
      ctx.fillStyle = state.grainPattern;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.restore();
    }
  }

  function drawPandaEmblem(cx, cy, radius) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = Math.max(2.5, radius * 0.09);
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
    ctx.clip();

    if (state.logoImg) {
      const box = radius * 1.68;
      const ratio = state.logoImg.width / state.logoImg.height;
      let dw = box;
      let dh = box;
      if (ratio > 1) dh = box / ratio;
      else dw = box * ratio;
      ctx.drawImage(state.logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = "#141A15";
      ctx.font = `800 ${Math.round(radius * 0.55)}px "Prompt", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BGE", cx, cy + 1);
    }
    ctx.restore();
  }

  // Ultra-clean top masthead: Bigger Panda emblem + "Board Game Everyday NEWS" (per user spec)
  function drawMasthead(showNewsSuffix = true) {
    const padX = 64;
    const topY = 46;
    const emblemR = 38;

    drawPandaEmblem(padX + emblemR, topY + emblemR, emblemR);

    const textX = padX + emblemR * 2 + 22;
    const textY = topY + emblemR;
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 32px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    const mainTitle = "Board Game Everyday";
    ctx.fillText(mainTitle, textX, textY + 1);

    if (showNewsSuffix) {
      const wMain = ctx.measureText(mainTitle).width;
      ctx.fillStyle = ACCENT;
      ctx.font = `800 32px "Prompt", sans-serif`;
      ctx.fillText("NEWS", textX + wMain + 14, textY + 1);
    }
    ctx.restore();

    // Thin editorial hairline below masthead
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.fillRect(padX, topY + emblemR * 2 + 20, CANVAS_W - padX * 2, 1.5);
    ctx.restore();
  }

  // Ultra-clean 2-line bottom strip: larger, highly legible on mobile
  function drawBottomStrip() {
    if (!el.cardShowFooterCheck.checked) return 56;
    const padX = 64;
    const maxW = CANVAS_W - padX * 2;
    const lineY = CANVAS_H - 134;

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(padX, lineY, maxW, 1.5);

    const line1 = "ร้านบอร์ดเกม Board Game Everyday 5 สาขา";
    const line2 = "หลังมอ มข. · เซ็นทรัลขอนแก่น · เซ็นทรัลโคราช · เซ็นทรัลอุดร · เซ็นทรัลอยุธยา";

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 26px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(line1, padX, lineY + 20);

    let subSize = 23.5;
    while (subSize > 17) {
      ctx.font = `500 ${subSize}px "IBM Plex Sans Thai", sans-serif`;
      if (ctx.measureText(line2).width <= maxW) break;
      subSize -= 0.5;
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.80)";
    ctx.fillText(line2, padX, lineY + 58);
    ctx.restore();

    return 158;
  }

  // Optional Subject Inset / Portrait Bubble (e.g. Richard Garfield or Box Art)
  function drawInsetPortrait(x, bottomY) {
    if (!state.insetImg) return 0;
    const size = 128;
    const topY = bottomY - size;
    const shape = el.cardInsetShapeSelect.value || "circle";
    const label = el.cardInsetLabelInput.value.trim();

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;

    // Frame clip
    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(x + size / 2, topY + size / 2, size / 2, 0, Math.PI * 2);
    } else {
      roundRectPath(ctx, x, topY, size, size, 24);
    }
    ctx.fillStyle = "#11161A";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(x + size / 2, topY + size / 2, size / 2 - 2, 0, Math.PI * 2);
    } else {
      roundRectPath(ctx, x + 2, topY + 2, size - 4, size - 4, 22);
    }
    ctx.clip();

    // Cover crop inset image
    const img = state.insetImg;
    const ir = img.width / img.height;
    let dw = size;
    let dh = size;
    if (ir > 1) dw = size * ir;
    else dh = size / ir;
    ctx.drawImage(img, x + (size - dw) / 2, topY + (size - dh) / 2, dw, dh);
    ctx.restore();

    // Crisp bamboo green border ring
    ctx.save();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 3.5;
    if (shape === "circle") {
      ctx.beginPath();
      ctx.arc(x + size / 2, topY + size / 2, size / 2 - 1.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRectPath(ctx, x + 1.5, topY + 1.5, size - 3, size - 3, 23);
      ctx.stroke();
    }

    // Optional frosted name pill beside the portrait
    if (label) {
      ctx.font = `600 22px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const tw = ctx.measureText(label).width;
      const pillW = tw + 36;
      const pillH = 48;
      const px = x + size + 18;
      const py = topY + (size - pillH) / 2;

      roundRectPath(ctx, px, py, pillW, pillH, 999);
      ctx.fillStyle = "rgba(15, 22, 18, 0.78)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(149, 228, 73, 0.5)";
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, px + 18, py + pillH / 2 + 1);
    }
    ctx.restore();

    return size + 24;
  }

  /* =====================================================
     PILLAR 1: NEWS EDITORIAL COVER (STYLE A)
     ===================================================== */
  function renderNewsStyleA() {
    drawFullBleedBackdrop();
    drawMasthead(true);
    const footerH = drawBottomStrip();

    const padX = 64;
    const innerW = CANVAS_W - padX * 2;
    const fontScale = Number(el.cardFontScaleRange.value || 1);

    // Measure subhook first (bottom-up layout so text anchors cleanly in lower third!)
    const subText = el.cardSubhookInput.value.trim();
    const subSize = 30;
    const subLineH = 44;
    ctx.font = `500 ${subSize}px "IBM Plex Sans Thai", sans-serif`;
    const subLines = subText ? wrapPlainLines(ctx, subText, innerW - 20, 2) : [];
    const subBlockH = subLines.length ? subLines.length * subLineH : 0;

    // Measure rich headline
    const rawHead = el.cardHeadlineInput.value.trim() || "Richard Garfield เสนอ\n[[“เลิกใช้คะแนนรวม”]]\nบน BGG ถาวร";
    const headSize = Math.round(72 * fontScale);
    const headLineH = Math.round(headSize * 1.17);
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    const headLines = wrapRichLines(ctx, rawHead, innerW, 4);
    const headBlockH = headLines.length * headLineH;

    const gapHeadToSub = subLines.length ? 22 : 0;
    const bottomAnchorY = CANVAS_H - footerH - 18;
    const subStartY = bottomAnchorY - subBlockH;
    const headStartY = subStartY - gapHeadToSub - headBlockH;

    // Draw optional Inset Portrait right above headline
    if (state.insetImg) {
      drawInsetPortrait(padX, headStartY - 22);
    }

    // Draw Headline with crisp shadow
    ctx.save();
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    headLines.forEach((lineTokens, idx) => {
      drawRichLine(lineTokens, padX, headStartY + idx * headLineH, "left");
    });
    ctx.restore();

    // Draw single-sentence subhook
    if (subLines.length) {
      ctx.save();
      ctx.font = `500 ${subSize}px "IBM Plex Sans Thai", sans-serif`;
      ctx.fillStyle = "rgba(236, 242, 238, 0.88)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      subLines.forEach((line, idx) => {
        ctx.fillText(line, padX, subStartY + idx * subLineH);
      });
      ctx.restore();
    }
  }

  /* =====================================================
     PILLAR 2: EDITORIAL POLL / QUESTION (STYLE A)
     ===================================================== */
  function renderPollStyleA() {
    drawFullBleedBackdrop();
    drawMasthead(false);
    const footerH = drawBottomStrip();

    const padX = 64;
    const innerW = CANVAS_W - padX * 2;
    const fontScale = Number(el.cardFontScaleRange.value || 1);

    // Subtle giant "?" watermark when no photo
    if (!state.photoImg) {
      ctx.save();
      ctx.fillStyle = "rgba(149, 228, 73, 0.06)";
      ctx.font = `800 540px "Prompt", sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("?", CANVAS_W - 20, CANVAS_H - footerH + 40);
      ctx.restore();
    }

    const options = el.cardPollOptionsInput.value
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    const rawHead = el.cardHeadlineInput.value.trim() || "มารยาทบนโต๊ะบอร์ดเกมข้อไหน\nที่[[รับไม่ได้ที่สุด]]?";
    const headSize = Math.round((options.length ? 64 : 74) * fontScale);
    const headLineH = Math.round(headSize * 1.2);
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    const headLines = wrapRichLines(ctx, rawHead, innerW, 4);

    const subText = el.cardSubhookInput.value.trim();
    ctx.font = `500 28px "IBM Plex Sans Thai", sans-serif`;
    const subLines = subText ? wrapPlainLines(ctx, subText, innerW - 40, 2) : [];

    const headH = headLines.length * headLineH;
    const subH = subLines.length ? subLines.length * 40 + 18 : 0;
    const optH = options.length ? options.length * 98 + 26 : 0;
    const totalH = headH + subH + optH;

    const topSafe = 170;
    const botSafe = CANVAS_H - footerH - 36;
    let y = state.photoImg
      ? botSafe - totalH
      : topSafe + Math.max(20, (botSafe - topSafe - totalH) / 2);

    if (state.insetImg) {
      drawInsetPortrait(padX, y - 22);
    }

    // Headline
    ctx.save();
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    headLines.forEach((lineTokens, idx) => {
      drawRichLine(lineTokens, padX, y + idx * headLineH, "left");
    });
    ctx.restore();
    y += headH;

    if (subLines.length) {
      y += 18;
      ctx.save();
      ctx.font = `500 28px "IBM Plex Sans Thai", sans-serif`;
      ctx.fillStyle = "rgba(236, 242, 238, 0.85)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      subLines.forEach((l, i) => ctx.fillText(l, padX, y + i * 40));
      ctx.restore();
      y += subLines.length * 40;
    }

    if (options.length) {
      y += 30;
      const letters = ["A", "B", "C"];
      options.forEach((opt, idx) => {
        const pillH = 82;
        ctx.save();
        roundRectPath(ctx, padX, y, innerW, pillH, 20);
        ctx.fillStyle = "rgba(18, 25, 22, 0.82)";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(149, 228, 73, 0.42)";
        ctx.stroke();

        // Letter badge
        const cx = padX + 42;
        const cy = y + pillH / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();

        ctx.fillStyle = "#0E160A";
        ctx.font = `800 22px "Prompt", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(letters[idx] || String(idx + 1), cx, cy + 1);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `600 29px "IBM Plex Sans Thai", sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const clipped = wrapPlainLines(ctx, opt, innerW - 108, 1)[0] || opt;
        ctx.fillText(clipped, padX + 82, cy + 1);
        ctx.restore();

        y += pillH + 16;
      });
    }
  }

  /* =====================================================
     PILLAR 3: STORE PROMO O2O 5 BRANCHES (STYLE A)
     ===================================================== */
  function renderStoreStyleA() {
    drawFullBleedBackdrop();
    drawMasthead(false);

    const padX = 64;
    const innerW = CANVAS_W - padX * 2;
    const fontScale = Number(el.cardFontScaleRange.value || 1);

    const rawHead = el.cardHeadlineInput.value.trim() || "อยากลองเล่นจริงก่อนซื้อ?\nแวะมาได้ทั้ง [[5 สาขา]]";
    const headSize = Math.round(62 * fontScale);
    const headLineH = Math.round(headSize * 1.18);
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    const headLines = wrapRichLines(ctx, rawHead, innerW, 3);

    const subText = el.cardSubhookInput.value.trim() || "มือใหม่ไม่เคยเล่นก็มาได้เลย มี GM คอยแนะนำทุกโต๊ะ!";
    ctx.font = `500 27px "IBM Plex Sans Thai", sans-serif`;
    const subLines = wrapPlainLines(ctx, subText, innerW, 2);

    // Anchor branch grid cleanly at bottom
    const colGap = 14;
    const colW = (innerW - colGap) / 2;
    const rowH = 84;
    const gridH = rowH * 3 + 14 * 2;
    const gridTop = CANVAS_H - 56 - gridH;

    // 3 Core Pillars strip right above grid
    const chipH = 54;
    const chipTop = gridTop - chipH - 22;

    // Headline + Subhook right above chips
    const subH = subLines.length * 38;
    const subTop = chipTop - subH - 22;
    const headTop = subTop - headLines.length * headLineH - 14;

    if (state.insetImg) {
      drawInsetPortrait(padX, headTop - 22);
    }

    // Headline
    ctx.save();
    ctx.font = `800 ${headSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    headLines.forEach((lineTokens, idx) => {
      drawRichLine(lineTokens, padX, headTop + idx * headLineH, "left");
    });
    ctx.restore();

    // Subhook
    ctx.save();
    ctx.font = `500 27px "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = "rgba(236, 242, 238, 0.88)";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    subLines.forEach((l, i) => ctx.fillText(l, padX, subTop + i * 38));
    ctx.restore();

    // 3 Core Feature Chips
    const features = ["มี GM สอนเล่นมือใหม่", "1,000+ บอร์ดเกม", "Nintendo Switch"];
    const chipGap = 12;
    const chipW = (innerW - chipGap * 2) / 3;
    features.forEach((feat, i) => {
      const cx = padX + i * (chipW + chipGap);
      ctx.save();
      roundRectPath(ctx, cx, chipTop, chipW, chipH, 14);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.fillStyle = "#0E160A";
      ctx.font = `700 21px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(feat, cx + chipW / 2, chipTop + chipH / 2 + 1);
      ctx.restore();
    });

    // 5 Branches Glass Grid
    BRANCHES.forEach((br, idx) => {
      const isLast = idx === 4;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = isLast ? padX : padX + col * (colW + colGap);
      const bw = isLast ? innerW : colW;
      const by = gridTop + row * (rowH + 14);

      ctx.save();
      roundRectPath(ctx, bx, by, bw, rowH, 18);
      ctx.fillStyle = "rgba(18, 25, 22, 0.82)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bx + 26, by + rowH / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = ACCENT;
      ctx.fill();

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 23px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      ctx.fillText(br.name, bx + 44, by + 15);

      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.font = `500 18px "IBM Plex Sans Thai", sans-serif`;
      ctx.fillText(br.detail, bx + 44, by + 48);
      ctx.restore();
    });
  }

  function renderCanvas() {
    if (state.pillar === "founder") return;
    if (state.pillar === "store") renderStoreStyleA();
    else if (state.pillar === "poll") renderPollStyleA();
    else renderNewsStyleA();
  }

  /* =====================================================
     PILLAR SWITCH & SOURCE LOADING
     ===================================================== */
  function setPillar(pillar) {
    state.pillar = pillar;
    el.pillarTabs.querySelectorAll(".pillar-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.pillar === pillar);
    });

    const isFounder = pillar === "founder";
    el.newsPickerWrap.hidden = pillar !== "news";
    el.cardEditorPanel.hidden = isFounder;
    el.canvasPreviewBox.hidden = isFounder;
    el.organicPreviewBox.hidden = !isFounder;
    el.cardPollOptionsGroup.hidden = pillar !== "poll";
    renderCanvas();
  }

  function refreshNewsList() {
    if (!window.BGNewsBridge) return;
    const articles = (window.BGNewsBridge.getArticles() || []).filter((a) => (a.score || 0) >= 7);
    el.newsSelect.innerHTML =
      `<option value="">— เลือกข่าวพร้อมโพสต์ (Score ≥ 7 · ${articles.length} ข่าว) —</option>` +
      articles
        .slice(0, 120)
        .map((a) => {
          const cnt = Array.isArray(a.image_urls) ? a.image_urls.filter(Boolean).length : a.image_url || a.ai_image ? 1 : 0;
          const imgMark = cnt ? `🖼${cnt > 1 ? cnt : ""} ` : "";
          return `<option value="${escapeHtml(a.id)}">[${a.score}/10] ${imgMark}${escapeHtml(a.title_th)} (${escapeHtml(a.source_name)})</option>`;
        })
        .join("");
  }

  function tryLoadExternalImage(url, target = "main") {
    el.sourceImageNotice.hidden = true;
    if (!url) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (target === "inset") {
        state.insetImg = img;
        el.insetDropLabel.textContent = `โหลดรูปเล็กจากข่าวแล้ว (${img.width}×${img.height})`;
        el.cardInsetClearBtn.hidden = false;
        toast("ใส่รูปข่าวเป็นรูปเล็ก (Inset) แล้ว!");
      } else {
        state.photoImg = img;
        el.photoDropLabel.textContent = `โหลดภาพจากข่าวแล้ว (${img.width}×${img.height})`;
        el.cardPhotoClearBtn.hidden = false;
        el.photoAdjustRow.hidden = false;
        el.photoZoomRange.value = "1";
        el.photoOffsetYRange.value = "0";
        toast("ใส่ภาพจากข่าวเป็นภาพหลักแล้ว!");
      }
      renderCanvas();
    };
    img.onerror = () => {
      el.sourceImageNotice.hidden = false;
      el.sourceImageNotice.innerHTML = `<span>เว็บต้นทางติด CORS — กดเปิดรูปนี้แล้วคลิกขวา Copy Image กลับมาวาง (Cmd+V) ได้เลย</span><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">เปิดรูปนี้ ↗</a>`;
    };
    img.src = url;
  }

  function renderSourceImagesGallery(urls) {
    const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
    state.selectedSourceImgUrl = "";
    if (!list.length || !el.sourceImagesWrap || !el.sourceImagesGallery) {
      if (el.sourceImagesWrap) el.sourceImagesWrap.hidden = true;
      return;
    }
    el.sourceImagesWrap.hidden = false;
    el.sourceImagesGallery.innerHTML = list
      .map(
        (u, idx) => `
          <button class="src-thumb-btn" data-src-img="${escapeHtml(u)}" type="button" title="คลิกเพื่อใช้รูปที่ ${idx + 1}">
            <img src="${escapeHtml(u)}" alt="รูปข่าวที่ ${idx + 1}" loading="lazy" referrerpolicy="no-referrer" />
          </button>
        `
      )
      .join("");

    // Hide broken thumbnails automatically
    el.sourceImagesGallery.querySelectorAll("img").forEach((imgEl) => {
      imgEl.addEventListener("error", () => {
        const btn = imgEl.closest(".src-thumb-btn");
        if (btn) btn.remove();
        if (!el.sourceImagesGallery.children.length) {
          el.sourceImagesWrap.hidden = true;
        }
      });
    });
  }

  function loadArticle(article) {
    if (!article) return;
    state.sourceItem = article;
    setPillar("news");
    el.newsSelect.value = article.id;
    el.sourceInfo.hidden = false;
    el.sourceInfo.innerHTML = `โหลดจาก: <strong>${escapeHtml(article.source_name)}</strong> (Score ${article.score}/10) · <a href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">เปิดต้นฉบับเพื่อดู/ก๊อปรูป ↗</a>`;

    el.topicInput.value = `${article.title_th} (${article.original_title || ""})`;
    el.cardHeadlineInput.value = article.title_th || "";
    el.cardSubhookInput.value = (article.summary_bullets || [])[0] || article.score_reason || "";
    el.firstCommentInput.value = `อ่านข่าวต้นฉบับเพิ่มเติมได้ที่นี่ครับ 👉 ${article.url}`;
    el.cardImagePromptInput.value = buildDefaultImagePrompt(article.original_title || article.title_th);
    updateQuickImageSearchLinks(article.original_title || (article.tags || []).slice(0, 2).join(" ") || article.title_th);

    const talking = (article.talking_points || [])[0] || "เพื่อนๆ คิดยังไงกับเรื่องนี้ครับ คอมเมนต์คุยกันหน่อย!";
    el.captionInput.value = [
      article.title_th,
      "",
      ...(article.summary_bullets || []).slice(0, 3).map((b) => `• ${b}`),
      "",
      talking,
      "",
      "อยากมานั่งเมาท์หรือลองเล่นบอร์ดเกมกว่า 1,000+ เกม แวะมาเจอกันได้ที่ร้านบอร์ดเกม Board Game Everyday ทั้ง 5 สาขานะครับ (มี GM สอนเล่นมือใหม่ + Nintendo Switch ครบทุกสาขา)",
    ].join("\n");

    // Collect all available source images (image_urls + image_url + ai_image)
    const allImgs = [];
    if (article.ai_image) allImgs.push(article.ai_image);
    if (Array.isArray(article.image_urls)) {
      article.image_urls.forEach((u) => {
        if (u && !allImgs.includes(u)) allImgs.push(u);
      });
    }
    if (article.image_url && !allImgs.includes(article.image_url)) {
      allImgs.push(article.image_url);
    }

    renderSourceImagesGallery(allImgs);
    if (allImgs.length) {
      tryLoadExternalImage(allImgs[0], "main");
    } else {
      el.sourceImageNotice.hidden = true;
    }

    renderCanvas();
    toast("โหลดข่าวเข้า Studio แล้ว! เลือกรูปจากข่าวหรือกด 'ให้ AI คิดพาดหัว + แคปชัน' ได้เลย");
  }

  function loadUpcoming(item) {
    if (!item) return;
    state.sourceItem = item;
    setPillar("news");
    el.sourceInfo.hidden = false;
    el.sourceInfo.innerHTML = `โหลดเกมใหม่จาก: <strong>${escapeHtml(item.source_name)}</strong> · <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">เปิดหน้าเกมเพื่อก๊อปรูป ↗</a>`;

    el.topicInput.value = `เกมออกใหม่: ${item.title} — ${item.snippet || ""}`;
    el.cardHeadlineInput.value = `เกมใหม่น่าจับตา\n[[${item.title}]]`;
    el.cardSubhookInput.value = item.snippet ? item.snippet.slice(0, 110) : "กดปุ่ม 'ให้ AI คิดพาดหัว + แคปชัน' เพื่อสรุปเป็นภาษาไทย";
    el.cardImagePromptInput.value = buildDefaultImagePrompt(item.title);
    el.firstCommentInput.value = `ดูรายละเอียดเกมเพิ่มเติมได้ที่นี่ครับ 👉 ${item.url}`;
    renderCanvas();
    toast("โหลดเกมใหม่เข้า Studio แล้ว!");
  }

  function updateQuickImageSearchLinks(query) {
    const q = String(query || "board game").trim();
    if (el.openGoogleImgBtn) {
      el.openGoogleImgBtn.href = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`;
    }
    if (el.openBggImgBtn) {
      el.openBggImgBtn.href = `https://boardgamegeek.com/geeksearch.php?action=search&objecttype=boardgame&q=${encodeURIComponent(q)}`;
    }
  }

  async function askAiForImageQueries() {
    const key = state.aiConfig.apiKey.trim();
    const rawContext = [
      state.sourceItem?.original_title || "",
      state.sourceItem?.title_th || "",
      (state.sourceItem?.tags || []).join(", "),
      el.topicInput.value.trim(),
      el.cardHeadlineInput.value.replace(/\[\[|\]\]/g, "").trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    // Fallback heuristic if no API key
    const fallback = [];
    if (state.sourceItem?.tags?.length) fallback.push(state.sourceItem.tags.slice(0, 2).join(" "));
    if (state.sourceItem?.original_title) {
      fallback.push(state.sourceItem.original_title.replace(/[^\w\s-]/g, " ").split(/\s+/).slice(0, 4).join(" "));
    }
    if (!fallback.length && rawContext) fallback.push(rawContext.slice(0, 40));
    fallback.push("board game tabletop");

    if (!key) return fallback;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        state.aiConfig.model
      )}:generateContent?key=${encodeURIComponent(key)}`;
      const prompt = `Given this board game news context: "${rawContext}"
Return ONLY a JSON array of 3 short English image search queries (2-4 words each) for Wikimedia Commons to find the most relevant real photos (e.g. a famous designer/person mentioned, a specific board game name, or a fitting tabletop board game photo).
Example: ["Richard Garfield", "Magic The Gathering cards", "board game dice"]`;
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, responseMimeType: "application/json" },
        }),
      });
      if (!resp.ok) return fallback;
      const data = await resp.json();
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const cleaned = txt.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
      const arr = JSON.parse(cleaned);
      if (Array.isArray(arr) && arr.length) {
        return arr.map((s) => String(s || "").trim()).filter(Boolean).slice(0, 3);
      }
    } catch {
      // fall through
    }
    return fallback;
  }

  async function searchWikipediaExactImages(queries, limit = 6) {
    const urls = [];
    for (const q of queries) {
      if (urls.length >= limit) break;
      try {
        // 1) Exact title / redirect lookup first (super accurate for people & famous games)
        const exactUrl =
          `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(q)}` +
          `&redirects=1&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
        const r1 = await fetch(exactUrl);
        if (r1.ok) {
          const d1 = await r1.json();
          for (const p of Object.values(d1?.query?.pages || {})) {
            const src = p?.thumbnail?.source;
            if (src && !urls.includes(src)) urls.push(src);
          }
        }
        // 2) Top 2 strict search hits only if still short
        if (urls.length < limit) {
          const searchUrl =
            `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}` +
            `&gsrlimit=2&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
          const r2 = await fetch(searchUrl);
          if (r2.ok) {
            const d2 = await r2.json();
            const qLow = q.toLowerCase();
            for (const p of Object.values(d2?.query?.pages || {})) {
              const titleLow = String(p.title || "").toLowerCase();
              // Require at least one meaningful word match in title to avoid irrelevant hits
              const qWords = qLow.split(/\s+/).filter((w) => w.length > 2);
              const matched = qWords.some((w) => titleLow.includes(w));
              const src = p?.thumbnail?.source;
              if (matched && src && !urls.includes(src)) urls.push(src);
              if (urls.length >= limit) break;
            }
          }
        }
      } catch {
        // continue
      }
    }
    return urls.slice(0, limit);
  }

  function renderSmartSearchChips(queries) {
    if (!el.imgSearchChips) return;
    if (!queries.length) {
      el.imgSearchChips.hidden = true;
      return;
    }
    el.imgSearchChips.hidden = false;
    el.imgSearchChips.innerHTML = queries
      .map(
        (q) =>
          `<a class="chip-btn" style="text-decoration:none;" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
            q
          )}" target="_blank" rel="noopener noreferrer">🔍 Google: ${escapeHtml(q)} ↗</a>`
      )
      .join("");
  }

  async function findRelevantImages() {
    if (!el.aiFindImagesBtn) return;
    el.aiFindImagesBtn.disabled = true;
    const setStatus = (msg) => {
      if (el.imgGenStatus) {
        el.imgGenStatus.hidden = false;
        el.imgGenStatus.textContent = msg;
      }
    };
    setStatus("กำลังให้ AI คิดคำค้นที่แม่นที่สุดและหารูปตรงเรื่อง...");

    try {
      const typed = el.cardImagePromptInput.value.trim();
      let queries = [];
      if (typed && typed.length <= 60 && !/Editorial magazine cover/i.test(typed)) {
        queries = [typed];
      } else {
        queries = await askAiForImageQueries();
      }

      if (queries.length) {
        updateQuickImageSearchLinks(queries[0]);
        renderSmartSearchChips(queries);
      }

      const found = await searchWikipediaExactImages(queries, 6);

      if (!found.length) {
        setStatus(`รูปบอร์ดเกมใหม่ๆ มักไม่มีบน Wikipedia — กดปุ่ม 🔍 Google ด้านบนที่ AI คิดคำค้นให้แล้ว คลิกขวา Copy Image กลับมา Cmd+V ได้เลยครับ (เร็วสุดและตรง 100%)`);
        toast("กดปุ่ม 🔍 Google ที่ AI คิดคำค้นให้ด้านล่างได้เลยครับ");
        return;
      }

      renderSourceImagesGallery(found);
      el.sourceImageNotice.hidden = true;
      setStatus(`พบ ${found.length} รูปตรงเรื่องจาก Wikipedia (${queries.join(" · ")}) — หรือกดปุ่ม 🔍 Google ด้านบนเพื่อเลือกรูปเกมสวยๆ แล้ว Cmd+V วางได้เลย`);
      toast(`พบ ${found.length} รูปตรงเรื่อง + สร้างปุ่มค้น Google ให้แล้ว!`);
    } catch (err) {
      setStatus(`ค้นหารูปไม่สำเร็จ: ${err.message}`);
      toast("ค้นหารูปไม่สำเร็จ");
    } finally {
      el.aiFindImagesBtn.disabled = false;
    }
  }

  function buildDefaultImagePrompt(subject) {
    return `Editorial magazine cover still-life photography representing "${subject}", tabletop board game aesthetic with tactile wooden meeples, matte dice, and subtle dramatic studio rim lighting on a dark matte charcoal slate surface, 35mm film grain, keep the bottom 40% dark and uncluttered for headline typography, strictly NO text, NO letters, NO numbers, NO logos`;
  }

  /* =====================================================
     GEMINI AI — TEXT (BYOK) + EDITORIAL IMAGE GEN (BYOK)
     ===================================================== */
  function buildAiPrompt(refineInstruction = "") {
    const pillarMap = {
      news: "ข่าวเกม (Style A Editorial Cover 4:5: พาดหัวสั้น 2-3 บรรทัด + ไฮไลต์ [[คำสำคัญ]] + ซับสั้น 1 ประโยค + แคปชันเต็ม + คอมเมนต์แรก)",
      poll: "คำถาม / โหวต (Style A Editorial Poll 4:5: คำถามสั้นโดนใจ + ไฮไลต์ [[คำสำคัญ]] + ตัวเลือก A/B ถ้าเหมาะ + แคปชันชวนคุย)",
      store: "โพสต์เรื่องร้าน O2O 5 สาขา (Style A Editorial Store 4:5: พาดหัวชวนแวะร้าน + ไฮไลต์ [[คำสำคัญ]] + ซับสั้น 1 ประโยค + แคปชัน)",
      founder: "ตัวตนพี่มรรค (Organic 100% ไม่ครอบ Template รูป — เน้นแคปชันเล่าเรื่องจริงใจลงท้าย '— มรรค')",
    };

    const sourceBlock = state.sourceItem
      ? `ข้อมูลข่าว/เกมอ้างอิง:
- หัวข้อ: ${state.sourceItem.title_th || state.sourceItem.title}
- ต้นฉบับ: ${state.sourceItem.original_title || "-"}
- แหล่งที่มา: ${state.sourceItem.source_name || "-"} (${state.sourceItem.url || ""})
- สรุปเดิม: ${(state.sourceItem.summary_bullets || [state.sourceItem.snippet || ""]).join(" | ")}
- มุมชวนคุยเดิม: ${(state.sourceItem.talking_points || []).join(" | ")}`
      : `หัวข้อ/บรีฟจากพี่มรรค: ${el.topicInput.value.trim() || el.cardHeadlineInput.value.trim() || "(ช่วยคิดไอเดียที่น่าสนใจให้ 1 โพสต์ตามเสาหลักนี้)"}`;

    const fewShotBlock = state.aiConfig.fewShotExamples.trim()
      ? `\nตัวอย่างโพสต์ที่พี่มรรคชอบ (เลียนแบบจังหวะภาษา การเว้นวรรค และโทนนี้):\n${state.aiConfig.fewShotExamples.trim()}\n`
      : "";

    const refineBlock = refineInstruction
      ? `\nคำสั่งปรับแก้เพิ่มเติมจากร่างเดิม: "${refineInstruction}"
ร่างเดิมปัจจุบัน:
- card_headline: ${el.cardHeadlineInput.value}
- card_subhook: ${el.cardSubhookInput.value}
- caption: ${el.captionInput.value}
- first_comment: ${el.firstCommentInput.value}\n`
      : "";

    return `${state.aiConfig.styleRules.trim()}
${fewShotBlock}
เสาหลักของโพสต์นี้: ${pillarMap[state.pillar]}
${sourceBlock}
${refineBlock}
จงตอบกลับเป็น JSON Object เพียงก้อนเดียวเท่านั้น (ห้ามมีข้อความอื่นนอก JSON) ตามโครงสร้างนี้:
{
  "card_headline": "พาดหัวสั้นกระแทกตา 2-3 บรรทัด (ใช้ \\n ขึ้นบรรทัดใหม่ให้สวย และครอบคำไฮไลต์สีเขียว 1 ช่วงด้วย [[...]] รวมไม่เกิน 48 ตัวอักษร)",
  "card_subhook": "ประโยคสรุปคมๆ แค่ 1 ประโยค (ไม่เกิน 95 ตัวอักษร ห้ามเป็นรายการข้อๆ)",
  "poll_options": ["ตัวเลือก A (เฉพาะเสา poll ถ้าเหมาะกับการโหวต ไม่งั้นเว้น array ว่าง [])", "ตัวเลือก B"],
  "image_prompt": "English editorial magazine photography prompt for this topic, dark moody charcoal tabletop with subtle board game elements, uncluttered dark lower 40% for typography, strictly NO text, NO letters, NO numbers, NO logos",
  "inset_label": "ชื่อบุคคลหรือชื่อเกมสั้นๆ เผื่อพี่มรรคใส่รูปเล็ก (ถ้าไม่มีให้ใส่ค่าว่าง)",
  "caption": "แคปชันหลักพร้อมโพสต์ลง FB + IG (สรุปครบ 3 ประเด็น + คำถามปลายเปิด + CTA 5 สาขาเนียนๆ ห้ามมี URL เด็ดขาด!)",
  "first_comment": "ข้อความสำหรับแปะในคอมเมนต์แรก (ใส่ลิงก์ที่มาถ้ามี หรือพิกัด 5 สาขา)"
}`;
  }

  function extractJson(text) {
    const cleaned = String(text || "")
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("AI ไม่ได้ส่ง JSON กลับมา");
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  async function callGemini(refineInstruction = "") {
    if (state.isGenerating) return;
    const key = state.aiConfig.apiKey.trim();
    if (!key) {
      el.aiSettingsBox.hidden = false;
      el.aiApiKeyInput.focus();
      toast("กรุณาใส่ Gemini API Key ในช่องตั้งค่าก่อนครับ (เก็บเฉพาะในเครื่องนี้)");
      return;
    }

    state.isGenerating = true;
    el.aiGenerateBtn.disabled = true;
    el.aiRefineBtn.disabled = true;
    el.aiStatusMsg.hidden = false;
    el.aiStatusMsg.textContent = refineInstruction
      ? `กำลังให้ ${state.aiConfig.model} เกลาโพสต์ตามคำสั่ง...`
      : `กำลังให้ ${state.aiConfig.model} คิดพาดหัว Editorial + แคปชันโทนพี่มรรค...`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        state.aiConfig.model
      )}:generateContent?key=${encodeURIComponent(key)}`;

      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildAiPrompt(refineInstruction) }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${resp.status}`);
      }

      const data = await resp.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = extractJson(rawText);

      if (parsed.card_headline) el.cardHeadlineInput.value = parsed.card_headline;
      if (typeof parsed.card_subhook === "string") el.cardSubhookInput.value = parsed.card_subhook;
      if (Array.isArray(parsed.poll_options) && parsed.poll_options.length) {
        el.cardPollOptionsInput.value = parsed.poll_options.slice(0, 3).join("\n");
      }
      if (parsed.image_prompt) el.cardImagePromptInput.value = parsed.image_prompt;
      if (parsed.inset_label && !el.cardInsetLabelInput.value.trim()) {
        el.cardInsetLabelInput.value = parsed.inset_label;
      }
      if (parsed.caption) el.captionInput.value = parsed.caption;
      if (parsed.first_comment) el.firstCommentInput.value = parsed.first_comment;

      renderCanvas();
      el.aiStatusMsg.textContent = "เสร็จเรียบร้อย! แก้ข้อความ, วางรูป/เจนภาพประกอบ แล้วกดดาวน์โหลด .PNG ได้เลยครับ";
      toast("AI คิดพาดหัว Editorial + แคปชันเรียบร้อย!");
    } catch (err) {
      el.aiStatusMsg.textContent = `เกิดข้อผิดพลาด: ${err.message}`;
      toast(`เรียก Gemini ไม่สำเร็จ: ${err.message}`);
    } finally {
      state.isGenerating = false;
      el.aiGenerateBtn.disabled = false;
      el.aiRefineBtn.disabled = false;
    }
  }

  async function discoverImageModels(key) {
    try {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`);
      if (!resp.ok) return [];
      const data = await resp.json();
      const models = Array.isArray(data.models) ? data.models : [];
      return models
        .map((m) => ({
          id: String(m.name || "").replace(/^models\//, ""),
          methods: Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [],
        }))
        .filter((m) => /image|imagen/i.test(m.id));
    } catch {
      return [];
    }
  }

  async function generateEditorialImage() {
    if (state.isGeneratingImage) return;
    const key = state.aiConfig.apiKey.trim();
    if (!key) {
      el.aiSettingsBox.hidden = false;
      el.aiApiKeyInput.focus();
      toast("กรุณาใส่ Gemini API Key ก่อนกดเจนภาพครับ");
      return;
    }

    const basePrompt =
      el.cardImagePromptInput.value.trim() ||
      buildDefaultImagePrompt(el.topicInput.value.trim() || el.cardHeadlineInput.value.replace(/\[\[|\]\]/g, "").trim() || "modern board game hobby");
    const prompt = `Vertical 4:5 portrait magazine cover photograph. ${basePrompt}`;

    const setImgStatus = (msg) => {
      if (el.imgGenStatus) {
        el.imgGenStatus.hidden = false;
        el.imgGenStatus.textContent = msg;
      }
      el.aiStatusMsg.hidden = false;
      el.aiStatusMsg.textContent = msg;
    };

    const applyDataUrl = (dataUrl, modelLabel) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          state.photoImg = img;
          el.photoDropLabel.textContent = `เจนภาพด้วย ${modelLabel} แล้ว (${img.width}×${img.height})`;
          el.cardPhotoClearBtn.hidden = false;
          el.photoAdjustRow.hidden = false;
          el.photoZoomRange.value = "1";
          el.photoOffsetYRange.value = "0";
          el.sourceImageNotice.hidden = true;
          renderCanvas();
          resolve();
        };
        img.onerror = reject;
        img.src = dataUrl;
      });

    state.isGeneratingImage = true;
    el.aiGenImageBtn.disabled = true;
    setImgStatus("กำลังค้นหาโมเดลเจนภาพที่เปิดใช้งานในคีย์ของคุณ...");

    const errors = [];

    try {
      const discovered = await discoverImageModels(key);
      const candidates = discovered.length
        ? discovered
        : [
            { id: "gemini-3.1-flash-image-preview", methods: ["generateContent"] },
            { id: "gemini-2.5-flash-image", methods: ["generateContent"] },
            { id: "imagen-3.0-generate-002", methods: ["predict"] },
          ];

      for (const m of candidates) {
        setImgStatus(`กำลังเจนภาพด้วย ${m.id}...`);
        try {
          if (m.methods.includes("predict") || /^imagen/i.test(m.id)) {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.id)}:predict?key=${encodeURIComponent(key)}`;
            const resp = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                instances: [{ prompt }],
                parameters: { sampleCount: 1, aspectRatio: "3:4" },
              }),
            });
            if (!resp.ok) {
              const errObj = await resp.json().catch(() => ({}));
              errors.push(`${m.id}: ${errObj?.error?.message || `HTTP ${resp.status}`}`);
              continue;
            }
            const data = await resp.json();
            const pred = data?.predictions?.[0];
            const b64 = pred?.bytesBase64Encoded;
            if (!b64) {
              errors.push(`${m.id}: ไม่มีข้อมูลภาพตอบกลับ`);
              continue;
            }
            await applyDataUrl(`data:${pred.mimeType || "image/png"};base64,${b64}`, m.id);
            setImgStatus(`เจนภาพ Editorial สำเร็จ (${m.id})! ปรับซูม/ตำแหน่งแล้วดาวน์โหลด .PNG ได้เลยครับ`);
            toast("เจนภาพประกอบ Editorial เรียบร้อย!");
            return;
          }

          if (m.methods.includes("generateContent")) {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.id)}:generateContent?key=${encodeURIComponent(key)}`;
            const resp = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  responseModalities: ["TEXT", "IMAGE"],
                },
              }),
            });
            if (!resp.ok) {
              const errObj = await resp.json().catch(() => ({}));
              errors.push(`${m.id}: ${errObj?.error?.message || `HTTP ${resp.status}`}`);
              continue;
            }
            const data = await resp.json();
            const parts = data?.candidates?.[0]?.content?.parts || [];
            const imgPart = parts.find((p) => (p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data));
            if (!imgPart) {
              errors.push(`${m.id}: ไม่พบข้อมูลภาพในคำตอบ`);
              continue;
            }
            const inline = imgPart.inlineData || imgPart.inline_data;
            const mime = inline.mimeType || inline.mime_type || "image/png";
            await applyDataUrl(`data:${mime};base64,${inline.data}`, m.id);
            setImgStatus(`เจนภาพ Editorial สำเร็จ (${m.id})! ปรับซูม/ตำแหน่งแล้วดาวน์โหลด .PNG ได้เลยครับ`);
            toast("เจนภาพประกอบ Editorial เรียบร้อย!");
            return;
          }
        } catch (innerErr) {
          errors.push(`${m.id}: ${innerErr.message}`);
        }
      }

      const summary = errors.slice(0, 2).join(" | ") || "ไม่พบโมเดลเจนภาพที่เปิดใช้งานในคีย์นี้";
      const isQuota = /quota|billing|limit:\s*0|429|billed/i.test(errors.join(" "));
      const hint = isQuota
        ? " — คีย์ Gemini Free Tier ไม่รวมโควต้าเจนภาพผ่าน API (กด 'คัดลอก Prompt เจนรูป' ไปเจนฟรีใน Gemini App หรือแชทนี้ แล้ว Cmd+V กลับมาวางได้ทันทีครับ)"
        : "";
      throw new Error(summary + hint);
    } catch (err) {
      setImgStatus(`เจนภาพไม่สำเร็จ: ${err.message}`);
      toast("เจนภาพไม่สำเร็จ (ดูสาเหตุใต้ช่อง Prompt เจนรูป)");
    } finally {
      state.isGeneratingImage = false;
      el.aiGenImageBtn.disabled = false;
    }
  }

  /* =====================================================
     4-PILLAR RATIO TRACKER
     ===================================================== */
  function renderTracker() {
    const total = state.history.length;
    el.ratioTotalPill.textContent = `${total} โพสต์`;

    const counts = { news: 0, poll: 0, store: 0, founder: 0 };
    state.history.forEach((h) => {
      if (counts[h.pillar] !== undefined) counts[h.pillar] += 1;
    });

    el.ratioBars.innerHTML = PILLARS.map((p) => {
      const cnt = counts[p.id] || 0;
      const pct = total ? Math.round((cnt / total) * 100) : 0;
      const fillPct = Math.min(100, Math.round((pct / Math.max(p.targetMax, 1)) * 100));
      return `
        <div class="ratio-item">
          <div class="ratio-item-top">
            <strong>${p.label}</strong>
            <span>${pct}% (${cnt})</span>
          </div>
          <div class="ratio-track">
            <div class="ratio-fill" style="width:${fillPct}%;background:${p.color};"></div>
          </div>
          <div class="ratio-target">เป้า ${p.targetMin}–${p.targetMax}%</div>
        </div>
      `;
    }).join("");

    if (!total) {
      el.ratioSuggestion.textContent = "ยังไม่มีประวัติโพสต์ — แนะนำเริ่มจากเสาข่าวเกม หรือคำถามชวนคุยครับ";
    } else {
      let best = PILLARS[0];
      let maxDeficit = -999;
      PILLARS.forEach((p) => {
        const pct = (counts[p.id] / total) * 100;
        const deficit = p.targetMid - pct;
        if (deficit > maxDeficit) {
          maxDeficit = deficit;
          best = p;
        }
      });
      el.ratioSuggestion.textContent = `โพสต์ถัดไปแนะนำเสา "${best.label}" เพื่อให้บาลานซ์ใกล้เป้า 4 เสาหลักครับ`;
    }

    if (!state.history.length) {
      el.ratioHistoryBox.innerHTML = `<p class="studio-muted">ยังไม่มีประวัติการบันทึกโพสต์</p>`;
    } else {
      el.ratioHistoryBox.innerHTML = state.history
        .slice(0, 30)
        .map((item) => {
          const p = PILLARS.find((x) => x.id === item.pillar) || PILLARS[0];
          const dt = new Date(item.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
          return `
            <div class="ratio-history-row">
              <span><strong>[${p.label}]</strong> ${escapeHtml(item.title)}</span>
              <span style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <small class="studio-muted">${dt}</small>
                <button class="btn btn-subtle" data-del-history="${item.id}" type="button" style="padding:2px 8px;font-size:0.72rem;">ลบ</button>
              </span>
            </div>
          `;
        })
        .join("");
    }
  }

  /* =====================================================
     PHOTO & INSET FILE LOADERS
     ===================================================== */
  function loadMainPhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (state.pillar === "founder") {
        el.organicPhotoPreview.innerHTML = `<img src="${e.target.result}" alt="Organic preview" /><input id="organicPhotoInput" type="file" accept="image/*" hidden />`;
        el.organicPhotoInput = document.getElementById("organicPhotoInput");
        el.organicPhotoInput.addEventListener("change", (ev) => loadMainPhotoFile(ev.target.files?.[0]));
        toast("แสดงพรีวิวรูป Organic แล้ว (ไม่มีการครอบ Template)");
        return;
      }
      const img = new Image();
      img.onload = () => {
        state.photoImg = img;
        el.photoDropLabel.textContent = `ใส่ภาพหลักแล้ว (${img.width}×${img.height})`;
        el.cardPhotoClearBtn.hidden = false;
        el.photoAdjustRow.hidden = false;
        el.photoZoomRange.value = "1";
        el.photoOffsetYRange.value = "0";
        el.sourceImageNotice.hidden = true;
        renderCanvas();
        toast("ใส่ภาพหลักเต็มใบแล้ว!");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function loadInsetPhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.insetImg = img;
        el.insetDropLabel.textContent = `ใส่รูปบุคคล/กล่องเกมแล้ว (${img.width}×${img.height})`;
        el.cardInsetClearBtn.hidden = false;
        renderCanvas();
        toast("ใส่รูปบุคคล / กล่องเกมเล็กแล้ว!");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function downloadPng() {
    renderCanvas();
    const link = document.createElement("a");
    const cleanHead = (el.cardHeadlineInput.value || state.pillar).replace(/\[\[|\]\]/g, "").trim();
    const slug = cleanHead
      .slice(0, 28)
      .replace(/[^\u0E00-\u0E7Fa-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const stamp = new Date().toISOString().slice(0, 10);
    link.download = `BGE-${state.pillar}-${stamp}-${slug || "post"}.png`;
    link.href = el.canvas.toDataURL("image/png");
    link.click();
    toast("ดาวน์โหลดภาพ 1080×1350 (.PNG) เรียบร้อย!");
  }

  /* =====================================================
     EVENT BINDINGS
     ===================================================== */
  function syncAiSettingsUI() {
    el.aiApiKeyInput.value = state.aiConfig.apiKey;
    el.aiModelSelect.value = state.aiConfig.model;
    el.aiStyleRulesInput.value = state.aiConfig.styleRules;
    el.aiFewShotInput.value = state.aiConfig.fewShotExamples;
  }

  function bindEvents() {
    el.pillarTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".pillar-btn");
      if (!btn) return;
      setPillar(btn.dataset.pillar);
    });

    el.newsSelect.addEventListener("change", () => {
      const id = el.newsSelect.value;
      if (!id || !window.BGNewsBridge) return;
      const art = (window.BGNewsBridge.getArticles() || []).find((a) => a.id === id);
      if (art) loadArticle(art);
    });

    el.clearSourceBtn.addEventListener("click", () => {
      state.sourceItem = null;
      el.newsSelect.value = "";
      el.sourceInfo.hidden = true;
      el.sourceImageNotice.hidden = true;
      if (el.sourceImagesWrap) el.sourceImagesWrap.hidden = true;
      el.topicInput.value = "";
      el.cardHeadlineInput.value = "";
      el.cardSubhookInput.value = "";
      el.cardImagePromptInput.value = "";
      el.captionInput.value = "";
      el.firstCommentInput.value = "";
      renderCanvas();
      toast("ล้างข้อมูลข่าวที่เลือกแล้ว");
    });

    // Live canvas controls
    [
      el.cardHeadlineInput,
      el.cardSubhookInput,
      el.cardPollOptionsInput,
      el.cardInsetLabelInput,
      el.cardInsetShapeSelect,
      el.photoZoomRange,
      el.photoOffsetYRange,
      el.cardFontScaleRange,
      el.cardScrimRange,
      el.cardShowFooterCheck,
      el.cardGrainCheck,
    ].forEach((node) => {
      if (!node) return;
      node.addEventListener("input", renderCanvas);
      node.addEventListener("change", renderCanvas);
    });

    // Main photo dropzone
    el.photoDropZone.addEventListener("focus", () => (state.pasteTarget = "main"));
    el.photoDropZone.addEventListener("click", (e) => {
      state.pasteTarget = "main";
      if (e.target === el.cardPhotoClearBtn) return;
      el.cardPhotoInput.click();
    });
    el.cardPhotoInput.addEventListener("change", (e) => loadMainPhotoFile(e.target.files?.[0]));
    el.cardPhotoClearBtn.addEventListener("click", () => {
      state.photoImg = null;
      el.cardPhotoInput.value = "";
      el.photoDropLabel.textContent = "คลิกเลือกรูป, ลากไฟล์มาวาง หรือกด Cmd+V";
      el.cardPhotoClearBtn.hidden = true;
      el.photoAdjustRow.hidden = true;
      renderCanvas();
    });
    el.photoDropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.photoDropZone.classList.add("is-dragover");
    });
    el.photoDropZone.addEventListener("dragleave", () => el.photoDropZone.classList.remove("is-dragover"));
    el.photoDropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.photoDropZone.classList.remove("is-dragover");
      loadMainPhotoFile(e.dataTransfer?.files?.[0]);
    });

    // Inset portrait dropzone
    el.insetDropZone.addEventListener("focus", () => (state.pasteTarget = "inset"));
    el.insetDropZone.addEventListener("click", (e) => {
      state.pasteTarget = "inset";
      if (e.target === el.cardInsetClearBtn) return;
      el.cardInsetInput.click();
    });
    el.cardInsetInput.addEventListener("change", (e) => loadInsetPhotoFile(e.target.files?.[0]));
    el.cardInsetClearBtn.addEventListener("click", () => {
      state.insetImg = null;
      el.cardInsetInput.value = "";
      el.insetDropLabel.textContent = "คลิก/ลากวางรูปบุคคล หรือโฟกัสช่องนี้แล้ว Cmd+V";
      el.cardInsetClearBtn.hidden = true;
      renderCanvas();
    });
    el.insetDropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.insetDropZone.classList.add("is-dragover");
    });
    el.insetDropZone.addEventListener("dragleave", () => el.insetDropZone.classList.remove("is-dragover"));
    el.insetDropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.insetDropZone.classList.remove("is-dragover");
      loadInsetPhotoFile(e.dataTransfer?.files?.[0]);
    });

    // Organic photo preview
    el.organicPhotoPreview.addEventListener("click", () => el.organicPhotoInput?.click());
    el.organicPhotoInput.addEventListener("change", (e) => loadMainPhotoFile(e.target.files?.[0]));

    // Smart Cmd+V paste (routes to Inset if inset zone is focused, else Main Photo)
    document.addEventListener("paste", (e) => {
      const studioView = document.getElementById("studioView");
      if (!studioView || studioView.hidden) return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const isInsetFocused = document.activeElement === el.insetDropZone || state.pasteTarget === "inset";
          if (isInsetFocused && state.pillar !== "founder") {
            loadInsetPhotoFile(item.getAsFile());
          } else {
            loadMainPhotoFile(item.getAsFile());
          }
          break;
        }
      }
    });

    // Source image gallery click & target toggle
    if (el.srcTargetMainBtn && el.srcTargetInsetBtn) {
      el.srcTargetMainBtn.addEventListener("click", () => {
        state.sourceImageTarget = "main";
        el.srcTargetMainBtn.classList.add("active");
        el.srcTargetInsetBtn.classList.remove("active");
      });
      el.srcTargetInsetBtn.addEventListener("click", () => {
        state.sourceImageTarget = "inset";
        el.srcTargetInsetBtn.classList.add("active");
        el.srcTargetMainBtn.classList.remove("active");
      });
    }
    if (el.sourceImagesGallery) {
      el.sourceImagesGallery.addEventListener("click", (e) => {
        const btn = e.target.closest(".src-thumb-btn");
        if (!btn) return;
        const url = btn.dataset.srcImg;
        el.sourceImagesGallery.querySelectorAll(".src-thumb-btn").forEach((b) => b.classList.toggle("is-selected", b === btn));
        state.selectedSourceImgUrl = url;
        tryLoadExternalImage(url, state.sourceImageTarget);
      });
    }

    // AI Smart Image Finder + AI Image Generator + Prompt Copy
    if (el.aiFindImagesBtn) {
      el.aiFindImagesBtn.addEventListener("click", findRelevantImages);
    }
    el.aiGenImageBtn.addEventListener("click", generateEditorialImage);
    el.copyImgPromptBtn.addEventListener("click", async () => {
      const p =
        el.cardImagePromptInput.value.trim() ||
        buildDefaultImagePrompt(el.topicInput.value.trim() || el.cardHeadlineInput.value.replace(/\[\[|\]\]/g, "").trim());
      try {
        await navigator.clipboard.writeText(p);
        toast("คัดลอก Prompt เจนภาพ Editorial แล้ว!");
      } catch {
        toast("คัดลอกไม่สำเร็จ");
      }
    });

    // AI Settings
    el.aiSettingsToggle.addEventListener("click", () => {
      el.aiSettingsBox.hidden = !el.aiSettingsBox.hidden;
    });
    el.aiKeyVisibilityBtn.addEventListener("click", () => {
      const isPass = el.aiApiKeyInput.type === "password";
      el.aiApiKeyInput.type = isPass ? "text" : "password";
      el.aiKeyVisibilityBtn.textContent = isPass ? "ซ่อน" : "แสดง";
    });
    el.aiSaveSettingsBtn.addEventListener("click", () => {
      state.aiConfig.apiKey = el.aiApiKeyInput.value.trim();
      state.aiConfig.model = el.aiModelSelect.value;
      state.aiConfig.styleRules = el.aiStyleRulesInput.value.trim() || DEFAULT_STYLE_RULES;
      state.aiConfig.fewShotExamples = el.aiFewShotInput.value;
      saveAiConfig();
      el.aiSettingsBox.hidden = true;
      toast("บันทึก API Key และสไตล์ AI ในเครื่องนี้เรียบร้อย!");
    });
    el.aiResetStyleBtn.addEventListener("click", () => {
      state.aiConfig.styleRules = DEFAULT_STYLE_RULES;
      state.aiConfig.fewShotExamples = "";
      saveAiConfig();
      syncAiSettingsUI();
      toast("รีเซ็ตสไตล์ AI เป็นค่าเริ่มต้นของ BGE แล้ว");
    });
    el.aiExportStyleBtn.addEventListener("click", () => {
      const payload = {
        model: state.aiConfig.model,
        styleRules: state.aiConfig.styleRules,
        fewShotExamples: state.aiConfig.fewShotExamples,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bge-ai-style.json";
      a.click();
      toast("Export ไฟล์สไตล์ AI เรียบร้อย (ไม่รวม API Key)");
    });
    el.aiImportStyleInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (parsed.styleRules) state.aiConfig.styleRules = parsed.styleRules;
          if (typeof parsed.fewShotExamples === "string") state.aiConfig.fewShotExamples = parsed.fewShotExamples;
          if (parsed.model) state.aiConfig.model = parsed.model;
          saveAiConfig();
          syncAiSettingsUI();
          toast("Import สไตล์ AI เรียบร้อย!");
        } catch {
          toast("ไฟล์ JSON ไม่ถูกต้อง");
        }
      };
      reader.readAsText(file);
    });

    // AI Text Generate & Refine
    el.aiGenerateBtn.addEventListener("click", () => callGemini(""));
    el.aiRefineBtn.addEventListener("click", () => {
      const inst = el.aiRefineInput.value.trim();
      if (!inst) {
        toast("พิมพ์คำสั่งที่อยากให้ AI เกลาเพิ่มก่อนครับ");
        return;
      }
      callGemini(inst);
    });
    document.querySelectorAll("[data-refine]").forEach((btn) => {
      btn.addEventListener("click", () => {
        el.aiRefineInput.value = btn.dataset.refine;
        callGemini(btn.dataset.refine);
      });
    });
    el.aiCopyManualPromptBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildAiPrompt(""));
        toast("คัดลอก Prompt สไตล์ BGE แล้ว!");
      } catch {
        toast("คัดลอกไม่สำเร็จ");
      }
    });

    // Copy caption & first comment
    el.copyCaptionBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(el.captionInput.value);
        toast("คัดลอกแคปชันหลักแล้ว!");
      } catch {
        toast("คัดลอกไม่สำเร็จ");
      }
    });
    el.copyFirstCommentBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(el.firstCommentInput.value);
        toast("คัดลอกคอมเมนต์แรกแล้ว!");
      } catch {
        toast("คัดลอกไม่สำเร็จ");
      }
    });

    el.downloadPngBtn.addEventListener("click", downloadPng);

    // 4-Pillar Tracker Log
    el.logPostBtn.addEventListener("click", () => {
      const title = (el.cardHeadlineInput.value || el.topicInput.value || el.captionInput.value || "โพสต์ใหม่")
        .replace(/\[\[|\]\]/g, "")
        .trim()
        .slice(0, 60);
      state.history.unshift({
        id: String(Date.now()),
        pillar: state.pillar,
        title,
        createdAt: new Date().toISOString(),
      });
      if (state.history.length > 200) state.history.length = 200;
      saveHistory();
      renderTracker();

      if (state.sourceItem && state.sourceItem.id && window.BGNewsBridge) {
        window.BGNewsBridge.markArticleDone(state.sourceItem.id);
      }
      toast("บันทึกโพสต์เข้าตัวเช็กสัดส่วน 4 เสาหลักแล้ว!");
    });

    el.ratioHistoryToggle.addEventListener("click", () => {
      el.ratioHistoryBox.hidden = !el.ratioHistoryBox.hidden;
    });
    el.ratioHistoryBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-history]");
      if (!btn) return;
      state.history = state.history.filter((h) => h.id !== btn.dataset.delHistory);
      saveHistory();
      renderTracker();
    });
  }

  /* =====================================================
     INIT
     ===================================================== */
  function init() {
    initFilmGrain();
    syncAiSettingsUI();
    bindEvents();
    renderTracker();
    loadLogo();
    setPillar("news");

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => renderCanvas());
    }

    window.BGEStudio = {
      loadArticle,
      loadUpcoming,
      refreshNewsList,
      onTabVisible: () => {
        refreshNewsList();
        renderCanvas();
      },
    };
  }

  init();
})();

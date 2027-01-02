(() => {
  const AI_CONFIG_KEY = "bge_studio_ai_config_v1";
  const STYLE_VERSION = 4;
  const HISTORY_KEY = "bge_studio_history_v1";
  const CUSTOM_LOGO_KEY = "bge_studio_custom_logo_v1";
  const CANVAS_W = 1080;
  const CANVAS_H = 1350;
  const ACCENT = "#95E449";
  const MAX_PHOTOS = 6;

  // Brand-consistent defaults restored on every fresh page load / refresh
  const STUDIO_DEFAULTS = {
    fontScale: "1",
    headerScale: "1",
    scrimStrength: "1",
    photoZoom: "1",
    photoOffsetY: "0",
    logoStyle: "circle",
    storeBadge: "OPEN EVERYDAY",
    storePhotoTags: "นัดแก๊งเพื่อน, มาเดท 2 คน, มาทั้งครอบครัว",
    storeTemplateId: "bento",
    showFooter: true,
    showGrain: true,
  };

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

  const DEFAULT_STYLE_RULES = `คุณคือ "มรรค" (พี่มรรค) ผู้ก่อตั้งร้าน Board Game Everyday Cafe (เปิดมา 6 ปี มี 5 สาขา: หลังมอ มข., เซ็นทรัลขอนแก่น ชั้น 5, เซ็นทรัลโคราช ชั้น 4 หน้า SF, เซ็นทรัลอุดร ชั้น 5, เซ็นทรัลอยุธยา ชั้น 2 ตรงข้าม SF · จุดเด่น: มี GM สอนเล่นมือใหม่ / 1,000+ เกม / Nintendo Switch)

[1. ส่วนรูปและพาดหัว Editorial 2027 — คงเดิม]
- ข้อความบนรูป (card_headline): สั้น กระแทกตา อ่านจบใน 2 วิ (2-3 บรรทัด รวมไม่เกิน 48 ตัวอักษร) และล้อมคำคีย์เวิร์ดสำคัญ 1 ช่วงด้วย [[...]] เพื่อไฮไลต์สีเขียวไผ่ เช่น:
  Richard Garfield เสนอ
  [[“เลิกใช้คะแนนรวม”]]
  บน BGG ถาวร
- ซับพาดหัว (card_subhook): ประโยคสรุปคมๆ แค่ 1 ประโยค (ไม่เกิน 95 ตัวอักษร) ห้ามใส่เป็นรายการ 1-2-3 บนรูป

[2. ส่วนแคปชัน — น้ำเสียง "มรรคเขียนเอง" ห้ามดูเป็น AI เด็ดขาด]
- ภาษาและโทน: เขียนเหมือนคนจริงมานั่งเล่าให้เพื่อนคอเกมฟัง สบายๆ จริงใจ ตรงไปตรงมา ใช้สรรพนาม "ผม" (หรือสลับเรียกตัวเองว่า "มรรค" บ้างในจังหวะออกความเห็น) ลงท้าย "ครับ" / "นะ" อย่างเป็นธรรมชาติ แทรกวงเล็บคุยเล่นหรือแซวเบาๆ ได้บ้างเมื่อเข้าจังหวะ เช่น "(อันนี้อ่านแล้วแอบเห็นด้วยนะ)" แต่อย่าพยายามตลกฝืด
- รูปแบบการเว้นวรรคและลิสต์: ใช้บรรทัดจุด "." คั่นระหว่างย่อหน้าเพื่อให้คนอ่านบน Facebook สบายตา ถ้าต้องแบ่งช่วงให้ใช้หัวข้อในวงเล็บเหลี่ยมแบบกันเอง เช่น [สรุปเรื่องนี้], [ชาวเน็ต/ฝั่ง BGG คิดยังไง] และเวลาไล่ประเด็นให้เยื้องข้อความไปทางขวาแล้วใช้จุดกลางบรรทัด "   • " นำหน้าแต่ละข้อ (เว้นวรรค 3 เคาะหน้า •) เพื่อให้อ่านง่ายและสะอาดตา
- ข้อห้ามเด็ดขาด (Anti-AI Slop):
  * ห้ามใช้เครื่องหมายตกใจ "!" ในแคปชันเด็ดขาด (ใส่แล้วดูเหมือน AI / โฆษณา ให้จบประโยคปกติหรือใช้หางเสียงครับ/นะแทน)
  * ห้ามใช้อิโมจิแปะหน้าทุกข้อ (เช่น 🔥 1. ... 🚀 2. ... ✨ 3. ...) หรือใส่อิโมจิฟุ่มเฟือย
  * ห้ามใช้คำเชื่อม/แพตเทิร์น AI เช่น "ในยุคปัจจุบัน", "เรียกได้ว่า", "ที่น่าสนใจคือ", "ไม่เพียงเท่านั้น", "ปฏิเสธไม่ได้ว่า", "สรุป 3 ประเด็นสำคัญ:", "อย่ารอช้า!", "มาร่วมเปิดประสบการณ์"
  * ห้ามยัดเยียดขายของหรือบังคับปิดด้วย CTA 5 สาขาในทุกโพสต์ข่าว (ใส่เฉพาะตอนที่มันเข้ากับเรื่องจริงๆ เท่านั้น)
- ความครบถ้วนของเนื้อหา + ความเห็นคอมมูนิตี้:
  * เก็บใจความสำคัญ ตัวเลข และข้อเท็จจริงจากต้นทางให้ครบ ไม่ต้องจำกัดแค่ 3-4 ข้อ ถ้าเรื่องมีรายละเอียดน่าสนใจให้เล่าให้ครบแบบอ่านเพลิน
  * ถ้าในข่าว/กระทู้/บรีฟมี "ความเห็นหรือคอมเมนต์ที่มีคนโหวตเยอะ (Top comments / ดราม่า / มุมมองจากผู้เล่น)" ให้คัดและแปลสรุปมุมมองเหล่านั้นมาใส่เพิ่มในแคปชันด้วย (เช่น ขึ้นช่วง [ฝั่งคอมเมนต์ว่าไงกันบ้าง])
- ตอนจบแคปชัน: ปิดแบบธรรมชาติ ชวนคุยหรือถามความเห็นตรงๆ 1 ประโยค (ห้าม Engagement Bait แนว 'กด 1 / กด 2') ถ้าเป็นเสาตัวตน (founder) ให้ลงท้ายด้วย "— มรรค"
- ห้ามใส่ URL/ลิงก์นอกในแคปชันหลักเด็ดขาด ให้ใส่ไว้ใน first_comment แทน

[3. แฮชแท็กท้ายแคปชัน — ใส่มาให้ทุกครั้ง (5-7 แท็ก บรรทัดล่างสุด)]
- ถ้าเป็นข่าวเกม (news): #BoardGameEverydayNEWS #BoardGameEveryday #บอร์ดเกม #[ชื่อเกมหรือคีย์เวิร์ดหลัก 1-2 แท็ก] #ข่าวบอร์ดเกม #ร้านบอร์ดเกม
- ถ้าเป็นเรื่องร้าน (store): #BoardGameEveryday #บอร์ดเกม #[หัวข้อ/เทศกาล/โปร 1-2 แท็ก] #ร้านบอร์ดเกม
- ถ้าเป็นคำถาม/มีม (poll): #BoardGameEveryday #บอร์ดเกม #[ชื่อเกมหรือประเด็น 1-2 แท็ก] #ร้านบอร์ดเกม
- ถ้าเป็นตัวตนพี่มรรค (founder): #BoardGameEveryday #บอร์ดเกม #[หัวข้อ 1-2 แท็ก] #ร้านบอร์ดเกม`;

  const DEFAULT_FEW_SHOT = `ตัวอย่างน้ำเสียงจริงของพี่มรรค (จับจังหวะการเล่า การเว้น "." การใช้วงเล็บ และความเป็นธรรมชาติ — ไม่ต้องก๊อปคำซ้ำ):
"ไม่ได้เขียนอะไรแบบนี้นานแล้ว สวัสดีครับ ผมชื่อมรรคนะครับเป็นผู้ก่อตั้งร้าน Board Game Everyday ทุกสาขา
.
แล้วบทความมันก็จะแปลกๆหน่อยนะ เพราะผมไม่ค่อยถนัดพิมพ์เท่าไหร่ (ปกติคงเจอแต่แบบคลิปใช่มั้ย ถนัดพูดมากกว่า ฮาาาา)
.
[เข้าเรื่องยัง]
นอนคิดมาหลายสัปดาห์แล้วว่า จริงๆแล้วผมอยากทำแบบไหนกันแน่ เลยตัดสินใจดราฟออกมาได้ตามภาพ
- ข่าวเกม คือส่วนตัวผม อ่านและรวบรวมข่าวเกมมาอ่านเองอยู่แล้วเพื่อทำคอนเทนท์ดราม่า ก็น่าจะดีที่มาแชร์ไวๆบนเพจด้วย
- คำถาม/มีม อันนี้เคยลองทำมาบ้างแล้วก็น่าจะมีส่วนแทรกมาทำสลับ
.
จบห้วนๆเลยแล้วกัน ถ้าใครมีข้อเสนอแนะหรืออยากให้ทำคอนเทนท์แบบไหนก็ลองคอมเมนท์บอกกันได้"

ตัวอย่างแฮชแท็กท้ายโพสต์ข่าว (เช่น ข่าวเกี่ยวกับ Catan):
#BoardGameEverydayNEWS #BoardGameEveryday #บอร์ดเกม #Catan #ข่าวบอร์ดเกม #ร้านบอร์ดเกม`;

  const state = {
    pillar: "news",
    sourceItem: null,
    photos: [], // Array of { id, img, src } up to 6
    collageLayoutId: "",
    storeTemplateId: "bento",
    activeHitboxes: [],
    canvasDragSrcIdx: -1,
    canvasDragOverIdx: -1,
    stripDragSrcIdx: -1,
    mosaics: [], // Array of { id, shape: 'circle'|'rect', mode: 'mosaic'|'blur', cx, cy, w, h, strength }
    selectedMosaicId: null,
    overlays: [], // Array of { id, img, src, cx, cy, w, h, rotate, opacity }
    selectedOverlayId: null,
    pointerAction: null, // { type: 'mosaic-move'|'mosaic-resize'|'overlay-move'|'overlay-resize'|'swap', id, startX, startY, origCx, origCy, origW, origH }
    insetImg: null,
    logoImg: null,
    customLogoImg: null,
    grainPattern: null,
    pasteTarget: "main", // "main" | "inset"
    sourceImageTarget: "main", // "main" | "add" | "inset"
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
    studioEditorTitle: document.getElementById("studioEditorTitle"),
    storeTemplateSection: document.getElementById("storeTemplateSection"),
    storeTemplateGrid: document.getElementById("storeTemplateGrid"),
    storeBadgeInput: document.getElementById("storeBadgeInput"),
    storePhotoTagsInput: document.getElementById("storePhotoTagsInput"),
    activeLogoPreview: document.getElementById("activeLogoPreview"),
    customLogoInput: document.getElementById("customLogoInput"),
    uploadLogoBtn: document.getElementById("uploadLogoBtn"),
    logoStyleSelect: document.getElementById("logoStyleSelect"),
    resetLogoBtn: document.getElementById("resetLogoBtn"),

    photoCountBadge: document.getElementById("photoCountBadge"),
    photoDropZone: document.getElementById("photoDropZone"),
    cardPhotoInput: document.getElementById("cardPhotoInput"),
    photoDropLabel: document.getElementById("photoDropLabel"),
    cardPhotoClearBtn: document.getElementById("cardPhotoClearBtn"),
    photoSlotsWrap: document.getElementById("photoSlotsWrap"),
    photoSlotsList: document.getElementById("photoSlotsList"),
    collageLayoutWrap: document.getElementById("collageLayoutWrap"),
    collageLayoutButtons: document.getElementById("collageLayoutButtons"),
    sourceImagesWrap: document.getElementById("sourceImagesWrap"),
    sourceImagesGallery: document.getElementById("sourceImagesGallery"),
    srcTargetMainBtn: document.getElementById("srcTargetMainBtn"),
    srcTargetAddBtn: document.getElementById("srcTargetAddBtn"),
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
    cardHeaderScaleRange: document.getElementById("cardHeaderScaleRange"),
    cardScrimRange: document.getElementById("cardScrimRange"),
    resetStudioDefaultsBtn: document.getElementById("resetStudioDefaultsBtn"),
    cardShowFooterCheck: document.getElementById("cardShowFooterCheck"),
    cardGrainCheck: document.getElementById("cardGrainCheck"),

    addMosaicCircleBtn: document.getElementById("addMosaicCircleBtn"),
    addMosaicRectBtn: document.getElementById("addMosaicRectBtn"),
    mosaicList: document.getElementById("mosaicList"),
    mosaicControls: document.getElementById("mosaicControls"),
    mosaicShapeSelect: document.getElementById("mosaicShapeSelect"),
    mosaicModeSelect: document.getElementById("mosaicModeSelect"),
    mosaicStrengthRange: document.getElementById("mosaicStrengthRange"),
    mosaicWidthRange: document.getElementById("mosaicWidthRange"),
    mosaicHeightRange: document.getElementById("mosaicHeightRange"),
    deleteMosaicBtn: document.getElementById("deleteMosaicBtn"),
    clearAllMosaicBtn: document.getElementById("clearAllMosaicBtn"),

    addOverlayBtn: document.getElementById("addOverlayBtn"),
    overlayUploadInput: document.getElementById("overlayUploadInput"),
    overlayList: document.getElementById("overlayList"),
    overlayControls: document.getElementById("overlayControls"),
    overlaySizeRange: document.getElementById("overlaySizeRange"),
    overlayRotateRange: document.getElementById("overlayRotateRange"),
    overlayOpacityRange: document.getElementById("overlayOpacityRange"),
    overlayFrontBtn: document.getElementById("overlayFrontBtn"),
    deleteOverlayBtn: document.getElementById("deleteOverlayBtn"),
    clearAllOverlayBtn: document.getElementById("clearAllOverlayBtn"),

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
    canvasSwapHint: document.getElementById("canvasSwapHint"),
    previewSizeToggleBtn: document.getElementById("previewSizeToggleBtn"),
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
      const savedVersion = Number(saved.styleVersion || 1);

      let styleRules = saved.styleRules || DEFAULT_STYLE_RULES;
      let fewShotExamples = typeof saved.fewShotExamples === "string" ? saved.fewShotExamples : DEFAULT_FEW_SHOT;
      let migrated = false;

      // Auto-upgrade users still on previous default rules to latest P'Mark Human Voice rules (preserving apiKey)
      if (savedVersion < STYLE_VERSION) {
        if (
          !saved.styleRules ||
          saved.styleRules.startsWith('คุณคือ "พี่มรรค" เจ้าของร้าน Board Game Everyday Cafe') ||
          saved.styleRules.startsWith('คุณคือ "มรรค" (พี่มรรค) ผู้ก่อตั้งร้าน Board Game Everyday Cafe')
        ) {
          styleRules = DEFAULT_STYLE_RULES;
        }
        if (!saved.fewShotExamples || !saved.fewShotExamples.trim()) {
          fewShotExamples = DEFAULT_FEW_SHOT;
        }
        migrated = true;
      }

      const cfg = {
        apiKey: saved.apiKey || "",
        model,
        styleRules,
        fewShotExamples,
        styleVersion: STYLE_VERSION,
      };
      if (migrated && saved.apiKey) {
        try {
          localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg));
        } catch {}
      }
      return cfg;
    } catch {
      return {
        apiKey: "",
        model: "gemini-3.5-flash-lite",
        styleRules: DEFAULT_STYLE_RULES,
        fewShotExamples: DEFAULT_FEW_SHOT,
        styleVersion: STYLE_VERSION,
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
    // Always start with default BGE logo on fresh load/refresh (festival logos are per-session only)
    try {
      localStorage.removeItem(CUSTOM_LOGO_KEY);
    } catch {}
    state.customLogoImg = null;
    if (el.activeLogoPreview) el.activeLogoPreview.src = "assets/bge-logo.png?v=20261226";
    if (el.resetLogoBtn) el.resetLogoBtn.hidden = true;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      state.logoImg = img;
      renderCanvas();
    };
    img.src = "assets/bge-logo.png?v=20261226";
  }

  function applyStudioDefaults(silent = false) {
    state.storeTemplateId = STUDIO_DEFAULTS.storeTemplateId;
    state.customLogoImg = null;
    if (el.activeLogoPreview) el.activeLogoPreview.src = "assets/bge-logo.png?v=20261226";
    if (el.resetLogoBtn) el.resetLogoBtn.hidden = true;
    if (el.customLogoInput) el.customLogoInput.value = "";
    if (el.cardFontScaleRange) el.cardFontScaleRange.value = STUDIO_DEFAULTS.fontScale;
    if (el.cardHeaderScaleRange) el.cardHeaderScaleRange.value = STUDIO_DEFAULTS.headerScale;
    if (el.cardScrimRange) el.cardScrimRange.value = STUDIO_DEFAULTS.scrimStrength;
    if (el.photoZoomRange) el.photoZoomRange.value = STUDIO_DEFAULTS.photoZoom;
    if (el.photoOffsetYRange) el.photoOffsetYRange.value = STUDIO_DEFAULTS.photoOffsetY;
    if (el.logoStyleSelect) el.logoStyleSelect.value = STUDIO_DEFAULTS.logoStyle;
    if (el.storeBadgeInput) el.storeBadgeInput.value = STUDIO_DEFAULTS.storeBadge;
    if (el.storePhotoTagsInput) el.storePhotoTagsInput.value = STUDIO_DEFAULTS.storePhotoTags;
    if (el.cardShowFooterCheck) el.cardShowFooterCheck.checked = STUDIO_DEFAULTS.showFooter;
    if (el.cardGrainCheck) el.cardGrainCheck.checked = STUDIO_DEFAULTS.showGrain;
    renderStoreTemplatePicker();
    renderCanvas();
    if (!silent) toast("รีเซ็ตขนาดฟอนต์ โลโก้ และค่าตั้งต้นทั้งหมดกลับเป็นค่าดีฟอลต์แล้ว!");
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
    state.activeHitboxes = [];
    if (state.photos.length > 0 && window.BGEStoreTemplates) {
      ctx.fillStyle = "#0A0D10";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      state.activeHitboxes = window.BGEStoreTemplates.drawCollageRegion(
        ctx,
        state.photos,
        { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H },
        {
          layoutId: state.collageLayoutId,
          gap: state.photos.length > 1 ? 8 : 0,
          radius: 0,
          zoom: Number(el.photoZoomRange.value || 1),
          offsetY: Number(el.photoOffsetYRange.value || 0),
          dragSourceIdx: state.canvasDragSrcIdx,
          dragOverIdx: state.canvasDragOverIdx,
        }
      );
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

  // Ultra-clean top masthead: Scalable Panda emblem + "Board Game Everyday NEWS" (per user spec)
  function drawMasthead(showNewsSuffix = true) {
    const hs = Math.max(0.85, Math.min(1.45, Number(el.cardHeaderScaleRange?.value || 1)));
    const padX = 64;
    const topY = 46;
    const emblemR = Math.round(38 * hs);
    const fontSize = Math.round(32 * hs);

    drawPandaEmblem(padX + emblemR, topY + emblemR, emblemR);

    const textX = padX + emblemR * 2 + Math.round(22 * hs);
    const textY = topY + emblemR;
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    const mainTitle = "Board Game Everyday";
    ctx.fillText(mainTitle, textX, textY + 1);

    if (showNewsSuffix) {
      const wMain = ctx.measureText(mainTitle).width;
      ctx.fillStyle = ACCENT;
      ctx.font = `800 ${fontSize}px "Prompt", sans-serif`;
      ctx.fillText("NEWS", textX + wMain + Math.round(14 * hs), textY + 1);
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
    let y = state.photos.length > 0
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
     PILLAR 3: STORE POSTS (10 MODERN TEMPLATES + 1-6 COLLAGE)
     ===================================================== */
  function renderStoreTemplateOnCanvas() {
    if (!window.BGEStoreTemplates) return;
    const tags = (el.storePhotoTagsInput?.value || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    state.activeHitboxes = window.BGEStoreTemplates.renderStoreTemplate(ctx, {
      W: CANVAS_W,
      H: CANVAS_H,
      templateId: state.storeTemplateId,
      photos: state.photos,
      layoutId: state.collageLayoutId,
      headline: el.cardHeadlineInput.value.trim(),
      subhook: el.cardSubhookInput.value.trim(),
      badgeText: el.storeBadgeInput ? el.storeBadgeInput.value : "OPEN EVERYDAY",
      photoTags: tags,
      fontScale: Number(el.cardFontScaleRange.value || 1),
      headerScale: Number(el.cardHeaderScaleRange?.value || 1),
      scrimStrength: Number(el.cardScrimRange.value || 1),
      showFooter: el.cardShowFooterCheck.checked,
      showGrain: el.cardGrainCheck.checked,
      logoImg: state.customLogoImg || state.logoImg,
      logoStyle: el.logoStyleSelect ? el.logoStyleSelect.value : "circle",
      grainPattern: state.grainPattern,
      zoom: Number(el.photoZoomRange.value || 1),
      offsetY: Number(el.photoOffsetYRange.value || 0),
      wrapRichLines,
      wrapPlainLines,
      dragSourceIdx: state.canvasDragSrcIdx,
      dragOverIdx: state.canvasDragOverIdx,
    });
  }

  /* =====================================================
     MOSAIC / BLUR PRIVACY ZONES & IMAGE OVERLAY LAYERS
     ===================================================== */
  const mosaicOffscreen = document.createElement("canvas");
  const mosaicOffCtx = mosaicOffscreen.getContext("2d");

  function drawMosaicZones() {
    if (!state.mosaics.length) return;
    state.mosaics.forEach((m) => {
      const left = Math.max(0, Math.round(m.cx - m.w / 2));
      const top = Math.max(0, Math.round(m.cy - m.h / 2));
      const right = Math.min(CANVAS_W, Math.round(m.cx + m.w / 2));
      const bot = Math.min(CANVAS_H, Math.round(m.cy + m.h / 2));
      const rw = right - left;
      const rh = bot - top;
      if (rw <= 2 || rh <= 2) return;

      const block = Math.max(4, Math.min(50, Number(m.strength || 18)));
      const sw = Math.max(2, Math.round(rw / block));
      const sh = Math.max(2, Math.round(rh / block));

      mosaicOffscreen.width = sw;
      mosaicOffscreen.height = sh;
      mosaicOffCtx.imageSmoothingEnabled = m.mode === "blur";
      mosaicOffCtx.clearRect(0, 0, sw, sh);
      mosaicOffCtx.drawImage(el.canvas, left, top, rw, rh, 0, 0, sw, sh);

      ctx.save();
      ctx.beginPath();
      if (m.shape === "circle") {
        ctx.ellipse(m.cx, m.cy, m.w / 2, m.h / 2, 0, 0, Math.PI * 2);
      } else {
        roundRectPath(ctx, m.cx - m.w / 2, m.cy - m.h / 2, m.w, m.h, 14);
      }
      ctx.clip();

      ctx.imageSmoothingEnabled = m.mode === "blur";
      ctx.drawImage(mosaicOffscreen, 0, 0, sw, sh, left, top, rw, rh);
      ctx.restore();
    });
    ctx.imageSmoothingEnabled = true;
  }

  function drawOverlayLayers() {
    if (!state.overlays.length) return;
    state.overlays.forEach((ov) => {
      if (!ov.img) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0.1, Math.min(1, Number(ov.opacity ?? 1)));
      ctx.translate(ov.cx, ov.cy);
      ctx.rotate(((ov.rotate || 0) * Math.PI) / 180);
      ctx.drawImage(ov.img, -ov.w / 2, -ov.h / 2, ov.w, ov.h);
      ctx.restore();
    });
  }

  function getHandlePos(item) {
    return {
      x: item.cx + item.w / 2,
      y: item.cy + item.h / 2,
    };
  }

  function drawSelectionHandles() {
    const drawBox = (item, isCircle = false) => {
      if (!item) return;
      ctx.save();
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      if (isCircle) {
        ctx.ellipse(item.cx, item.cy, item.w / 2, item.h / 2, 0, 0, Math.PI * 2);
      } else {
        ctx.rect(item.cx - item.w / 2, item.cy - item.h / 2, item.w, item.h);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Resize handle (bottom-right)
      const h = getHandlePos(item);
      ctx.fillStyle = ACCENT;
      ctx.strokeStyle = "#101A0C";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Diagonal arrow hint inside handle
      ctx.strokeStyle = "#101A0C";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(h.x - 6, h.y - 6);
      ctx.lineTo(h.x + 6, h.y + 6);
      ctx.moveTo(h.x + 1, h.y + 6);
      ctx.lineTo(h.x + 6, h.y + 6);
      ctx.lineTo(h.x + 6, h.y + 1);
      ctx.stroke();
      ctx.restore();
    };

    const selM = state.mosaics.find((m) => m.id === state.selectedMosaicId);
    if (selM) drawBox(selM, selM.shape === "circle");
    const selO = state.overlays.find((o) => o.id === state.selectedOverlayId);
    if (selO) drawBox(selO, false);
  }

  function renderMosaicUI() {
    if (!el.mosaicList || !el.mosaicControls) return;
    if (!state.mosaics.length) {
      el.mosaicList.hidden = true;
      el.mosaicControls.hidden = true;
      return;
    }
    el.mosaicList.hidden = false;
    el.mosaicList.innerHTML = state.mosaics
      .map(
        (m, i) => `
        <button class="layer-chip ${m.id === state.selectedMosaicId ? "active" : ""}" data-select-mosaic="${m.id}" type="button">
          <span>${m.shape === "circle" ? "●" : "■"} ${m.mode === "blur" ? "Blur" : "Mosaic"} #${i + 1}</span>
        </button>`
      )
      .join("");

    const sel = state.mosaics.find((m) => m.id === state.selectedMosaicId);
    el.mosaicControls.hidden = !sel;
    if (sel) {
      el.mosaicShapeSelect.value = sel.shape;
      el.mosaicModeSelect.value = sel.mode;
      el.mosaicStrengthRange.value = String(sel.strength);
      el.mosaicWidthRange.value = String(Math.round(sel.w));
      el.mosaicHeightRange.value = String(Math.round(sel.h));
    }
  }

  function renderOverlayUI() {
    if (!el.overlayList || !el.overlayControls) return;
    if (!state.overlays.length) {
      el.overlayList.hidden = true;
      el.overlayControls.hidden = true;
      return;
    }
    el.overlayList.hidden = false;
    el.overlayList.innerHTML = state.overlays
      .map(
        (o, i) => `
        <button class="layer-chip ${o.id === state.selectedOverlayId ? "active" : ""}" data-select-overlay="${o.id}" type="button">
          <img src="${o.src}" alt="" />
          <span>Overlay #${i + 1}</span>
        </button>`
      )
      .join("");

    const sel = state.overlays.find((o) => o.id === state.selectedOverlayId);
    el.overlayControls.hidden = !sel;
    if (sel) {
      el.overlaySizeRange.value = String(Math.round(Math.max(sel.w, sel.h)));
      el.overlayRotateRange.value = String(Math.round(sel.rotate || 0));
      el.overlayOpacityRange.value = String(sel.opacity ?? 1);
    }
  }

  function addMosaic(shape) {
    const m = {
      id: "m_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      shape,
      mode: "mosaic",
      cx: CANVAS_W / 2,
      cy: CANVAS_H * 0.45,
      w: shape === "circle" ? 180 : 220,
      h: shape === "circle" ? 180 : 140,
      strength: 18,
    };
    state.mosaics.push(m);
    state.selectedMosaicId = m.id;
    state.selectedOverlayId = null;
    renderMosaicUI();
    renderOverlayUI();
    renderCanvas();
    toast("เพิ่มจุด Mosaic แล้ว ลากย้ายหรือดึงมุมวงกลมเขียวเพื่อปรับขนาดบนภาพได้เลย");
  }

  function loadOverlayFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && f.type && f.type.startsWith("image/"));
    if (!files.length) return;
    files.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target.result;
        const img = new Image();
        img.onload = () => {
          const maxDim = 280;
          const ratio = img.width / img.height;
          const w = ratio >= 1 ? maxDim : maxDim * ratio;
          const h = ratio >= 1 ? maxDim / ratio : maxDim;
          const ov = {
            id: "ov_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999),
            img,
            src,
            cx: CANVAS_W / 2 + idx * 36,
            cy: CANVAS_H / 2 + idx * 36,
            w,
            h,
            rotate: 0,
            opacity: 1,
          };
          state.overlays.push(ov);
          state.selectedOverlayId = ov.id;
          state.selectedMosaicId = null;
          renderOverlayUI();
          renderMosaicUI();
          renderCanvas();
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
    toast(`เพิ่มรูป Overlay ${files.length} รูปแล้ว ลากย้าย & ดึงมุมขยายได้อิสระเลย!`);
  }

  function renderCanvas(isExporting = false) {
    if (state.pillar === "founder") return;
    if (state.pillar === "store") renderStoreTemplateOnCanvas();
    else if (state.pillar === "poll") renderPollStyleA();
    else renderNewsStyleA();

    // Apply privacy Mosaic / Blur zones over base image + template
    drawMosaicZones();
    // Draw free-floating Overlay image layers on top
    drawOverlayLayers();
    // Draw dashed selection box & resize handle only in live preview (never in exported PNG!)
    if (!isExporting) {
      drawSelectionHandles();
    }

    const hasLayers = state.mosaics.length > 0 || state.overlays.length > 0;
    const canSwap = state.photos.length >= 2 && state.activeHitboxes.length >= 2;
    el.canvas.classList.toggle("is-swappable", canSwap && !hasLayers);
    el.canvas.classList.toggle("has-active-layer", Boolean(state.selectedMosaicId || state.selectedOverlayId));
    if (el.canvasSwapHint) el.canvasSwapHint.hidden = !(canSwap || hasLayers);
  }

  /* =====================================================
     MULTI-PHOTO COLLAGE MANAGER & STORE TEMPLATE PICKER UI
     ===================================================== */
  function renderStoreTemplatePicker() {
    if (!el.storeTemplateGrid || !window.BGEStoreTemplates) return;
    el.storeTemplateGrid.innerHTML = window.BGEStoreTemplates.STORE_TEMPLATES.map(
      (t) => `
        <button class="tpl-card-btn ${state.storeTemplateId === t.id ? "active" : ""}" data-store-tpl="${t.id}" type="button">
          <div class="tpl-card-head">
            <strong>${escapeHtml(t.name)}</strong>
            <span class="tpl-card-badge">${escapeHtml(t.badge)}</span>
          </div>
          <span class="tpl-card-desc">${escapeHtml(t.desc)}</span>
        </button>
      `
    ).join("");
  }

  function renderLayoutMiniSvg(rects) {
    const boxes = rects
      .map(
        (r) =>
          `<rect x="${(r[0] * 20 + 1).toFixed(1)}" y="${(r[1] * 20 + 1).toFixed(1)}" width="${Math.max(
            2,
            r[2] * 20 - 1.6
          ).toFixed(1)}" height="${Math.max(2, r[3] * 20 - 1.6).toFixed(1)}" rx="1.5" fill="currentColor" opacity="0.82"/>`
      )
      .join("");
    return `<svg class="layout-mini-svg" viewBox="0 0 22 22" aria-hidden="true">${boxes}</svg>`;
  }

  function renderCollageControls() {
    const count = state.photos.length;
    if (el.photoCountBadge) el.photoCountBadge.textContent = `${count} / ${MAX_PHOTOS} รูป`;
    if (el.cardPhotoClearBtn) el.cardPhotoClearBtn.hidden = count === 0;
    if (el.photoAdjustRow) el.photoAdjustRow.hidden = count === 0;
    if (el.photoDropLabel) {
      el.photoDropLabel.textContent =
        count === 0
          ? "คลิกเลือกรูป (เลือกได้ทีละ 1–6 รูป), ลากไฟล์วาง หรือกด Cmd+V"
          : count < MAX_PHOTOS
            ? `มีแล้ว ${count} รูป — คลิกเพิ่มรูปได้อีก (สูงสุด ${MAX_PHOTOS} รูป) หรือ Cmd+V`
            : `ครบ ${MAX_PHOTOS} รูปแล้ว (ลบบางรูปก่อนเพื่อเพิ่มใหม่)`;
    }

    // Active photo slots strip
    if (el.photoSlotsWrap && el.photoSlotsList) {
      el.photoSlotsWrap.hidden = count === 0;
      el.photoSlotsList.innerHTML = state.photos
        .map(
          (p, idx) => `
            <div class="photo-slot-card" draggable="true" data-slot-idx="${idx}">
              <img class="photo-slot-img" src="${p.src}" alt="รูปที่ ${idx + 1}" />
              <span class="photo-slot-num">${idx + 1}</span>
              <button class="photo-slot-del" data-del-slot="${idx}" type="button" title="ลบรูปนี้">×</button>
              <div class="photo-slot-bar">
                <button class="slot-move-btn" data-swap-left="${idx}" type="button" title="สลับไปซ้าย" ${idx === 0 ? "disabled" : ""}>←</button>
                <button class="slot-move-btn" data-swap-right="${idx}" type="button" title="สลับไปขวา" ${idx === count - 1 ? "disabled" : ""}>→</button>
              </div>
            </div>
          `
        )
        .join("");
    }

    // Collage layout selector (shown when 2..6 photos)
    if (el.collageLayoutWrap && el.collageLayoutButtons && window.BGEStoreTemplates) {
      if (count < 2) {
        el.collageLayoutWrap.hidden = true;
      } else {
        el.collageLayoutWrap.hidden = false;
        const layouts = window.BGEStoreTemplates.getLayoutsForCount(count);
        if (!layouts.some((l) => l.id === state.collageLayoutId)) {
          state.collageLayoutId = layouts[0].id;
        }
        el.collageLayoutButtons.innerHTML = layouts
          .map(
            (l) => `
              <button class="layout-chip-btn ${state.collageLayoutId === l.id ? "active" : ""}" data-layout-id="${l.id}" type="button">
                ${renderLayoutMiniSvg(l.rects)}
                <span>${escapeHtml(l.label)}</span>
              </button>
            `
          )
          .join("");
      }
    }
  }

  function swapPhotos(idxA, idxB) {
    if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= state.photos.length || idxB >= state.photos.length) return;
    const tmp = state.photos[idxA];
    state.photos[idxA] = state.photos[idxB];
    state.photos[idxB] = tmp;
    renderCollageControls();
    renderCanvas();
    toast(`สลับตำแหน่งรูปที่ ${idxA + 1} ↔ ${idxB + 1} แล้ว!`);
  }

  function addPhotoEntry(img, src, replaceFirst = false) {
    if (replaceFirst && state.photos.length > 0) {
      state.photos[0] = { id: String(Date.now() + Math.random()), img, src };
    } else if (state.photos.length < MAX_PHOTOS) {
      state.photos.push({ id: String(Date.now() + Math.random()), img, src });
    } else {
      state.photos[MAX_PHOTOS - 1] = { id: String(Date.now() + Math.random()), img, src };
      toast(`ครบสูงสุด ${MAX_PHOTOS} รูปแล้ว (แทนที่รูปที่ ${MAX_PHOTOS})`);
    }
    if (window.BGEStoreTemplates) {
      const layouts = window.BGEStoreTemplates.getLayoutsForCount(state.photos.length);
      if (!layouts.some((l) => l.id === state.collageLayoutId)) {
        state.collageLayoutId = layouts[0].id;
      }
    }
    el.sourceImageNotice.hidden = true;
    renderCollageControls();
    renderCanvas();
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
    const isStore = pillar === "store";
    el.newsPickerWrap.hidden = pillar !== "news";
    el.cardEditorPanel.hidden = isFounder;
    el.canvasPreviewBox.hidden = isFounder;
    el.organicPreviewBox.hidden = !isFounder;
    el.cardPollOptionsGroup.hidden = pillar !== "poll";
    if (el.storeTemplateSection) el.storeTemplateSection.hidden = !isStore;
    if (el.cardInsetGroup) el.cardInsetGroup.hidden = isStore;
    if (el.studioEditorTitle) {
      el.studioEditorTitle.textContent = isStore
        ? "แต่งโพสเกี่ยวกับร้าน (10 Templates · 1–6 รูป · 4:5)"
        : "แต่งปก Editorial 2027 (1080 × 1350 · 4:5)";
    }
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
      } else if (target === "add") {
        addPhotoEntry(img, url, false);
        toast(`เพิ่มรูปเข้า Collage แล้ว (${state.photos.length}/${MAX_PHOTOS})`);
      } else {
        addPhotoEntry(img, url, true);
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

  function buildDefaultHashtags(pillar, tags = []) {
    const cleaned = (Array.isArray(tags) ? tags : [])
      .map((t) =>
        String(t || "")
          .trim()
          .replace(/^#+/, "")
          .replace(/[^\p{L}\p{N}_]+/gu, "")
      )
      .filter((t) => t.length >= 2 && !/^(boardgame|boardgames|บอร์ดเกม|news|ข่าวบอร์ดเกม)$/i.test(t))
      .slice(0, 2)
      .map((t) => `#${t}`);

    if (pillar === "news") {
      return ["#BoardGameEverydayNEWS", "#BoardGameEveryday", "#บอร์ดเกม", ...cleaned, "#ข่าวบอร์ดเกม", "#ร้านบอร์ดเกม"].join(" ");
    }
    return ["#BoardGameEveryday", "#บอร์ดเกม", ...cleaned, "#ร้านบอร์ดเกม"].join(" ");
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

    const talking = ((article.talking_points || [])[0] || "เพื่อนๆ คิดยังไงกับเรื่องนี้ครับ ลองคอมเมนต์คุยกันหน่อย").replace(/!/g, "");
    const hashtags = buildDefaultHashtags("news", article.tags);
    el.captionInput.value = [
      (article.title_th || "").replace(/!/g, ""),
      ".",
      ...(article.summary_bullets || []).map((b) => `   • ${String(b || "").replace(/!/g, "")}`),
      ".",
      talking,
      "",
      hashtags,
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
- แท็กที่เกี่ยวข้อง: ${(state.sourceItem.tags || []).join(", ") || "-"}
- สรุปเดิม: ${(state.sourceItem.summary_bullets || [state.sourceItem.snippet || ""]).join(" | ")}
- มุมชวนคุยเดิม: ${(state.sourceItem.talking_points || []).join(" | ")}
- บรีฟ/คอมเมนต์เพิ่มเติมจากพี่มรรค (ถ้ามีให้เก็บใจความและแปล/สรุปความเห็นคนโหวตเยอะใส่ลงไปด้วย): ${el.topicInput.value.trim() || "-"}`
      : `หัวข้อ/บรีฟจากพี่มรรค (ถ้ามีคอมเมนต์ชาวเน็ตหรือความเห็นคนโหวตเยอะแนบมาด้วย ให้แปลและสรุปใส่ลงในแคปชันด้วย):
${el.topicInput.value.trim() || el.cardHeadlineInput.value.trim() || "(ช่วยคิดไอเดียที่น่าสนใจให้ 1 โพสต์ตามเสาหลักนี้)"}`;

    const fewShotBlock = state.aiConfig.fewShotExamples.trim()
      ? `\nตัวอย่างโพสต์จริงที่พี่มรรคเขียนเอง (เลียนแบบจังหวะภาษา การเว้น "." วงเล็บ และโทนความเป็นคนนี้):\n${state.aiConfig.fewShotExamples.trim()}\n`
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
  "caption": "แคปชันหลักโทนพี่มรรคเขียนเอง (ห้ามมีเครื่องหมายตกใจ ! เด็ดขาด ใช้ '.' คั่นย่อหน้า และเวลาไล่ข้อให้เยื้องขวาด้วย '   • ' นำหน้าแต่ละข้อ ภาษาพูดเป็นกันเองไม่เป็น AI เก็บใจความครบทุกประเด็นสำคัญ + แปล/สรุปความเห็นหรือคอมเมนต์คนโหวตเยอะถ้ามี + ปิดท้ายชวนคุยแบบธรรมชาติ + บรรทัดล่างสุดใส่แฮชแท็ก 5-7 ตัวตามกติกา ห้ามมี URL เด็ดขาด)",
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
      if (parsed.caption) el.captionInput.value = String(parsed.caption).replace(/!/g, "");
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
          addPhotoEntry(img, dataUrl, true);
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
  function loadMainPhotoFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && f.type && f.type.startsWith("image/"));
    if (!files.length) return;

    if (state.pillar === "founder") {
      const reader = new FileReader();
      reader.onload = (e) => {
        el.organicPhotoPreview.innerHTML = `<img src="${e.target.result}" alt="Organic preview" /><input id="organicPhotoInput" type="file" accept="image/*" hidden />`;
        el.organicPhotoInput = document.getElementById("organicPhotoInput");
        el.organicPhotoInput.addEventListener("change", (ev) => loadMainPhotoFiles(ev.target.files));
        toast("แสดงพรีวิวรูป Organic แล้ว (ไม่มีการครอบ Template)");
      };
      reader.readAsDataURL(files[0]);
      return;
    }

    const remaining = Math.max(0, MAX_PHOTOS - state.photos.length);
    const toLoad = remaining > 0 ? files.slice(0, remaining) : [files[0]];
    const replaceMode = remaining === 0;

    toLoad.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          addPhotoEntry(img, e.target.result, replaceMode);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
    toast(toLoad.length > 1 ? `เพิ่มรูปเข้า Collage ${toLoad.length} รูปแล้ว!` : "เพิ่มรูปลงโพสแล้ว!");
  }

  function loadCustomLogoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const img = new Image();
      img.onload = () => {
        state.customLogoImg = img;
        if (el.activeLogoPreview) el.activeLogoPreview.src = dataUrl;
        if (el.resetLogoBtn) el.resetLogoBtn.hidden = false;
        renderCanvas();
        toast("ใช้โลโก้เทศกาลเฉพาะรอบนี้แล้ว (รีเฟรชจะกลับเป็นโลโก้หลักอัตโนมัติ)");
      };
      img.src = dataUrl;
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
    renderCanvas(true);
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
    renderCanvas(false);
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
      el.storeBadgeInput,
      el.storePhotoTagsInput,
      el.logoStyleSelect,
      el.cardInsetLabelInput,
      el.cardInsetShapeSelect,
      el.photoZoomRange,
      el.photoOffsetYRange,
      el.cardFontScaleRange,
      el.cardHeaderScaleRange,
      el.cardScrimRange,
      el.cardShowFooterCheck,
      el.cardGrainCheck,
    ].forEach((node) => {
      if (!node) return;
      node.addEventListener("input", renderCanvas);
      node.addEventListener("change", renderCanvas);
    });

    if (el.resetStudioDefaultsBtn) {
      el.resetStudioDefaultsBtn.addEventListener("click", () => applyStudioDefaults(false));
    }

    // Store 10-Template Picker
    if (el.storeTemplateGrid) {
      el.storeTemplateGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-store-tpl]");
        if (!btn) return;
        state.storeTemplateId = btn.dataset.storeTpl;
        renderStoreTemplatePicker();
        renderCanvas();
      });
    }

    // Custom Festival Logo upload / reset
    if (el.uploadLogoBtn && el.customLogoInput) {
      el.uploadLogoBtn.addEventListener("click", () => el.customLogoInput.click());
      el.customLogoInput.addEventListener("change", (e) => loadCustomLogoFile(e.target.files?.[0]));
    }
    if (el.resetLogoBtn) {
      el.resetLogoBtn.addEventListener("click", () => {
        state.customLogoImg = null;
        localStorage.removeItem(CUSTOM_LOGO_KEY);
        if (el.activeLogoPreview) el.activeLogoPreview.src = "assets/bge-logo.png?v=20261226";
        el.resetLogoBtn.hidden = true;
        renderCanvas();
        toast("รีเซ็ตกลับเป็นโลโก้หลัก Board Game Everyday แล้ว");
      });
    }

    // Collage Layout Picker
    if (el.collageLayoutButtons) {
      el.collageLayoutButtons.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-layout-id]");
        if (!btn) return;
        state.collageLayoutId = btn.dataset.layoutId;
        renderCollageControls();
        renderCanvas();
      });
    }

    // Photo Slots Strip: Drag-to-Swap + Arrow Move + Delete
    if (el.photoSlotsList) {
      el.photoSlotsList.addEventListener("click", (e) => {
        const delBtn = e.target.closest("[data-del-slot]");
        if (delBtn) {
          const idx = Number(delBtn.dataset.delSlot);
          state.photos.splice(idx, 1);
          renderCollageControls();
          renderCanvas();
          return;
        }
        const leftBtn = e.target.closest("[data-swap-left]");
        if (leftBtn) {
          const idx = Number(leftBtn.dataset.swapLeft);
          swapPhotos(idx, idx - 1);
          return;
        }
        const rightBtn = e.target.closest("[data-swap-right]");
        if (rightBtn) {
          const idx = Number(rightBtn.dataset.swapRight);
          swapPhotos(idx, idx + 1);
        }
      });

      el.photoSlotsList.addEventListener("dragstart", (e) => {
        const card = e.target.closest(".photo-slot-card");
        if (!card) return;
        state.stripDragSrcIdx = Number(card.dataset.slotIdx);
        card.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move";
      });
      el.photoSlotsList.addEventListener("dragover", (e) => {
        const card = e.target.closest(".photo-slot-card");
        if (!card) return;
        e.preventDefault();
        el.photoSlotsList.querySelectorAll(".photo-slot-card").forEach((c) => c.classList.toggle("is-drag-target", c === card));
      });
      el.photoSlotsList.addEventListener("drop", (e) => {
        const card = e.target.closest(".photo-slot-card");
        if (!card) return;
        e.preventDefault();
        const targetIdx = Number(card.dataset.slotIdx);
        swapPhotos(state.stripDragSrcIdx, targetIdx);
        state.stripDragSrcIdx = -1;
      });
      el.photoSlotsList.addEventListener("dragend", () => {
        state.stripDragSrcIdx = -1;
        el.photoSlotsList.querySelectorAll(".photo-slot-card").forEach((c) => {
          c.classList.remove("is-dragging", "is-drag-target");
        });
      });
    }

    // Mosaic / Blur Privacy Controls
    if (el.addMosaicCircleBtn) el.addMosaicCircleBtn.addEventListener("click", () => addMosaic("circle"));
    if (el.addMosaicRectBtn) el.addMosaicRectBtn.addEventListener("click", () => addMosaic("rect"));
    if (el.mosaicList) {
      el.mosaicList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-select-mosaic]");
        if (!btn) return;
        state.selectedMosaicId = btn.dataset.selectMosaic;
        state.selectedOverlayId = null;
        renderMosaicUI();
        renderOverlayUI();
        renderCanvas();
      });
    }
    const updateSelectedMosaic = (fn) => {
      const m = state.mosaics.find((x) => x.id === state.selectedMosaicId);
      if (!m) return;
      fn(m);
      renderMosaicUI();
      renderCanvas();
    };
    if (el.mosaicShapeSelect) el.mosaicShapeSelect.addEventListener("change", (e) => updateSelectedMosaic((m) => (m.shape = e.target.value)));
    if (el.mosaicModeSelect) el.mosaicModeSelect.addEventListener("change", (e) => updateSelectedMosaic((m) => (m.mode = e.target.value)));
    if (el.mosaicStrengthRange) el.mosaicStrengthRange.addEventListener("input", (e) => updateSelectedMosaic((m) => (m.strength = Number(e.target.value))));
    if (el.mosaicWidthRange) el.mosaicWidthRange.addEventListener("input", (e) => updateSelectedMosaic((m) => (m.w = Number(e.target.value))));
    if (el.mosaicHeightRange) el.mosaicHeightRange.addEventListener("input", (e) => updateSelectedMosaic((m) => (m.h = Number(e.target.value))));
    if (el.deleteMosaicBtn) {
      el.deleteMosaicBtn.addEventListener("click", () => {
        state.mosaics = state.mosaics.filter((m) => m.id !== state.selectedMosaicId);
        state.selectedMosaicId = state.mosaics.length ? state.mosaics[state.mosaics.length - 1].id : null;
        renderMosaicUI();
        renderCanvas();
      });
    }
    if (el.clearAllMosaicBtn) {
      el.clearAllMosaicBtn.addEventListener("click", () => {
        state.mosaics = [];
        state.selectedMosaicId = null;
        renderMosaicUI();
        renderCanvas();
      });
    }

    // Image Overlay Controls
    if (el.addOverlayBtn && el.overlayUploadInput) {
      el.addOverlayBtn.addEventListener("click", () => el.overlayUploadInput.click());
      el.overlayUploadInput.addEventListener("change", (e) => {
        loadOverlayFiles(e.target.files);
        el.overlayUploadInput.value = "";
      });
    }
    if (el.overlayList) {
      el.overlayList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-select-overlay]");
        if (!btn) return;
        state.selectedOverlayId = btn.dataset.selectOverlay;
        state.selectedMosaicId = null;
        renderOverlayUI();
        renderMosaicUI();
        renderCanvas();
      });
    }
    const updateSelectedOverlay = (fn) => {
      const o = state.overlays.find((x) => x.id === state.selectedOverlayId);
      if (!o) return;
      fn(o);
      renderCanvas();
    };
    if (el.overlaySizeRange) {
      el.overlaySizeRange.addEventListener("input", (e) =>
        updateSelectedOverlay((o) => {
          const targetMax = Number(e.target.value);
          const ratio = o.img.width / o.img.height;
          o.w = ratio >= 1 ? targetMax : targetMax * ratio;
          o.h = ratio >= 1 ? targetMax / ratio : targetMax;
        })
      );
    }
    if (el.overlayRotateRange) el.overlayRotateRange.addEventListener("input", (e) => updateSelectedOverlay((o) => (o.rotate = Number(e.target.value))));
    if (el.overlayOpacityRange) el.overlayOpacityRange.addEventListener("input", (e) => updateSelectedOverlay((o) => (o.opacity = Number(e.target.value))));
    if (el.overlayFrontBtn) {
      el.overlayFrontBtn.addEventListener("click", () => {
        const idx = state.overlays.findIndex((o) => o.id === state.selectedOverlayId);
        if (idx === -1 || idx === state.overlays.length - 1) return;
        const [item] = state.overlays.splice(idx, 1);
        state.overlays.push(item);
        renderOverlayUI();
        renderCanvas();
      });
    }
    if (el.deleteOverlayBtn) {
      el.deleteOverlayBtn.addEventListener("click", () => {
        state.overlays = state.overlays.filter((o) => o.id !== state.selectedOverlayId);
        state.selectedOverlayId = state.overlays.length ? state.overlays[state.overlays.length - 1].id : null;
        renderOverlayUI();
        renderCanvas();
      });
    }
    if (el.clearAllOverlayBtn) {
      el.clearAllOverlayBtn.addEventListener("click", () => {
        state.overlays = [];
        state.selectedOverlayId = null;
        renderOverlayUI();
        renderCanvas();
      });
    }

    // Unified Canvas Pointer Handler:
    // Priority: 1) Selected Resize Handle  2) Overlay Move  3) Mosaic Move  4) Collage Drag-to-Swap
    const getCanvasCoords = (clientX, clientY) => {
      const rect = el.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * CANVAS_W,
        y: ((clientY - rect.top) / rect.height) * CANVAS_H,
      };
    };

    const hitSlotAt = (clientX, clientY) => {
      const { x: cx, y: cy } = getCanvasCoords(clientX, clientY);
      for (let i = state.activeHitboxes.length - 1; i >= 0; i--) {
        const b = state.activeHitboxes[i];
        if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
          return b.idx;
        }
      }
      return -1;
    };

    const hitItem = (item, px, py) =>
      px >= item.cx - item.w / 2 && px <= item.cx + item.w / 2 && py >= item.cy - item.h / 2 && py <= item.cy + item.h / 2;

    const hitHandle = (item, px, py) => {
      if (!item) return false;
      const h = getHandlePos(item);
      return Math.hypot(px - h.x, py - h.y) <= 34;
    };

    el.canvas.addEventListener("pointerdown", (e) => {
      const pt = getCanvasCoords(e.clientX, e.clientY);

      // 1) Resize handle on selected overlay or mosaic
      const selO = state.overlays.find((o) => o.id === state.selectedOverlayId);
      if (hitHandle(selO, pt.x, pt.y)) {
        state.pointerAction = { type: "overlay-resize", id: selO.id, startX: pt.x, startY: pt.y, origW: selO.w, origH: selO.h };
        try { el.canvas.setPointerCapture(e.pointerId); } catch {}
        return;
      }
      const selM = state.mosaics.find((m) => m.id === state.selectedMosaicId);
      if (hitHandle(selM, pt.x, pt.y)) {
        state.pointerAction = { type: "mosaic-resize", id: selM.id, startX: pt.x, startY: pt.y, origW: selM.w, origH: selM.h };
        try { el.canvas.setPointerCapture(e.pointerId); } catch {}
        return;
      }

      // 2) Hit any Overlay (topmost first)
      for (let i = state.overlays.length - 1; i >= 0; i--) {
        const o = state.overlays[i];
        if (hitItem(o, pt.x, pt.y)) {
          state.selectedOverlayId = o.id;
          state.selectedMosaicId = null;
          state.pointerAction = { type: "overlay-move", id: o.id, startX: pt.x, startY: pt.y, origCx: o.cx, origCy: o.cy };
          renderOverlayUI();
          renderMosaicUI();
          try { el.canvas.setPointerCapture(e.pointerId); } catch {}
          renderCanvas();
          return;
        }
      }

      // 3) Hit any Mosaic (topmost first)
      for (let i = state.mosaics.length - 1; i >= 0; i--) {
        const m = state.mosaics[i];
        if (hitItem(m, pt.x, pt.y)) {
          state.selectedMosaicId = m.id;
          state.selectedOverlayId = null;
          state.pointerAction = { type: "mosaic-move", id: m.id, startX: pt.x, startY: pt.y, origCx: m.cx, origCy: m.cy };
          renderMosaicUI();
          renderOverlayUI();
          try { el.canvas.setPointerCapture(e.pointerId); } catch {}
          renderCanvas();
          return;
        }
      }

      // Deselect layers if clicked outside
      if (state.selectedMosaicId || state.selectedOverlayId) {
        state.selectedMosaicId = null;
        state.selectedOverlayId = null;
        renderMosaicUI();
        renderOverlayUI();
        renderCanvas();
      }

      // 4) Fallback: Collage Drag-to-Swap
      if (state.photos.length < 2 || state.activeHitboxes.length < 2) return;
      const idx = hitSlotAt(e.clientX, e.clientY);
      if (idx === -1 || idx >= state.photos.length) return;
      state.canvasDragSrcIdx = idx;
      state.canvasDragOverIdx = idx;
      state.pointerAction = { type: "swap" };
      el.canvas.classList.add("is-swapping");
      try { el.canvas.setPointerCapture(e.pointerId); } catch {}
      renderCanvas();
    });

    el.canvas.addEventListener("pointermove", (e) => {
      if (!state.pointerAction) return;
      const pt = getCanvasCoords(e.clientX, e.clientY);
      const act = state.pointerAction;

      if (act.type === "overlay-move") {
        const o = state.overlays.find((x) => x.id === act.id);
        if (o) {
          o.cx = act.origCx + (pt.x - act.startX);
          o.cy = act.origCy + (pt.y - act.startY);
          renderCanvas();
        }
      } else if (act.type === "overlay-resize") {
        const o = state.overlays.find((x) => x.id === act.id);
        if (o && o.img) {
          const halfW = Math.max(30, Math.abs(pt.x - o.cx));
          const halfH = Math.max(30, Math.abs(pt.y - o.cy));
          const ratio = o.img.width / o.img.height;
          const targetMax = Math.min(980, Math.max(60, Math.max(halfW, halfH) * 2));
          o.w = ratio >= 1 ? targetMax : targetMax * ratio;
          o.h = ratio >= 1 ? targetMax / ratio : targetMax;
          if (el.overlaySizeRange) el.overlaySizeRange.value = String(Math.round(targetMax));
          renderCanvas();
        }
      } else if (act.type === "mosaic-move") {
        const m = state.mosaics.find((x) => x.id === act.id);
        if (m) {
          m.cx = act.origCx + (pt.x - act.startX);
          m.cy = act.origCy + (pt.y - act.startY);
          renderCanvas();
        }
      } else if (act.type === "mosaic-resize") {
        const m = state.mosaics.find((x) => x.id === act.id);
        if (m) {
          m.w = Math.min(840, Math.max(50, Math.abs(pt.x - m.cx) * 2));
          m.h = Math.min(840, Math.max(50, Math.abs(pt.y - m.cy) * 2));
          if (el.mosaicWidthRange) el.mosaicWidthRange.value = String(Math.round(m.w));
          if (el.mosaicHeightRange) el.mosaicHeightRange.value = String(Math.round(m.h));
          renderCanvas();
        }
      } else if (act.type === "swap" && state.canvasDragSrcIdx !== -1) {
        const over = hitSlotAt(e.clientX, e.clientY);
        if (over !== state.canvasDragOverIdx) {
          state.canvasDragOverIdx = over;
          renderCanvas();
        }
      }
    });

    const finishCanvasPointer = () => {
      if (!state.pointerAction) return;
      const wasSwap = state.pointerAction.type === "swap";
      state.pointerAction = null;
      if (wasSwap && state.canvasDragSrcIdx !== -1) {
        const src = state.canvasDragSrcIdx;
        const dst = state.canvasDragOverIdx;
        state.canvasDragSrcIdx = -1;
        state.canvasDragOverIdx = -1;
        el.canvas.classList.remove("is-swapping");
        if (dst !== -1 && dst !== src && dst < state.photos.length) {
          swapPhotos(src, dst);
        } else {
          renderCanvas();
        }
      }
    };
    el.canvas.addEventListener("pointerup", finishCanvasPointer);
    el.canvas.addEventListener("pointercancel", finishCanvasPointer);

    // Main photo dropzone (supports 1..6 multiple files)
    el.photoDropZone.addEventListener("focus", () => (state.pasteTarget = "main"));
    el.photoDropZone.addEventListener("click", (e) => {
      state.pasteTarget = "main";
      if (e.target === el.cardPhotoClearBtn) return;
      el.cardPhotoInput.click();
    });
    el.cardPhotoInput.addEventListener("change", (e) => {
      loadMainPhotoFiles(e.target.files);
      el.cardPhotoInput.value = "";
    });
    el.cardPhotoClearBtn.addEventListener("click", () => {
      state.photos = [];
      state.collageLayoutId = "";
      el.cardPhotoInput.value = "";
      renderCollageControls();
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
      loadMainPhotoFiles(e.dataTransfer?.files);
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
    el.organicPhotoInput.addEventListener("change", (e) => loadMainPhotoFiles(e.target.files));

    // Smart Cmd+V paste (routes to Inset if inset zone is focused, else appends to Main Collage)
    document.addEventListener("paste", (e) => {
      const studioView = document.getElementById("studioView");
      if (!studioView || studioView.hidden) return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const isInsetFocused = document.activeElement === el.insetDropZone || state.pasteTarget === "inset";
          if (isInsetFocused && state.pillar !== "founder" && state.pillar !== "store") {
            loadInsetPhotoFile(item.getAsFile());
          } else {
            loadMainPhotoFiles([item.getAsFile()]);
          }
          break;
        }
      }
    });

    // Source image gallery click & target toggle (Replace 1 / + Add to Collage / Inset)
    const setSrcTarget = (mode) => {
      state.sourceImageTarget = mode;
      if (el.srcTargetMainBtn) el.srcTargetMainBtn.classList.toggle("active", mode === "main");
      if (el.srcTargetAddBtn) el.srcTargetAddBtn.classList.toggle("active", mode === "add");
      if (el.srcTargetInsetBtn) el.srcTargetInsetBtn.classList.toggle("active", mode === "inset");
    };
    if (el.srcTargetMainBtn) el.srcTargetMainBtn.addEventListener("click", () => setSrcTarget("main"));
    if (el.srcTargetAddBtn) el.srcTargetAddBtn.addEventListener("click", () => setSrcTarget("add"));
    if (el.srcTargetInsetBtn) el.srcTargetInsetBtn.addEventListener("click", () => setSrcTarget("inset"));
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
      state.aiConfig.fewShotExamples = DEFAULT_FEW_SHOT;
      state.aiConfig.styleVersion = STYLE_VERSION;
      saveAiConfig();
      syncAiSettingsUI();
      toast("รีเซ็ตสไตล์ AI เป็นค่าเริ่มต้นโทนพี่มรรคแล้ว");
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

    // Mobile sticky preview expand/compact toggle
    if (el.previewSizeToggleBtn) {
      el.previewSizeToggleBtn.addEventListener("click", () => {
        const col = el.canvasPreviewBox?.closest(".studio-preview-col");
        if (!col) return;
        const expanded = col.classList.toggle("is-mobile-expanded");
        el.previewSizeToggleBtn.textContent = expanded ? "ย่อพรีวิว" : "ขยายใหญ่";
      });
    }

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
    applyStudioDefaults(true);
    renderCollageControls();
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

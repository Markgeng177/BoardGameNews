(() => {
  const ACCENT = "#95E449";
  const BAMBOO = "#68B230";
  const BAMBOO_LIGHT = "#7AC143";

  const BRANCHES = [
    { name: "หลังมอ มข.", detail: "U-Center (เปิดถึงเที่ยงคืน · โซน TCG)" },
    { name: "เซ็นทรัลขอนแก่น", detail: "ชั้น 5" },
    { name: "เซ็นทรัลโคราช", detail: "ชั้น 4 หน้า SF Cinema" },
    { name: "เซ็นทรัลอุดร", detail: "ชั้น 5" },
    { name: "เซ็นทรัลอยุธยา", detail: "ชั้น 2 ตรงข้าม SF Cinema" },
  ];

  // =========================================================
  // COLLAGE LAYOUT DEFINITIONS (1 to 6 photos, portrait & landscape)
  // Coordinates are normalized [x, y, w, h] in 0..1 within target region
  // =========================================================
  const COLLAGE_LAYOUTS = {
    1: [
      { id: "1-full", label: "1 รูปเต็มกรอบ", rects: [[0, 0, 1, 1]] },
    ],
    2: [
      { id: "2-cols", label: "2 ซ้าย-ขวา (แนวตั้ง)", rects: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
      { id: "2-rows", label: "2 บน-ล่าง (แนวนอน)", rects: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
      { id: "2-asym-lr", label: "2 ซ้ายใหญ่ 62/38", rects: [[0, 0, 0.62, 1], [0.62, 0, 0.38, 1]] },
      { id: "2-asym-tb", label: "2 บนใหญ่ 62/38", rects: [[0, 0, 1, 0.62], [0, 0.62, 1, 0.38]] },
    ],
    3: [
      { id: "3-bento-top", label: "3 บนใหญ่ + ล่าง 2", rects: [[0, 0, 1, 0.56], [0, 0.56, 0.5, 0.44], [0.5, 0.56, 0.5, 0.44]] },
      { id: "3-bento-left", label: "3 ซ้ายใหญ่ + ขวา 2 (แนวตั้ง)", rects: [[0, 0, 0.56, 1], [0.56, 0, 0.44, 0.5], [0.56, 0.5, 0.44, 0.5]] },
      { id: "3-bento-right", label: "3 ซ้าย 2 + ขวาใหญ่", rects: [[0, 0, 0.44, 0.5], [0, 0.5, 0.44, 0.5], [0.44, 0, 0.56, 1]] },
      { id: "3-cols", label: "3 คอลัมน์แนวตั้ง", rects: [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]] },
      { id: "3-rows", label: "3 แถวแนวนอน", rects: [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]] },
    ],
    4: [
      { id: "4-grid", label: "4 กริด 2×2", rects: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
      { id: "4-top-big", label: "4 บนใหญ่ + ล่าง 3", rects: [[0, 0, 1, 0.56], [0, 0.56, 1 / 3, 0.44], [1 / 3, 0.56, 1 / 3, 0.44], [2 / 3, 0.56, 1 / 3, 0.44]] },
      { id: "4-left-big", label: "4 ซ้ายใหญ่ + ขวา 3 (แนวตั้ง)", rects: [[0, 0, 0.58, 1], [0.58, 0, 0.42, 1 / 3], [0.58, 1 / 3, 0.42, 1 / 3], [0.58, 2 / 3, 0.42, 1 / 3]] },
      { id: "4-mosaic", label: "4 โมเสกสลับขนาด", rects: [[0, 0, 0.6, 0.54], [0.6, 0, 0.4, 0.54], [0, 0.54, 0.4, 0.46], [0.4, 0.54, 0.6, 0.46]] },
    ],
    5: [
      { id: "5-2top-3bot", label: "5 บน 2 + ล่าง 3", rects: [[0, 0, 0.5, 0.52], [0.5, 0, 0.5, 0.52], [0, 0.52, 1 / 3, 0.48], [1 / 3, 0.52, 1 / 3, 0.48], [2 / 3, 0.52, 1 / 3, 0.48]] },
      { id: "5-3top-2bot", label: "5 บน 3 + ล่าง 2", rects: [[0, 0, 1 / 3, 0.46], [1 / 3, 0, 1 / 3, 0.46], [2 / 3, 0, 1 / 3, 0.46], [0, 0.46, 0.5, 0.54], [0.5, 0.46, 0.5, 0.54]] },
      { id: "5-left-big", label: "5 ซ้ายใหญ่ + ขวา 2×2 (แนวตั้ง)", rects: [[0, 0, 0.48, 1], [0.48, 0, 0.26, 0.5], [0.74, 0, 0.26, 0.5], [0.48, 0.5, 0.26, 0.5], [0.74, 0.5, 0.26, 0.5]] },
      { id: "5-top-big", label: "5 บนใหญ่ + ล่าง 4", rects: [[0, 0, 1, 0.54], [0, 0.54, 0.25, 0.46], [0.25, 0.54, 0.25, 0.46], [0.5, 0.54, 0.25, 0.46], [0.75, 0.54, 0.25, 0.46]] },
    ],
    6: [
      { id: "6-grid-3x2", label: "6 กริด 3×2 (แนวนอน)", rects: [[0, 0, 1 / 3, 0.5], [1 / 3, 0, 1 / 3, 0.5], [2 / 3, 0, 1 / 3, 0.5], [0, 0.5, 1 / 3, 0.5], [1 / 3, 0.5, 1 / 3, 0.5], [2 / 3, 0.5, 1 / 3, 0.5]] },
      { id: "6-grid-2x3", label: "6 กริด 2×3 (แนวตั้ง)", rects: [[0, 0, 0.5, 1 / 3], [0.5, 0, 0.5, 1 / 3], [0, 1 / 3, 0.5, 1 / 3], [0.5, 1 / 3, 0.5, 1 / 3], [0, 2 / 3, 0.5, 1 / 3], [0.5, 2 / 3, 0.5, 1 / 3]] },
      { id: "6-hero-5", label: "6 บนใหญ่ 2 + ล่าง 4", rects: [[0, 0, 0.5, 0.56], [0.5, 0, 0.5, 0.56], [0, 0.56, 0.25, 0.44], [0.25, 0.56, 0.25, 0.44], [0.5, 0.56, 0.25, 0.44], [0.75, 0.56, 0.25, 0.44]] },
      { id: "6-left-2-right-4", label: "6 ซ้ายใหญ่ 2 + ขวา 4", rects: [[0, 0, 0.52, 0.5], [0, 0.5, 0.52, 0.5], [0.52, 0, 0.24, 0.5], [0.76, 0, 0.24, 0.5], [0.52, 0.5, 0.24, 0.5], [0.76, 0.5, 0.24, 0.5]] },
    ],
  };

  // =========================================================
  // 10 MODERN PHOTO-FORWARD STORE TEMPLATES
  // =========================================================
  const STORE_TEMPLATES = [
    { id: "bento", name: "1. Warm Bento Cream", desc: "พื้นครีมอุ่น · กริดรูปเด่น · สไตล์นิตยสาร", badge: "ฮิต" },
    { id: "polaroid", name: "2. Festive Bamboo Polaroid", desc: "พื้นเขียวไผ่แบรนด์ · กรอบโพลารอยด์ 1-6 รูป", badge: "เทศกาล" },
    { id: "cinematic", name: "3. Warm Cinematic Full", desc: "รูปเต็มใบ 100% · เงาอุ่น Espresso · คู่แฝดข่าว", badge: "คู่แฝด" },
    { id: "midnight", name: "4. Midnight Gallery", desc: "พื้นชาร์โคลเท่ · คอลลาจขอบโค้งสว่างสดใส", badge: "โมเดิร์น" },
    { id: "kinfolk", name: "5. Clean White Magazine", desc: "กรอบขาวคลีน · พื้นที่รูป 68% · พาดหัวคม", badge: "คลีน" },
    { id: "split_green", name: "6. Vibrant Split Bamboo", desc: "ครึ่งบนรูปสดเต็มขอบ · ครึ่งล่างแถบเขียวไผ่", badge: "สดใส" },
    { id: "filmstrip", name: "7. Studio Filmstrip", desc: "สไตล์ฟิล์มสตริปสมัยใหม่ · โชว์ช็อตบรรยากาศ", badge: "ฟิล์ม" },
    { id: "ribbon", name: "8. Bold Ribbon Overlay", desc: "รูปเต็มใบ 100% · แถบพาดหัวริบบิ้นเด่นกลาง/ล่าง", badge: "สะดุดตา" },
    { id: "sage", name: "9. Soft Sage Cafe", desc: "พื้นเขียวเซจพาสเทลอบอุ่น · การ์ดรูปขอบขาวนุ่ม", badge: "คาเฟ่" },
    { id: "glass", name: "10. Frosted Glass Poster", desc: "รูปเต็มใบ 100% · การ์ดกระจกฝ้าขาวลอยคลีนๆ", badge: "แพง" },
  ];

  function getLayoutsForCount(count) {
    const c = Math.max(1, Math.min(6, count || 1));
    return COLLAGE_LAYOUTS[c] || COLLAGE_LAYOUTS[1];
  }

  function resolveLayout(count, layoutId) {
    const list = getLayoutsForCount(count);
    return list.find((l) => l.id === layoutId) || list[0];
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCoverImageInBox(ctx, img, x, y, w, h, opts = {}) {
    const zoom = opts.zoom || 1;
    const offsetPct = (opts.offsetY || 0) / 100;
    const radius = opts.radius || 0;

    ctx.save();
    if (radius > 0) {
      roundRectPath(ctx, x, y, w, h, radius);
      ctx.clip();
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }

    if (img) {
      if (zoom < 1) {
        ctx.fillStyle = "#121714";
        ctx.fillRect(x, y, w, h);
      }
      const ir = img.width / img.height;
      const br = w / h;
      let dw, dh;
      if (ir > br) {
        dh = h * zoom;
        dw = dh * ir;
      } else {
        dw = w * zoom;
        dh = dw / ir;
      }
      const dx = x + (w - dw) / 2;
      const maxShiftY = Math.max(40, Math.abs(dh - h) / 2 + 40);
      const dy = y + (h - dh) / 2 + offsetPct * maxShiftY;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      // Clean placeholder slot when no image yet
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, opts.placeholderBgA || "#1c2420");
      grad.addColorStop(1, opts.placeholderBgB || "#111614");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.font = `600 22px "Prompt", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("วางรูปบรรยากาศร้าน", x + w / 2, y + h / 2);
    }

    // Optional tag pill in bottom-left corner of cell
    if (opts.tag) {
      ctx.font = `600 18px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const tw = ctx.measureText(opts.tag).width;
      const pw = tw + 28;
      const ph = 36;
      const px = x + 14;
      const py = y + h - ph - 14;
      roundRectPath(ctx, px, py, pw, ph, 999);
      ctx.fillStyle = "rgba(18, 23, 19, 0.78)";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.tag, px + 14, py + ph / 2 + 1);
    }
    ctx.restore();
  }

  // Renders 1..6 photos inside a region and returns interactive slot hitboxes for Canvas Drag-to-Swap!
  function drawCollageRegion(ctx, photos, region, config = {}) {
    const { x, y, w, h } = region;
    const gap = config.gap ?? 14;
    const radius = config.radius ?? 22;
    const count = Math.max(1, Math.min(6, photos.length || 1));
    const layout = resolveLayout(count, config.layoutId);
    const tags = config.photoTags || [];
    const hitboxes = [];

    layout.rects.forEach((nr, idx) => {
      const rx = x + nr[0] * w;
      const ry = y + nr[1] * h;
      const rw = nr[2] * w;
      const rh = nr[3] * h;

      // Apply clean interior gap without shrinking outer bounding edge
      const leftInset = nr[0] > 0.001 ? gap / 2 : 0;
      const rightInset = nr[0] + nr[2] < 0.999 ? gap / 2 : 0;
      const topInset = nr[1] > 0.001 ? gap / 2 : 0;
      const botInset = nr[1] + nr[3] < 0.999 ? gap / 2 : 0;

      const cx = rx + leftInset;
      const cy = ry + topInset;
      const cw = Math.max(10, rw - leftInset - rightInset);
      const ch = Math.max(10, rh - topInset - botInset);

      const photo = photos[idx] || null;
      const isDragSource = config.dragSourceIdx === idx;
      const isDragOver = config.dragOverIdx === idx && config.dragSourceIdx !== idx;

      if (config.shadow) {
        ctx.save();
        ctx.shadowColor = config.shadow;
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 8;
        roundRectPath(ctx, cx, cy, cw, ch, radius);
        ctx.fillStyle = "#000";
        ctx.fill();
        ctx.restore();
      }

      drawCoverImageInBox(ctx, photo ? photo.img : null, cx, cy, cw, ch, {
        zoom: idx === 0 ? config.zoom || 1 : 1,
        offsetY: idx === 0 ? config.offsetY || 0 : 0,
        radius,
        tag: config.showTags ? tags[idx] || "" : "",
      });

      if (config.borderColor) {
        ctx.save();
        roundRectPath(ctx, cx, cy, cw, ch, radius);
        ctx.strokeStyle = config.borderColor;
        ctx.lineWidth = config.borderWidth || 2;
        ctx.stroke();
        ctx.restore();
      }

      // Visual feedback when user drags on Canvas to swap slots
      if (isDragSource || isDragOver) {
        ctx.save();
        roundRectPath(ctx, cx + 3, cy + 3, cw - 6, ch - 6, Math.max(4, radius - 2));
        ctx.strokeStyle = isDragOver ? ACCENT : "#FFFFFF";
        ctx.lineWidth = 6;
        if (isDragOver) {
          ctx.fillStyle = "rgba(149, 228, 73, 0.24)";
          ctx.fill();
        }
        ctx.stroke();
        ctx.restore();
      }

      hitboxes.push({ idx, x: cx, y: cy, w: cw, h: ch });
    });

    return hitboxes;
  }

  function drawLogo(ctx, logoImg, cx, cy, radius, opts = {}) {
    const mode = opts.logoStyle || "circle"; // "circle" | "clean"
    if (mode === "clean" && logoImg) {
      const box = radius * 2.15;
      const r = logoImg.width / logoImg.height;
      let dw = box, dh = box;
      if (r > 1) dh = box / r;
      else dw = box * r;
      ctx.save();
      if (opts.shadow !== false) {
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
      }
      ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
      return;
    }

    ctx.save();
    if (opts.shadow !== false) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.24)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = opts.ringColor || BAMBOO;
    ctx.lineWidth = Math.max(2.5, radius * 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
    ctx.clip();

    if (logoImg) {
      const box = radius * 1.68;
      const ratio = logoImg.width / logoImg.height;
      let dw = box, dh = box;
      if (ratio > 1) dh = box / ratio;
      else dw = box * ratio;
      ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = "#141A15";
      ctx.font = `800 ${Math.round(radius * 0.55)}px "Prompt", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BGE", cx, cy + 1);
    }
    ctx.restore();
  }

  function drawGrain(ctx, grainPattern, W, H, enabled) {
    if (!enabled || !grainPattern) return;
    ctx.save();
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawRichHeadline(ctx, lines, x, y, lineH, opts = {}) {
    const baseColor = opts.baseColor || "#FFFFFF";
    const hlColor = opts.hlColor || ACCENT;
    const hlBg = opts.hlBg || null;
    const align = opts.align || "left";
    const pillPadX = hlBg ? 14 : 0;
    const pillGap = hlBg ? 8 : 0;

    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    lines.forEach((tokens, idx) => {
      const ly = y + idx * lineH;

      // Merge consecutive tokens with same highlight state so [[เปิดทุกวัน]] renders as ONE clean pill!
      const runs = [];
      for (const tok of tokens) {
        if (!tok.text) continue;
        const prev = runs[runs.length - 1];
        if (prev && prev.highlight === tok.highlight) {
          prev.text += tok.text;
        } else {
          runs.push({ text: tok.text, highlight: tok.highlight });
        }
      }

      // Compute exact width including pill padding & spacing
      const runWidths = runs.map((r) => ctx.measureText(r.text).width);
      let totalW = 0;
      runs.forEach((r, i) => {
        if (r.highlight && hlBg) {
          totalW += pillPadX * 2 + runWidths[i];
          if (i > 0) totalW += pillGap;
          if (i < runs.length - 1) totalW += pillGap;
        } else {
          totalW += runWidths[i];
        }
      });

      const startX = align === "center" ? x - totalW / 2 : x;

      // Pass 1: Draw all highlight pill backgrounds FIRST (never covers any text!)
      if (hlBg) {
        let dx = startX;
        runs.forEach((r, i) => {
          const rw = runWidths[i];
          if (r.highlight) {
            if (i > 0) dx += pillGap;
            ctx.save();
            ctx.shadowColor = "transparent";
            roundRectPath(ctx, dx, ly - 2, rw + pillPadX * 2, lineH * 0.9, 12);
            ctx.fillStyle = hlBg;
            ctx.fill();
            ctx.restore();
            dx += rw + pillPadX * 2;
            if (i < runs.length - 1) dx += pillGap;
          } else {
            dx += rw;
          }
        });
      }

      // Pass 2: Draw all crisp text on top
      let dx = startX;
      runs.forEach((r, i) => {
        const rw = runWidths[i];
        ctx.save();
        if (opts.shadow && !(r.highlight && hlBg)) {
          ctx.shadowColor = opts.shadow;
          ctx.shadowBlur = 22;
          ctx.shadowOffsetY = 6;
        }
        if (r.highlight && hlBg) {
          if (i > 0) dx += pillGap;
          ctx.fillStyle = hlColor;
          ctx.fillText(r.text, dx + pillPadX, ly);
          dx += rw + pillPadX * 2;
          if (i < runs.length - 1) dx += pillGap;
        } else {
          ctx.fillStyle = r.highlight ? hlColor : baseColor;
          ctx.fillText(r.text, dx, ly);
          dx += rw;
        }
        ctx.restore();
      });
    });
    ctx.restore();
  }

  // Modern 2027 Editorial Top-Right Tag (NO generic AI bubble/pill!)
  function drawEditorialTag(ctx, rightX, centerY, text, opts = {}) {
    const label = String(text || "").trim().toUpperCase();
    if (!label) return;
    const scale = opts.scale || 1;
    const fontSize = Math.round(18 * Math.min(1.25, Math.max(0.9, scale)));
    const barColor = opts.barColor || BAMBOO;
    const textColor = opts.color || "#151B16";
    const barH = Math.round(22 * Math.min(1.2, scale));

    ctx.save();
    ctx.font = `700 ${fontSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    if (opts.shadow) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
    }
    const tw = ctx.measureText(label).width;
    const textX = rightX - tw;

    // Crisp architectural vertical accent bar to the left of the tag
    ctx.fillStyle = barColor;
    roundRectPath(ctx, textX - 14, centerY - barH / 2, 4, barH, 2);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(label, rightX, centerY + 1);
    ctx.restore();
  }

  function drawPill(ctx, x, y, text, opts = {}) {
    // Route all store top-right badges through the modern editorial tag style
    const centerY = y + (opts.h ? opts.h / 2 : 21);
    drawEditorialTag(ctx, x, centerY, text.replace(/^[●•\s]+/, ""), {
      barColor: opts.barColor || (opts.color === "#101A0C" || opts.color === "#141915" ? ACCENT : BAMBOO),
      color: opts.textColor || (opts.bg === BAMBOO || opts.bg === "#193112" ? "#151B16" : "#FFFFFF"),
      shadow: opts.shadow,
      scale: opts.scale || 1,
    });
  }

  function drawDarkFooterBox(ctx, x, y, w, opts = {}) {
    const h = 114;
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 22);
    ctx.fillStyle = opts.bg || "#151B16";
    ctx.fill();
    if (opts.border) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    const keys = "มี GM สอนเล่นมือใหม่   •   1,000+ บอร์ดเกม   •   Nintendo Switch";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `700 22px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = opts.keyColor || ACCENT;
    ctx.fillText(keys, x + w / 2, y + 20);

    const brText = "ร้านบอร์ดเกม Board Game Everyday 5 สาขา · หลังมอ มข. · เซ็นทรัลขอนแก่น · โคราช · อุดร · อยุธยา";
    let fs = 20;
    while (fs > 15) {
      ctx.font = `500 ${fs}px "IBM Plex Sans Thai", sans-serif`;
      if (ctx.measureText(brText).width <= w - 44) break;
      fs -= 0.5;
    }
    ctx.fillStyle = opts.textColor || "rgba(255,255,255,0.86)";
    ctx.fillText(brText, x + w / 2, y + 64);
    ctx.restore();
    return h;
  }

  function drawTwoLineBranchFooter(ctx, x, y, w, darkText = false) {
    ctx.save();
    ctx.fillStyle = darkText ? "rgba(20,25,21,0.18)" : "rgba(255,255,255,0.22)";
    ctx.fillRect(x, y, w, 1.5);

    const l1 = "ร้านบอร์ดเกม Board Game Everyday 5 สาขา";
    const l2 = "หลังมอ มข. · เซ็นทรัลขอนแก่น · เซ็นทรัลโคราช · เซ็นทรัลอุดร · เซ็นทรัลอยุธยา";

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 26px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = darkText ? "#141915" : "#FFFFFF";
    ctx.fillText(l1, x, y + 18);

    let fs = 23;
    while (fs > 16) {
      ctx.font = `500 ${fs}px "IBM Plex Sans Thai", sans-serif`;
      if (ctx.measureText(l2).width <= w) break;
      fs -= 0.5;
    }
    ctx.fillStyle = darkText ? "#465348" : "rgba(255,255,255,0.82)";
    ctx.fillText(l2, x, y + 54);
    ctx.restore();
  }

  function drawKeysStrip(ctx, x, y, w, style = "glass") {
    const features = ["มี GM สอนเล่นมือใหม่", "1,000+ บอร์ดเกม", "Nintendo Switch"];
    const gap = 12;
    const cw = (w - gap * 2) / 3;
    const ch = 50;
    features.forEach((f, i) => {
      const cx = x + i * (cw + gap);
      ctx.save();
      roundRectPath(ctx, cx, y, cw, ch, 14);
      if (style === "solid") {
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.fillStyle = "#101A0C";
      } else if (style === "sage") {
        ctx.fillStyle = "#E9F5DD";
        ctx.fill();
        ctx.strokeStyle = "#CBE4B4";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#24470E";
      } else {
        ctx.fillStyle = "rgba(149, 228, 73, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "rgba(149, 228, 73, 0.62)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#E9FFCB";
      }
      ctx.font = `700 20px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(f, cx + cw / 2, y + ch / 2 + 1);
      ctx.restore();
    });
    return ch;
  }

  // =========================================================
  // MAIN STORE TEMPLATE DISPATCHER (10 DISTINCT MODERN DESIGNS)
  // =========================================================
  function renderStoreTemplate(ctx, params) {
    const {
      W, H, templateId, photos, layoutId, headline, subhook, badgeText,
      photoTags, fontScale, headerScale = 1, scrimStrength, showFooter, showGrain,
      logoImg, logoStyle, grainPattern, zoom, offsetY,
      wrapRichLines, wrapPlainLines, dragSourceIdx, dragOverIdx,
    } = params;

    const hsBrand = Math.max(0.85, Math.min(1.45, Number(headerScale || 1)));
    const logoR = Math.round(34 * hsBrand);
    const brandFs = Math.round(29 * hsBrand);
    const headerCenterY = 44 + logoR;
    const headerLineY = headerCenterY + logoR + 18;

    const padX = 56;
    const innerW = W - padX * 2;
    const headRaw = headline || "ปีใหม่นี้ [[เปิดทุกวัน]] ทั้ง 5 สาขา!";
    const subRaw = subhook || "31 ธ.ค. – 1 ม.ค. เปิดให้บริการปกติ ชวนเพื่อน แฟน หรือครอบครัวมาสนุกกันได้เลย";
    const badge = (badgeText || "").trim();
    const commonCollage = { layoutId, photoTags, zoom, offsetY, dragSourceIdx, dragOverIdx };

    // ---------------------------------------------------------
    // 1. WARM BENTO CREAM (Approved #1)
    // ---------------------------------------------------------
    if (templateId === "bento") {
      ctx.fillStyle = "#F6F4EE";
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Top bar
      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: BAMBOO });
      ctx.fillStyle = "#151B16";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: BAMBOO, color: "#2D3A2F", scale: hsBrand });
      ctx.fillStyle = "rgba(21,27,22,0.14)";
      ctx.fillRect(padX, headerLineY, innerW, 1.5);

      // Headline + sub
      const hs = Math.round(60 * fontScale);
      const hlh = Math.round(hs * 1.2);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      const headTopY = headerLineY + 24;
      drawRichHeadline(ctx, hLines, padX, headTopY, hlh, { baseColor: "#141915", hlColor: "#101A0C", hlBg: BAMBOO_LIGHT });

      let curY = headTopY + hLines.length * hlh + 10;
      if (subRaw) {
        ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
        const sLines = wrapPlainLines(ctx, subRaw, innerW, 2);
        ctx.fillStyle = "#4A564C";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, padX, curY + i * 36));
        curY += sLines.length * 36 + 20;
      } else {
        curY += 14;
      }

      const footH = showFooter ? 114 + 44 : 44;
      const gridH = Math.max(320, H - curY - footH);
      const hitboxes = drawCollageRegion(ctx, photos, { x: padX, y: curY, w: innerW, h: gridH }, {
        ...commonCollage,
        gap: 16,
        radius: 24,
        showTags: true,
        shadow: "rgba(20,30,18,0.11)",
      });

      if (showFooter) drawDarkFooterBox(ctx, padX, H - 150, innerW);
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 2. FESTIVE BAMBOO POLAROID (Approved #3)
    // ---------------------------------------------------------
    if (templateId === "polaroid") {
      const grad = ctx.createLinearGradient(0, 0, W * 0.7, H);
      grad.addColorStop(0, "#62AE2B");
      grad.addColorStop(0.55, "#2B6B24");
      grad.addColorStop(1, "#14361A");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const bloom = ctx.createRadialGradient(W * 0.85, H * 0.12, 20, W * 0.85, H * 0.12, 460);
      bloom.addColorStop(0, "rgba(195,250,130,0.34)");
      bloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Header
      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: "#FFFFFF" });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: "#DCFF96", color: "#FFFFFF", shadow: true, scale: hsBrand });

      // Centered festive headline
      const hs = Math.round(64 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      const headTopY = headerLineY + 14;
      drawRichHeadline(ctx, hLines, W / 2, headTopY, hlh, { align: "center", baseColor: "#FFFFFF", hlColor: "#DCFF96", shadow: "rgba(0,0,0,0.22)" });

      let curY = headTopY + hLines.length * hlh + 8;
      if (subRaw) {
        ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
        const sLines = wrapPlainLines(ctx, subRaw, innerW - 40, 2);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, W / 2, curY + i * 35));
        curY += sLines.length * 35 + 22;
      }

      const footH = showFooter ? 160 : 48;
      const areaH = Math.max(360, H - curY - footH);
      const count = Math.max(1, Math.min(6, photos.length || 1));
      const hitboxes = [];

      // Special Polaroid tilted cards for default 1..3 layout, crisp white-framed polaroid grid for custom layouts or 4..6!
      if (count <= 3 && (!layoutId || layoutId === "3-bento-top" || layoutId === "2-cols" || count === 1)) {
        const specs =
          count === 1
            ? [{ x: 110, y: curY + 20, w: 860, h: areaH - 40, rot: -1.4 }]
            : count === 2
              ? [
                  { x: 64, y: curY + 20, w: 510, h: Math.min(430, areaH * 0.64), rot: -3.2 },
                  { x: 500, y: curY + areaH - Math.min(430, areaH * 0.64) - 10, w: 510, h: Math.min(430, areaH * 0.64), rot: 2.8 },
                ]
              : [
                  { x: 66, y: curY + 6, w: 510, h: 360, rot: -2.8 },
                  { x: 540, y: curY + 76, w: 472, h: 335, rot: 3.1, capRight: true },
                  { x: 245, y: curY + areaH - 348, w: 520, h: 342, rot: -1.4 },
                ];
        specs.forEach((sp, idx) => {
          const cx = sp.x + sp.w / 2;
          const cy = sp.y + sp.h / 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((sp.rot * Math.PI) / 180);
          ctx.shadowColor = "rgba(8, 28, 12, 0.38)";
          ctx.shadowBlur = 32;
          ctx.shadowOffsetY = 14;
          roundRectPath(ctx, -sp.w / 2, -sp.h / 2, sp.w, sp.h, 14);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((sp.rot * Math.PI) / 180);
          const photo = photos[idx] || null;
          drawCoverImageInBox(ctx, photo ? photo.img : null, -sp.w / 2 + 14, -sp.h / 2 + 14, sp.w - 28, sp.h - 62, { radius: 8 });
          const tag = (photoTags || [])[idx] || "";
          if (tag) {
            ctx.fillStyle = "#223024";
            ctx.font = `700 20px "Prompt", "IBM Plex Sans Thai", sans-serif`;
            ctx.textAlign = sp.capRight ? "right" : "left";
            ctx.textBaseline = "middle";
            ctx.fillText(tag, sp.capRight ? sp.w / 2 - 20 : -sp.w / 2 + 20, sp.h / 2 - 23);
          }
          if (dragOverIdx === idx && dragSourceIdx !== idx) {
            roundRectPath(ctx, -sp.w / 2 + 3, -sp.h / 2 + 3, sp.w - 6, sp.h - 6, 12);
            ctx.strokeStyle = ACCENT;
            ctx.lineWidth = 6;
            ctx.stroke();
          }
          ctx.restore();
          hitboxes.push({ idx, x: sp.x, y: sp.y, w: sp.w, h: sp.h });
        });
      } else {
        // 4..6 photos or custom chosen layout -> white polaroid-bordered collage grid
        const boxes = drawCollageRegion(ctx, photos, { x: padX, y: curY, w: innerW, h: areaH }, {
          ...commonCollage,
          gap: 18,
          radius: 16,
          borderColor: "#FFFFFF",
          borderWidth: 8,
          showTags: true,
          shadow: "rgba(8,28,12,0.34)",
        });
        hitboxes.push(...boxes);
      }

      if (showFooter) {
        drawDarkFooterBox(ctx, padX, H - 150, innerW, { bg: "rgba(11,28,14,0.78)", border: "rgba(255,255,255,0.18)", keyColor: "#C0F770" });
      }
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 3. WARM CINEMATIC FULL-BLEED (Approved #4 — Twin of News!)
    // ---------------------------------------------------------
    if (templateId === "cinematic") {
      const hitboxes = drawCollageRegion(ctx, photos, { x: 0, y: 0, w: W, h: H }, {
        ...commonCollage,
        gap: photos.length > 1 ? 8 : 0,
        radius: 0,
      });

      // Warm espresso top & bottom scrim
      const s = scrimStrength || 1;
      const topS = ctx.createLinearGradient(0, 0, 0, 230);
      topS.addColorStop(0, "rgba(24,17,10,0.72)");
      topS.addColorStop(1, "rgba(24,17,10,0)");
      ctx.fillStyle = topS;
      ctx.fillRect(0, 0, W, 230);

      const botS = ctx.createLinearGradient(0, H * 0.34, 0, H);
      botS.addColorStop(0, "rgba(22,16,10,0)");
      botS.addColorStop(0.35, `rgba(22,16,10,${Math.min(0.84, 0.52 * s)})`);
      botS.addColorStop(0.68, `rgba(18,14,10,${Math.min(0.96, 0.92 * s)})`);
      botS.addColorStop(1, "rgba(15,12,9,0.98)");
      ctx.fillStyle = botS;
      ctx.fillRect(0, H * 0.34, W, H * 0.66);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Masthead
      const px = 64;
      const iw = W - px * 2;
      const cLogoR = Math.round(36 * hsBrand);
      const cCenterY = 46 + cLogoR;
      drawLogo(ctx, logoImg, px + cLogoR, cCenterY, cLogoR, { logoStyle, ringColor: ACCENT });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.round(31 * hsBrand)}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", px + cLogoR * 2 + 20, cCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - px, cCenterY, badge, { barColor: ACCENT, color: "#FFFFFF", shadow: true, scale: hsBrand });
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(px, cCenterY + cLogoR + 18, iw, 1.5);

      // Bottom-up editorial stack
      let botY = H - 52;
      if (showFooter) {
        drawTwoLineBranchFooter(ctx, px, H - 134, iw, false);
        botY = H - 156;
      }
      const ch = drawKeysStrip(ctx, px, botY - 50, iw, "glass");
      botY -= ch + 24;

      if (subRaw) {
        ctx.font = `500 28px "IBM Plex Sans Thai", sans-serif`;
        const sLines = wrapPlainLines(ctx, subRaw, iw, 2);
        const sh = sLines.length * 40;
        botY -= sh;
        ctx.fillStyle = "rgba(255,248,240,0.90)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, px, botY + i * 40));
        botY -= 16;
      }

      const hs = Math.round(70 * fontScale);
      const hlh = Math.round(hs * 1.16);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, iw, 3);
      drawRichHeadline(ctx, hLines, px, botY - hLines.length * hlh, hlh, { baseColor: "#FFFFFF", hlColor: ACCENT, shadow: "rgba(0,0,0,0.5)" });
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 4. MIDNIGHT GALLERY COLLAGE (Dark modern photo-forward)
    // ---------------------------------------------------------
    if (templateId === "midnight") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#111613");
      bg.addColorStop(1, "#090D0B");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const glow = ctx.createRadialGradient(W * 0.85, H * 0.1, 10, W * 0.85, H * 0.1, 440);
      glow.addColorStop(0, "rgba(149,228,73,0.16)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: ACCENT });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: ACCENT, color: "#E9F5E3", scale: hsBrand });

      // Dynamically measure text block so collage & typography NEVER overlap
      const hs = Math.round(58 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
      const sLines = subRaw ? wrapPlainLines(ctx, subRaw, innerW, 2) : [];

      const footH = showFooter ? 150 : 48;
      const textBlockH = hLines.length * hlh + (sLines.length ? sLines.length * 34 + 10 : 0) + 34;
      const gridTop = headerLineY + 12;
      const gridH = Math.max(420, H - gridTop - footH - textBlockH);
      const hitboxes = drawCollageRegion(ctx, photos, { x: padX, y: gridTop, w: innerW, h: gridH }, {
        ...commonCollage,
        gap: 14,
        radius: 22,
        borderColor: "rgba(255,255,255,0.12)",
        borderWidth: 1.5,
        showTags: true,
      });

      const headY = gridTop + gridH + 24;
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      drawRichHeadline(ctx, hLines, padX, headY, hlh, { baseColor: "#FFFFFF", hlColor: ACCENT });

      let sy = headY + hLines.length * hlh + 8;
      if (sLines.length) {
        ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "rgba(235,244,236,0.78)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, padX, sy + i * 34));
      }

      if (showFooter) drawTwoLineBranchFooter(ctx, padX, H - 134, innerW, false);
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 5. CLEAN WHITE MAGAZINE (Kinfolk / Monocle Photo Field)
    // ---------------------------------------------------------
    if (templateId === "kinfolk") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Minimal editorial header
      const kLogoR = Math.round(30 * hsBrand);
      const kCenterY = 44 + kLogoR;
      const kLineY = kCenterY + kLogoR + 14;
      drawLogo(ctx, logoImg, padX + kLogoR, kCenterY, kLogoR, { logoStyle, ringColor: "#141915", shadow: false });
      ctx.fillStyle = "#141915";
      ctx.font = `800 ${Math.round(26 * hsBrand)}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("BOARD GAME EVERYDAY", padX + kLogoR * 2 + 16, kCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, kCenterY, badge, { barColor: BAMBOO, color: "#141915", scale: hsBrand });
      ctx.fillStyle = "#141915";
      ctx.fillRect(padX, kLineY, innerW, 2);

      const hs = Math.round(58 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
      const sLines = subRaw ? wrapPlainLines(ctx, subRaw, innerW, 2) : [];

      const footH = showFooter ? 150 : 48;
      const textBlockH = hLines.length * hlh + (sLines.length ? sLines.length * 34 + 10 : 0) + 34;
      const gridTop = kLineY + 20;
      const gridH = Math.max(420, H - gridTop - footH - textBlockH);

      const hitboxes = drawCollageRegion(ctx, photos, { x: padX, y: gridTop, w: innerW, h: gridH }, {
        ...commonCollage,
        gap: 12,
        radius: 6,
        showTags: false,
      });

      const headY = gridTop + gridH + 24;
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      drawRichHeadline(ctx, hLines, padX, headY, hlh, { baseColor: "#141915", hlColor: BAMBOO });

      const sy = headY + hLines.length * hlh + 8;
      if (sLines.length) {
        ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "#525E54";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, padX, sy + i * 34));
      }

      if (showFooter) drawTwoLineBranchFooter(ctx, padX, H - 134, innerW, true);
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 6. VIBRANT SPLIT BAMBOO (Top edge-to-edge photos, bottom deep bamboo band)
    // ---------------------------------------------------------
    if (templateId === "split_green") {
      const px = 60;
      const iw = W - px * 2;
      const hs = Math.round(58 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, iw, 2);
      ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
      const sLines = subRaw ? wrapPlainLines(ctx, subRaw, iw, 2) : [];

      const sheetContentH = 40 + hLines.length * hlh + (sLines.length ? sLines.length * 35 + 14 : 10) + 74 + (showFooter ? 142 : 44);
      const sheetY = Math.min(730, H - sheetContentH);
      const splitY = sheetY + 30;

      const hitboxes = drawCollageRegion(ctx, photos, { x: 0, y: 0, w: W, h: splitY }, {
        ...commonCollage,
        gap: photos.length > 1 ? 8 : 0,
        radius: 0,
      });

      // Subtle top scrim & clean floating brand header
      const topS6 = ctx.createLinearGradient(0, 0, 0, 180);
      topS6.addColorStop(0, "rgba(0,0,0,0.52)");
      topS6.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topS6;
      ctx.fillRect(0, 0, W, 180);
      drawLogo(ctx, logoImg, 48 + logoR, headerCenterY, logoR, { logoStyle, ringColor: ACCENT });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", 48 + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - 48, headerCenterY, badge, { barColor: ACCENT, color: "#FFFFFF", shadow: true, scale: hsBrand });

      // Bottom vibrant bamboo sheet
      const sg = ctx.createLinearGradient(0, sheetY, W, H);
      sg.addColorStop(0, "#245C20");
      sg.addColorStop(1, "#123214");
      ctx.save();
      roundRectPath(ctx, 0, sheetY, W, H - sheetY + 40, 38);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.restore();
      drawGrain(ctx, grainPattern, W, H, showGrain);

      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      drawRichHeadline(ctx, hLines, px, sheetY + 38, hlh, { baseColor: "#FFFFFF", hlColor: "#D8FF8D" });

      let cy = sheetY + 38 + hLines.length * hlh + 10;
      if (sLines.length) {
        ctx.font = `500 25px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "rgba(240,255,235,0.88)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, px, cy + i * 35));
        cy += sLines.length * 35 + 20;
      } else {
        cy += 16;
      }

      drawKeysStrip(ctx, px, cy, iw, "solid");
      if (showFooter) drawTwoLineBranchFooter(ctx, px, H - 134, iw, false);
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 7. STUDIO FILMSTRIP (Modern cinema film sprockets + bright shots)
    // ---------------------------------------------------------
    if (templateId === "filmstrip") {
      ctx.fillStyle = "#101211";
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Header
      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: ACCENT });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: ACCENT, color: "#FFFFFF", scale: hsBrand });

      // Headline top
      const hs = Math.round(62 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      const fHeadY = headerLineY + 12;
      drawRichHeadline(ctx, hLines, padX, fHeadY, hlh, { baseColor: "#FFFFFF", hlColor: ACCENT });

      let filmTop = fHeadY + hLines.length * hlh + 14;
      if (subRaw) {
        ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        const sLines = wrapPlainLines(ctx, subRaw, innerW, 1);
        ctx.fillText(sLines[0] || "", padX, filmTop);
        filmTop += 48;
      }

      const filmH = H - filmTop - (showFooter ? 156 : 52);
      // Sprocket strip background
      ctx.fillStyle = "#060706";
      ctx.fillRect(0, filmTop, W, filmH);

      // Draw crisp film sprocket holes top & bottom
      ctx.fillStyle = "#222924";
      for (let sx = 24; sx < W - 24; sx += 56) {
        roundRectPath(ctx, sx, filmTop + 12, 28, 16, 4);
        ctx.fill();
        roundRectPath(ctx, sx, filmTop + filmH - 28, 28, 16, 4);
        ctx.fill();
      }

      const hitboxes = drawCollageRegion(ctx, photos, { x: 28, y: filmTop + 42, w: W - 56, h: filmH - 84 }, {
        ...commonCollage,
        gap: 14,
        radius: 10,
        showTags: true,
      });

      if (showFooter) drawTwoLineBranchFooter(ctx, padX, H - 134, innerW, false);
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 8. BOLD RIBBON OVERLAY (Full-bleed collage + striking cream/ink ribbon)
    // ---------------------------------------------------------
    if (templateId === "ribbon") {
      const hitboxes = drawCollageRegion(ctx, photos, { x: 0, y: 0, w: W, h: H }, {
        ...commonCollage,
        gap: photos.length > 1 ? 8 : 0,
        radius: 0,
      });

      const topS = ctx.createLinearGradient(0, 0, 0, 200);
      topS.addColorStop(0, "rgba(0,0,0,0.62)");
      topS.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topS;
      ctx.fillRect(0, 0, W, 200);

      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: ACCENT });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: ACCENT, color: "#FFFFFF", shadow: true, scale: hsBrand });

      // Bold full-width editorial cream ribbon near lower third
      const hs = Math.round(58 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW - 24, 2);
      ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
      const sLines = subRaw ? wrapPlainLines(ctx, subRaw, innerW - 24, 2) : [];

      const ribbonH = 56 + hLines.length * hlh + (sLines.length ? sLines.length * 34 + 14 : 0) + (showFooter ? 92 : 14);
      const ribbonY = H - ribbonH - 48;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.34)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = "#F6F5EF";
      ctx.fillRect(0, ribbonY, W, ribbonH);
      ctx.fillStyle = BAMBOO_LIGHT;
      ctx.fillRect(0, ribbonY, W, 10);
      ctx.restore();

      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      drawRichHeadline(ctx, hLines, padX, ribbonY + 36, hlh, { baseColor: "#141915", hlColor: "#101A0C", hlBg: BAMBOO_LIGHT });

      let sy = ribbonY + 36 + hLines.length * hlh + 10;
      if (sLines.length) {
        ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "#48544A";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, padX, sy + i * 34));
      }

      if (showFooter) {
        drawTwoLineBranchFooter(ctx, padX, ribbonY + ribbonH - 96, innerW, true);
      }
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 9. SOFT SAGE CAFE (Pastel bamboo-sage lifestyle aesthetic)
    // ---------------------------------------------------------
    if (templateId === "sage") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#EAF4E1");
      bg.addColorStop(1, "#DCECCF");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, grainPattern, W, H, showGrain);

      // Header panda badge + brand
      drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: BAMBOO });
      ctx.fillStyle = "#193112";
      ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
      if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: BAMBOO, color: "#193112", scale: hsBrand });

      // Dynamically measure text block so collage & typography NEVER overlap
      const hs = Math.round(58 * fontScale);
      const hlh = Math.round(hs * 1.18);
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      const hLines = wrapRichLines(ctx, headRaw, innerW, 2);
      ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
      const sLines = subRaw ? wrapPlainLines(ctx, subRaw, innerW, 2) : [];

      const footH = showFooter ? 160 : 48;
      const textBlockH = hLines.length * hlh + (sLines.length ? sLines.length * 34 + 10 : 0) + 36;
      const gridTop = headerLineY + 10;
      const gridH = Math.max(400, H - gridTop - footH - textBlockH);
      const hitboxes = drawCollageRegion(ctx, photos, { x: padX, y: gridTop, w: innerW, h: gridH }, {
        ...commonCollage,
        gap: 16,
        radius: 26,
        borderColor: "#FFFFFF",
        borderWidth: 6,
        showTags: true,
        shadow: "rgba(25, 49, 18, 0.14)",
      });

      const headY = gridTop + gridH + 24;
      ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
      drawRichHeadline(ctx, hLines, padX, headY, hlh, { baseColor: "#172D11", hlColor: "#FFFFFF", hlBg: BAMBOO });

      let cy = headY + hLines.length * hlh + 10;
      if (sLines.length) {
        ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
        ctx.fillStyle = "#3B5234";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        sLines.forEach((l, i) => ctx.fillText(l, padX, cy + i * 34));
      }

      if (showFooter) drawDarkFooterBox(ctx, padX, H - 148, innerW, { bg: "#193112", keyColor: "#B7F568" });
      return hitboxes;
    }

    // ---------------------------------------------------------
    // 10. FROSTED GLASS POSTER (Full-bleed collage + floating white translucent card)
    // ---------------------------------------------------------
    const hitboxes = drawCollageRegion(ctx, photos, { x: 0, y: 0, w: W, h: H }, {
      ...commonCollage,
      gap: photos.length > 1 ? 8 : 0,
      radius: 0,
    });

    const topScrim = ctx.createLinearGradient(0, 0, 0, 210);
    topScrim.addColorStop(0, "rgba(0,0,0,0.58)");
    topScrim.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, 210);

    drawLogo(ctx, logoImg, padX + logoR, headerCenterY, logoR, { logoStyle, ringColor: ACCENT });
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${brandFs}px "Prompt", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Board Game Everyday", padX + logoR * 2 + 18, headerCenterY + 1);
    if (badge) drawEditorialTag(ctx, W - padX, headerCenterY, badge, { barColor: ACCENT, color: "#FFFFFF", shadow: true, scale: hsBrand });

    // Floating Frosted White Card anchored cleanly at bottom
    const cardX = 48;
    const cardW = W - 96;
    const hs = Math.round(56 * fontScale);
    const hlh = Math.round(hs * 1.18);
    ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    const hLines = wrapRichLines(ctx, headRaw, cardW - 72, 2);
    ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
    const sLines = subRaw ? wrapPlainLines(ctx, subRaw, cardW - 72, 2) : [];

    const cardH = 68 + hLines.length * hlh + (sLines.length ? sLines.length * 34 + 14 : 0) + 66 + (showFooter ? 94 : 0);
    const cardY = H - cardH - 44;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.98)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    const ix = cardX + 36;
    const iw = cardW - 72;
    ctx.font = `800 ${hs}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    drawRichHeadline(ctx, hLines, ix, cardY + 34, hlh, { baseColor: "#141915", hlColor: BAMBOO });

    let cy = cardY + 34 + hLines.length * hlh + 10;
    if (sLines.length) {
      ctx.font = `500 24px "IBM Plex Sans Thai", sans-serif`;
      ctx.fillStyle = "#4A564C";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      sLines.forEach((l, i) => ctx.fillText(l, ix, cy + i * 34));
      cy += sLines.length * 34 + 18;
    } else {
      cy += 14;
    }

    drawKeysStrip(ctx, ix, cy, iw, "sage");
    if (showFooter) {
      drawTwoLineBranchFooter(ctx, ix, cardY + cardH - 96, iw, true);
    }

    return hitboxes;
  }

  window.BGEStoreTemplates = {
    COLLAGE_LAYOUTS,
    STORE_TEMPLATES,
    BRANCHES,
    getLayoutsForCount,
    resolveLayout,
    drawCollageRegion,
    drawLogo,
    renderStoreTemplate,
  };
})();

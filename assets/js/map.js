(function (root) {
  let scale = 1;
  let baseScale = 1;
  let baseTy = 0;
  let tx = 0;
  let ty = 0;
  let moved = false;
  let bound = false;
  let animFrameId = null;
  let transformCallback = null;

  function computeFitMetrics() {
    const svg = document.getElementById("mapSvg");
    const fallback = {
      fitScale: 1,
      fitTy: 0,
      svgLeft: -125,
      svgRight: 1050,
      svgTop: -10,
      svgBottom: 890,
      padTopSvg: 55,
      padBottomSvg: 155,
      padSideSvg: 18,
      svgMidX: 462.5,
      svgMidY: 440,
      ready: false
    };
    if (!svg) return fallback;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return fallback;

    const pxScale = Math.min(rect.width / 1175, rect.height / 900);
    const visSvgW = rect.width / pxScale;
    const visSvgH = rect.height / pxScale;
    const svgLeft = -125 - (visSvgW - 1175) / 2;
    const svgRight = 1050 + (visSvgW - 1175) / 2;
    const svgTop = -10 - (visSvgH - 900) / 2;
    const svgBottom = 890 + (visSvgH - 900) / 2;

    const padTopSvg = 72 / pxScale;
    const padBottomSvg = 235 / pxScale;
    const padSideSvg = 18 / pxScale;
    const availSvgH = Math.max(200, visSvgH - padTopSvg - padBottomSvg);

    const fitScale = availSvgH / 850;
    const fitTy = (svgTop + padTopSvg) - 15 * fitScale;
    return {
      fitScale,
      fitTy,
      svgLeft,
      svgRight,
      svgTop,
      svgBottom,
      padTopSvg,
      padBottomSvg,
      padSideSvg,
      svgMidX: (svgLeft + svgRight) / 2,
      svgMidY: svgTop + padTopSvg + availSvgH / 2,
      ready: true
    };
  }

  function clampValues(nextTx, nextTy, nextScale) {
    const m = computeFitMetrics();
    baseScale = Math.max(0.5, m.fitScale);
    baseTy = m.fitTy;

    const sheetOpen = document.getElementById("mapStationSheet")?.classList.contains("is-open");
    const routeSheetOpen = document.getElementById("mapRouteSheet")?.classList.contains("is-open");
    const anySheetOpen = !!(sheetOpen || routeSheetOpen);
    const minS = routeSheetOpen ? Math.max(0.45, baseScale * 0.55) : baseScale;
    const maxS = Math.max(4.5, baseScale * 3.8);
    const s = Math.min(maxS, Math.max(minS, nextScale));

    let minTx = (m.svgRight - m.padSideSvg) - 1040 * s;
    let maxTx = (m.svgLeft + m.padSideSvg) - (-110) * s;
    if (minTx > maxTx) {
      const centerTx = m.svgMidX - 462.5 * s;
      minTx = centerTx;
      maxTx = centerTx;
    }

    const svgRect = document.getElementById("mapSvg")?.getBoundingClientRect();
    const pxScale = svgRect && svgRect.width && svgRect.height ? Math.min(svgRect.width / 1175, svgRect.height / 900) : 1;
    const extraBottomSvg = anySheetOpen && svgRect ? (svgRect.height * 0.52) / pxScale : 0;

    let clampedTy;
    if (s <= baseScale + 0.03 && !anySheetOpen) {
      clampedTy = baseTy;
    } else {
      const minTy = (m.svgBottom - m.padBottomSvg - extraBottomSvg) - 865 * s;
      const maxTy = (m.svgTop + m.padTopSvg) - 15 * s;
      clampedTy = minTy > maxTy ? m.svgMidY - 440 * s : Math.min(maxTy, Math.max(minTy, nextTy));
    }

    return {
      tx: Math.min(maxTx, Math.max(minTx, nextTx)),
      ty: clampedTy,
      scale: s
    };
  }

  function applyTransform() {
    const clamped = clampValues(tx, ty, scale);
    tx = clamped.tx;
    ty = clamped.ty;
    scale = clamped.scale;
    const g = document.getElementById("mapViewport");
    if (g) {
      g.setAttribute("transform", `translate(${tx} ${ty}) scale(${scale})`);
    }
    if (typeof transformCallback === "function") transformCallback();
  }

  function cancelAnim() {
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function animateTransformTo(targetTx, targetTy, targetScale, durationMs = 240) {
    cancelAnim();
    const clamped = clampValues(targetTx, targetTy, targetScale);
    const startTx = tx;
    const startTy = ty;
    const startScale = scale;
    const startTime = performance.now();

    function step(now) {
      const p = Math.min(1, (now - startTime) / durationMs);
      const ease = 1 - Math.pow(1 - p, 3);
      tx = startTx + (clamped.tx - startTx) * ease;
      ty = startTy + (clamped.ty - startTy) * ease;
      scale = startScale + (clamped.scale - startScale) * ease;
      applyTransform();
      if (p < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        animFrameId = null;
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function centerOnStation(stationId, animated = true) {
    const core = root.SMS_CORE;
    const st = core ? core.getStation(stationId) : null;
    if (!st) return;
    const m = computeFitMetrics();
    const targetScale = Math.max(scale, m.fitScale);
    const targetTx = m.svgMidX - st.x * targetScale;
    const targetTy = targetScale <= m.fitScale + 0.03 ? m.fitTy : m.svgMidY - st.y * targetScale;
    if (animated) animateTransformTo(targetTx, targetTy, targetScale, 260);
    else {
      tx = targetTx;
      ty = targetTy;
      scale = targetScale;
      applyTransform();
    }
  }

  function resetView() {
    const m = computeFitMetrics();
    animateTransformTo(m.svgMidX - 320 * m.fitScale, m.fitTy, m.fitScale, 240);
  }

  function focusStationAboveSheet(stationId) {
    const core = root.SMS_CORE;
    const st = core ? core.getStation(stationId) : null;
    const svg = document.getElementById("mapSvg");
    if (!st || !svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const m = computeFitMetrics();
    const pxScale = Math.min(rect.width / 1175, rect.height / 900);
    const targetScale = Math.max(scale, baseScale * 1.18);
    const upperY = m.svgTop + (rect.height * 0.28) / pxScale;
    animateTransformTo(m.svgMidX - st.x * targetScale, upperY - st.y * targetScale, targetScale, 280);
  }

  function fitItineraryToTopHalf(itin) {
    const core = root.SMS_CORE;
    const svg = document.getElementById("mapSvg");
    if (!core || !svg || !itin || !itin.legs || itin.legs.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const leg of itin.legs) {
      for (const sid of leg.stopIds || []) {
        const st = core.getStation(sid);
        if (!st) continue;
        minX = Math.min(minX, st.x);
        maxX = Math.max(maxX, st.x);
        minY = Math.min(minY, st.y);
        maxY = Math.max(maxY, st.y);
      }
    }
    if (!Number.isFinite(minX)) return;

    const pad = 72;
    const routeW = Math.max(140, maxX - minX + pad * 2);
    const routeH = Math.max(120, maxY - minY + pad * 2);
    const midX = (minX + maxX) * 0.5;
    const midY = (minY + maxY) * 0.5;

    const m = computeFitMetrics();
    const pxScale = Math.min(rect.width / 1175, rect.height / 900);
    const availTopY = m.svgTop + 62 / pxScale;
    const availBotY = m.svgTop + (rect.height * 0.46) / pxScale;
    const availH = Math.max(120, availBotY - availTopY);
    const availW = Math.max(160, (m.svgRight - m.svgLeft) - 2 * m.padSideSvg);

    const minS = Math.max(0.45, baseScale * 0.55);
    const maxS = baseScale * 1.45;
    const targetScale = Math.min(maxS, Math.max(minS, Math.min(availW / routeW, availH / routeH)));
    const targetTx = m.svgMidX - midX * targetScale;
    const targetTy = (availTopY + availBotY) * 0.5 - midY * targetScale;
    animateTransformTo(targetTx, targetTy, targetScale, 300);
  }

  function zoomBy(factor) {
    const m = computeFitMetrics();
    const maxS = Math.max(4.5, baseScale * 3.8);
    const next = Math.min(maxS, Math.max(baseScale, scale * factor));
    const nextTx = m.svgMidX - ((m.svgMidX - tx) * next) / scale;
    const nextTy = m.svgMidY - ((m.svgMidY - ty) * next) / scale;
    animateTransformTo(nextTx, nextTy, next, 200);
  }

  function getPxToSvg() {
    const svg = document.getElementById("mapSvg");
    if (!svg) return 1.4;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return 1.4;
    return Math.max(1175 / rect.width, 900 / rect.height);
  }

  function clientToSvgPoint(clientX, clientY) {
    const svg = document.getElementById("mapSvg");
    if (!svg) return { x: 460, y: 440 };
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 460, y: 440 };
    const pxScale = Math.min(rect.width / 1175, rect.height / 900);
    const renderedW = 1175 * pxScale;
    const renderedH = 900 * pxScale;
    const offsetX = rect.left + (rect.width - renderedW) * 0.5;
    const offsetY = rect.top + (rect.height - renderedH) * 0.5;
    return {
      x: -125 + (clientX - offsetX) / pxScale,
      y: -10 + (clientY - offsetY) / pxScale
    };
  }

  function getStationScreenPos(stationId) {
    const core = root.SMS_CORE;
    const svg = document.getElementById("mapSvg");
    const st = core ? core.getStation(stationId) : null;
    if (!svg || !st) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const pxScale = Math.min(rect.width / 1175, rect.height / 900);
    const renderedW = 1175 * pxScale;
    const renderedH = 900 * pxScale;
    const offsetX = rect.left + (rect.width - renderedW) * 0.5;
    const offsetY = rect.top + (rect.height - renderedH) * 0.5;
    const vx = st.x * scale + tx;
    const vy = st.y * scale + ty;
    return {
      x: offsetX + (vx - -125) * pxScale,
      y: offsetY + (vy - -10) * pxScale
    };
  }

  function setOnTransformChange(fn) {
    transformCallback = fn;
  }

  function bindStageEvents() {
    if (bound) return;
    const stage = document.getElementById("mapStage");
    if (!stage) return;
    bound = true;

    const pointers = new Map();
    let pinchLastDist = 0;
    let pinchLastMid = null;
    let panAccum = 0;

    function getPinchState() {
      const pts = [...pointers.values()];
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      return {
        dist: Math.hypot(dx, dy),
        mid: { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 }
      };
    }

    stage.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      cancelAnim();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        moved = false;
        panAccum = 0;
        pinchLastDist = 0;
        pinchLastMid = null;
      } else if (pointers.size === 2) {
        const ps = getPinchState();
        pinchLastDist = ps.dist;
        pinchLastMid = ps.mid;
        moved = true;
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const pxToSvg = getPxToSvg();

      const sheetOpen = !!document.getElementById("mapStationSheet")?.classList.contains("is-open");
      const routeSheetOpen = !!document.getElementById("mapRouteSheet")?.classList.contains("is-open");
      const minS = routeSheetOpen ? Math.max(0.45, baseScale * 0.55) : baseScale;

      if (pointers.size === 1) {
        panAccum += Math.hypot(dx, dy);
        if (panAccum > 3) moved = true;
        tx += dx * pxToSvg;
        if (scale > baseScale + 0.03 || sheetOpen || routeSheetOpen) ty += dy * pxToSvg;
        applyTransform();
      } else if (pointers.size >= 2) {
        const ps = getPinchState();
        if (pinchLastDist > 0 && ps.dist > 0 && pinchLastMid) {
          const factor = ps.dist / pinchLastDist;
          const maxS = Math.max(4.5, baseScale * 3.8);
          const nextScale = Math.min(maxS, Math.max(minS, scale * factor));
          const svgMid = clientToSvgPoint(ps.mid.x, ps.mid.y);
          const midDx = (ps.mid.x - pinchLastMid.x) * pxToSvg;
          const midDy = (ps.mid.y - pinchLastMid.y) * pxToSvg;

          tx = svgMid.x - ((svgMid.x - tx) * nextScale) / scale + midDx;
          ty = svgMid.y - ((svgMid.y - ty) * nextScale) / scale + midDy;
          scale = nextScale;
          applyTransform();
          moved = true;
        }
        pinchLastDist = ps.dist;
        pinchLastMid = ps.mid;
      }
    });

    function endPointer(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) {
        pinchLastDist = 0;
        pinchLastMid = null;
      }
      if (pointers.size === 0) {
        setTimeout(() => {
          moved = false;
        }, 0);
      }
    }

    window.addEventListener("pointerup", endPointer);
    window.addEventListener("pointercancel", endPointer);

    stage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        cancelAnim();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        const routeSheetOpen = !!document.getElementById("mapRouteSheet")?.classList.contains("is-open");
        const minS = routeSheetOpen ? Math.max(0.45, baseScale * 0.55) : baseScale;
        const maxS = Math.max(4.5, baseScale * 3.8);
        const nextScale = Math.min(maxS, Math.max(minS, scale * factor));
        const pt = clientToSvgPoint(e.clientX, e.clientY);
        tx = pt.x - ((pt.x - tx) * nextScale) / scale;
        ty = pt.y - ((pt.y - ty) * nextScale) / scale;
        scale = nextScale;
        applyTransform();
      },
      { passive: false }
    );
  }

  let didInitialFit = false;

  function renderMap() {
    const svg = document.getElementById("mapSvg");
    const r = root.SMS_MAP_RENDERER;
    if (!svg || !r) return;
    const core = root.SMS_CORE;
    const stations = core.getStations();
    const lines = core.getLines();
    const geo = root.SMS_MAP_GEO || { polygons: [], watermarks: [] };
    const hi = core.state.highlightedItinerary;
    const curLocId = core.state.mockLocation;

    const hiStations = new Set();
    const hiLines = new Set();
    if (hi) {
      for (const leg of hi.legs) {
        hiLines.add(leg.lineId);
        for (const sid of leg.stopIds) hiStations.add(sid);
      }
    }

    svg.innerHTML = "";
    const vp = r.svgEl("g", { id: "mapViewport" });
    svg.appendChild(vp);

    r.renderGeography(vp, geo);
    r.renderLines(vp, lines, stations, {
      hiLines,
      hiLegs: hi ? hi.legs : null,
      raceDayActive: core.isRaceDayActive(),
      devMode: core.state.devMode
    });
    r.renderStations(vp, stations, lines, {
      hiStations,
      curLocId,
      originStationId: root.SMS_VIEWS?.getMapOriginId?.(),
      raceDayActive: core.isRaceDayActive(),
      devMode: core.state.devMode,
      onStationEl: (g, st) => {
        g.addEventListener("click", () => {
          if (moved) return;
          core.triggerHaptic(8);
          if (root.SMS_VIEWS && root.SMS_VIEWS.onMapStationClick) {
            root.SMS_VIEWS.onMapStationClick(st.id);
          }
        });
      }
    });

    if (!didInitialFit) {
      const m = computeFitMetrics();
      if (m.ready) {
        didInitialFit = true;
        scale = m.fitScale;
        ty = m.fitTy;
        const curSt = core.getStation(curLocId);
        tx = curSt ? m.svgMidX - curSt.x * scale : m.svgMidX - 462.5 * scale;
      }
    }

    applyTransform();
    bindStageEvents();
  }

  function exportMapPng() {
    const svg = document.getElementById("mapSvg");
    const core = root.SMS_CORE;
    if (!svg) return;
    if (!svg.querySelector("#mapViewport")) {
      renderMap();
    }

    const cs = getComputedStyle(document.documentElement);
    const mapSea = cs.getPropertyValue("--map-sea").trim() || "#d4e9f7";
    const mapLand = cs.getPropertyValue("--map-land").trim() || "#ffffff";
    const mapCoast = cs.getPropertyValue("--map-coast").trim() || "#b4d4ec";
    const textCol = cs.getPropertyValue("--text").trim() || "#141921";
    const accentCol = cs.getPropertyValue("--accent").trim() || "#d9142b";
    const surfaceCol = cs.getPropertyValue("--surface-solid").trim() || "#ffffff";
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    const cloneSvg = svg.cloneNode(true);
    cloneSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    cloneSvg.setAttribute("width", "1175");
    cloneSvg.setAttribute("height", "900");
    cloneSvg.setAttribute("viewBox", "-125 -10 1175 900");
    cloneSvg.removeAttribute("class");
    const vp = cloneSvg.querySelector("#mapViewport");
    if (vp) vp.removeAttribute("transform");
    cloneSvg.querySelectorAll(".station-halo-ring, .current-station-pulse, .origin-station-pulse").forEach((el) => el.remove());
    cloneSvg.querySelectorAll(".map-landmass").forEach((el) => el.removeAttribute("class"));

    const styleEl = document.createElementNS("http://www.w3.org/2000/svg", "style");
    styleEl.textContent = `
      .station-label { font-family: sans-serif; font-weight: 800; fill: ${textCol}; paint-order: stroke; stroke: ${mapLand}; stroke-width: 3.5px; stroke-linejoin: round; }
      .station-label-sub { font-family: sans-serif; font-weight: 600; fill: ${textCol}; paint-order: stroke; stroke: ${mapLand}; stroke-width: 2.8px; stroke-linejoin: round; }
      .station-label-unopened { fill: ${isDark ? "#64748b" : "#94a3b8"}; }
      .map-region-label { font-family: sans-serif; font-size: 20px; font-weight: 800; fill: ${isDark ? "rgba(148,163,184,0.22)" : "rgba(100,116,139,0.28)"}; letter-spacing: 0.14em; text-anchor: middle; }
      .map-region-sub { font-family: sans-serif; font-size: 10.5px; font-weight: 700; fill: ${isDark ? "rgba(148,163,184,0.26)" : "rgba(100,116,139,0.34)"}; letter-spacing: 0.06em; text-anchor: middle; }
    `;
    cloneSvg.insertBefore(styleEl, cloneSvg.firstChild);

    let xml = new XMLSerializer().serializeToString(cloneSvg);
    xml = xml
      .replace(/var\(--map-sea\)/g, mapSea)
      .replace(/var\(--map-land\)/g, mapLand)
      .replace(/var\(--map-coast\)/g, mapCoast)
      .replace(/var\(--text\)/g, textCol)
      .replace(/var\(--accent\)/g, accentCol)
      .replace(/var\(--surface-solid\)/g, surfaceCol);

    const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    const img = new Image();
    img.onerror = () => {
      if (core) core.showToast(core.t("mapExportFailed"));
    };
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1762;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = mapSea;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let pngDataUrl = "";
      try {
        pngDataUrl = canvas.toDataURL("image/png");
      } catch (_) {}

      canvas.toBlob((pngBlob) => {
        const modal = document.getElementById("mapExportModal");
        const prevImg = document.getElementById("mapExportPreviewImg");
        const shareBtn = document.getElementById("mapExportShareBtn");
        const dlBtn = document.getElementById("mapExportDlBtn");

        if (modal && prevImg && (pngDataUrl || pngBlob)) {
          const previewSrc = pngDataUrl || URL.createObjectURL(pngBlob);
          prevImg.src = previewSrc;

          if (shareBtn) {
            shareBtn.onclick = async () => {
              if (!pngBlob) return;
              try {
                const file = new File([pngBlob], "sms-mobile-map.png", { type: "image/png" });
                if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                  await navigator.share({ files: [file], title: "SMS Mobile" });
                  return;
                }
              } catch (err) {
                if (err && err.name === "AbortError") return;
              }
              if (dlBtn) dlBtn.click();
            };
          }

          if (dlBtn) {
            dlBtn.onclick = () => {
              const href = pngDataUrl || URL.createObjectURL(pngBlob);
              const a = document.createElement("a");
              a.href = href;
              a.download = "sms-mobile-map.png";
              document.body.appendChild(a);
              a.click();
              a.remove();
              if (!pngDataUrl) setTimeout(() => URL.revokeObjectURL(href), 1500);
              if (core) core.showToast(core.state.lang === "zh" ? "已下載路綫圖 PNG" : "Map PNG downloaded");
            };
          }

          if (modal._closeTimer) {
            clearTimeout(modal._closeTimer);
            modal._closeTimer = null;
          }
          modal.classList.remove("closing");
          modal.classList.add("modal-compact");
          modal.classList.remove("hidden");
          root.SMS_MAIN?.syncBodyScrollLock?.();
        } else if (core) {
          core.showToast(core.t("mapExportFailed"));
        }
      }, "image/png");
    };
    img.src = dataUrl;
  }

  root.SMS_MAP = {
    renderMap,
    zoomBy,
    resetView,
    centerOnStation,
    focusStationAboveSheet,
    fitItineraryToTopHalf,
    getStationScreenPos,
    setOnTransformChange,
    exportMapPng
  };
})(typeof window !== "undefined" ? window : globalThis);

(function (root) {
  function core() {
    return root.SMS_CORE;
  }
  function eta() {
    return root.SMS_ETA;
  }
  function router() {
    return root.SMS_ROUTER;
  }

  let mapOriginId = "";
  let mapDestId = "";
  let mapOriginExit = null;
  let mapDestExit = null;
  let mapDestExitLabel = "";
  let activeMapStationId = null;
  let activeMapSheetLineId = null;
  let mapSheetHideTimer = null;
  let journeyCloseTimer = null;
  let journeyDepartMode = "now";
  let journeyDepartTimeVal = "";
  let lastJourneyPairKey = "";
  let lastItineraries = [];
  let lastRenderedNextLineId = null;
  let statusListExpanded = false;
  let activeHomeSeg = 0;
  let activeHomeShopCat = "all";
  let activeHomeShopStationId = "";

  const SHOP_CATEGORIES = [
    { id: "retail", key: "shopRetail", icon: "🛍️" },
    { id: "convenience", key: "shopConvenience", icon: "🏪" },
    { id: "food", key: "shopFood", icon: "🍴" },
    { id: "fashion", key: "shopFashion", icon: "👗" },
    { id: "health", key: "shopHealth", icon: "💄" },
    { id: "bank", key: "shopBank", icon: "🏦" },
    { id: "services", key: "shopServices", icon: "ℹ️" },
    { id: "other", key: "shopOther", icon: "✨" }
  ];

  function renderCategorizedShopsHtml(shopList, selectedCat, attrName) {
    const c = core();
    if (!shopList || shopList.length === 0) {
      return `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${c.t("unopenedLabel")}</div>`;
    }

    const byCat = new Map();
    for (const s of shopList) {
      const cat = s.cat || "other";
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(s);
    }

    const activeCat = selectedCat && selectedCat !== "all" && byCat.has(selectedCat) ? selectedCat : "all";
    const chipsHtml = [
      `<button class="loc-filter-chip ${activeCat === "all" ? "active" : ""}" type="button" ${attrName}="all">${c.t("allLines")} (${shopList.length})</button>`,
      ...SHOP_CATEGORIES.filter((cat) => byCat.has(cat.id)).map(
        (cat) => `
          <button class="loc-filter-chip ${activeCat === cat.id ? "active" : ""}" type="button" ${attrName}="${cat.id}">
            <span>${cat.icon}</span>
            <span>${esc(c.t(cat.key))} (${byCat.get(cat.id).length})</span>
          </button>`
      )
    ].join("");

    const catsToRender = activeCat === "all"
      ? SHOP_CATEGORIES.filter((cat) => byCat.has(cat.id))
      : SHOP_CATEGORIES.filter((cat) => cat.id === activeCat && byCat.has(cat.id));

    const groupsHtml = catsToRender
      .map((cat) => {
        const rows = byCat
          .get(cat.id)
          .map(
            (s) => `
              <div class="shop-detail-row" style="margin-bottom:0;">
                <div style="font-size:13.5px;font-weight:800;">${esc(c.state.lang === "zh" ? s.zh : s.en)}</div>
                <span class="station-code-tag">${esc(s.unit)}</span>
              </div>`
          )
          .join("");
        return `
          <div class="shop-cat-group">
            <div class="shop-cat-heading">
              <span>${cat.icon} ${esc(c.t(cat.key))}</span>
              <span>${byCat.get(cat.id).length}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">${rows}</div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="loc-line-filter">${chipsHtml}</div>
      <div class="station-card liquid-card">${groupsHtml}</div>
    `;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function lineBadgeHtml(line, lg) {
    if (!line) return "";
    return `<span class="line-badge${lg ? " lg" : ""}" style="background:${line.color};color:${line.textColor};">${esc(line.code)}</span>`;
  }

  function resolveBestExitCode(exitObj, lineId, mode) {
    if (!exitObj) return "";
    const codes = Array.isArray(exitObj.codes) && exitObj.codes.length > 0
      ? exitObj.codes
      : exitObj.code
      ? [exitObj.code]
      : [];
    if (codes.length <= 1) return codes[0] || "";

    const c = core();
    const st = exitObj.stationId ? c.getStation(exitObj.stationId) : null;
    const details = st && Array.isArray(st.exitDetails) ? st.exitDetails : [];
    const placeLower = String(exitObj.place || "").toLowerCase();

    let bestCode = codes[0];
    let bestScore = -Infinity;

    for (const code of codes) {
      let score = 0;
      const ch = String(code).charAt(0).toUpperCase();

      // Line-concourse affinity (e.g. Chung Muk: ABCD near Line 2/A, EFGH near Line 4)
      if (exitObj.stationId === "chung_muk" && lineId) {
        if ((lineId === "2" || lineId === "A") && "ABCD".includes(ch)) score += 100;
        else if (lineId === "4" && "EFGH".includes(ch)) score += 100;
      }

      // Direction affinity (e.g. Pak Tin: enter B2, exit B1)
      if (exitObj.stationId === "pak_tin") {
        if (mode === "enter" && code === "B2") score += 100;
        else if (mode === "exit" && code === "B1") score += 100;
      }

      const ex = details.find((d) => d.code === code);
      if (ex) {
        const p0Zh = (ex.placesZh && ex.placesZh[0] ? ex.placesZh[0] : "").toLowerCase();
        const p0En = (ex.placesEn && ex.placesEn[0] ? ex.placesEn[0] : "").toLowerCase();
        if (placeLower && (p0Zh === placeLower || p0En === placeLower)) score += 20;
        if (ex.lift) score += 4;
        if (ex.escalator) score += 3;
      }

      if (score > bestScore || (score === bestScore && code.localeCompare(bestCode) < 0)) {
        bestScore = score;
        bestCode = code;
      }
    }
    return bestCode;
  }

  function renderExitBadgeHtml(codeStr, sm = false) {
    const cls = sm ? "exit-badge sm" : "exit-badge";
    const m = String(codeStr || "").match(/^([A-Z])(\d+)$/);
    if (m) {
      return `<span class="${cls} has-num"><span class="exit-letter">${esc(m[1])}</span><span class="exit-num">${esc(m[2])}</span></span>`;
    }
    return `<span class="${cls}">${esc(codeStr)}</span>`;
  }

  function carBarHtml(cars, compact = false) {
    const c = core();
    const segs = cars.map((lvl) => `<span class="car-seg load-${lvl}"></span>`).join("");
    return `
      <div class="car-bar-wrap">
        <div class="car-bar">${segs}</div>
        ${compact ? "" : `<div class="car-meta">${cars.length}${c.t("carsUnit")}</div>`}
      </div>
    `;
  }

  function animateListFLIP(listEl, selector, getKey, renderFn) {
    if (!listEl || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      renderFn();
      return;
    }

    const oldTops = new Map();
    listEl.querySelectorAll(selector).forEach((el) => {
      const k = getKey(el);
      if (k) oldTops.set(k, el.getBoundingClientRect().top);
    });

    listEl.classList.remove("animate-cards");
    renderFn();

    if (oldTops.size === 0) return;

    const toMove = [];
    const toFade = [];
    listEl.querySelectorAll(selector).forEach((el) => {
      const k = getKey(el);
      if (!k) return;
      if (oldTops.has(k)) {
        const dy = oldTops.get(k) - el.getBoundingClientRect().top;
        if (Math.abs(dy) >= 1) {
          el.style.transition = "none";
          el.style.transform = `translate3d(0, ${dy}px, 0)`;
          el.style.position = el.style.position || "relative";
          el.style.zIndex = dy > 0 ? "2" : "1";
          toMove.push(el);
        }
      } else {
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.transform = "scale(0.97)";
        toFade.push(el);
      }
    });

    if (toMove.length === 0 && toFade.length === 0) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toMove.forEach((el) => {
          el.style.transition = "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translate3d(0, 0, 0)";
        });
        toFade.forEach((el) => {
          el.style.transition = "opacity 0.22s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.opacity = "1";
          el.style.transform = "scale(1)";
        });
      });
    });

    setTimeout(() => {
      [...toMove, ...toFade].forEach((el) => {
        el.style.transition = "";
        el.style.transform = "";
        el.style.opacity = "";
        el.style.zIndex = "";
      });
    }, 340);
  }

  function formatEtaMin(min) {
    const c = core();
    if (min <= 0) {
      return `<span class="train-eta arriving"><span class="live-pulse-dot" aria-hidden="true"></span>${c.t("arriving")}</span>`;
    }
    return `<span class="train-eta">${min} ${c.t("minUnit")}</span>`;
  }

  function renderPlatformsHtml(groups, maxTrains = 99, opts = {}) {
    const c = core();
    if (!groups || groups.length === 0) {
      return `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${c.t("unopenedLabel")}</div>`;
    }
    const clickable = !!opts.clickable;
    return groups
      .map((g) => {
        return g.platforms
          .map((p) => {
            const destSt = c.getStation(p.destId);
            const trainsHtml = g.outOfService
              ? `<div class="home-eta-empty">${c.t("serviceEnded")}</div>`
              : p.trains
                  .slice(0, maxTrains)
                  .map((tr) => {
                    const trDest = c.getStation(tr.destId);
                    const viaBadge = tr.viaRacecourse ? `<span class="cars-pill">${c.t("viaRacecourse")}</span>` : "";
                    return `
                      <div class="train-row">
                        <div>
                          <div class="train-dest">${c.t("toPrefix")}${esc(c.stationName(trDest))} ${viaBadge}</div>
                          ${formatEtaMin(tr.etaMin)}
                        </div>
                        ${carBarHtml(tr.cars)}
                      </div>
                    `;
                  })
                  .join("");

            return `
              <div class="platform-block liquid-card${clickable ? " is-clickable" : ""}" ${clickable ? `data-platform-line="${esc(g.line.id)}"` : ""}>
                <div class="platform-head">
                  <div class="platform-dir">
                    ${lineBadgeHtml(g.line)}
                    <span>${c.t("platform")} ${p.platformNo} · ${c.t("toPrefix")}${esc(c.stationName(destSt))}</span>
                  </div>
                  <span class="cars-pill">${g.line.cars}${c.t("carsUnit")}</span>
                </div>
                ${trainsHtml}
              </div>
            `;
          })
          .join("");
      })
      .join("");
  }

  function renderStationSummaryCard(st, groups) {
    const c = core();
    const lines = c.getLines().filter(
      (l) => l.stops.some((x) => x.stationId === st.id) || (l.branch && l.branch.stops.some((x) => x.stationId === st.id))
    );
    const chips = lines.map((l) => lineBadgeHtml(l)).join("");

    const previewRows = [];
    for (const g of groups) {
      for (const p of g.platforms) {
        const first = p.trains[0];
        if (!first) continue;
        const destSt = c.getStation(first.destId);
        previewRows.push(`
          <div class="train-row">
            <div class="train-dest">${lineBadgeHtml(g.line)} ${c.t("toPrefix")}${esc(c.stationName(destSt))}</div>
            ${formatEtaMin(first.etaMin)}
          </div>
        `);
      }
    }

    return `
      <div class="station-card liquid-card" data-open-station="${st.id}">
        <div class="station-card-head">
          <div class="station-card-title-row">
            <span class="station-code-tag">${esc(st.code)}</span>
            <span class="station-card-name">${esc(c.stationName(st))}</span>
          </div>
          <div class="station-line-chips">${chips}</div>
        </div>
        ${previewRows.length ? previewRows.join("") : `<div style="font-size:12.5px;color:var(--text-muted);font-weight:700;">${c.t("unopenedLabel")}</div>`}
      </div>
    `;
  }

  function bindStationCardEvents(container) {
    container.querySelectorAll("[data-open-station]").forEach((el) => {
      el.addEventListener("click", () => {
        openStationModal(el.getAttribute("data-open-station"));
      });
    });
  }

  function wrapSwipeDeleteHtml(innerHtml, attrs = "", compact = false) {
    const c = core();
    const trashSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
    return `
      <div class="swipe-delete-wrap${compact ? " compact" : ""}" ${attrs}>
        <button class="swipe-delete-action" type="button" aria-label="${esc(c.t("removeBtn"))}">
          ${trashSvg}
          <span>${esc(c.t("removeBtn"))}</span>
        </button>
        <div class="swipe-delete-content">${innerHtml}</div>
      </div>
    `;
  }

  function bindSwipeDelete(container, onDelete) {
    if (!container) return;
    container.querySelectorAll(".swipe-delete-wrap").forEach((wrap) => {
      const content = wrap.querySelector(".swipe-delete-content");
      const actionBtn = wrap.querySelector(".swipe-delete-action");
      if (!content || !actionBtn) return;

      let pointerId = null;
      let startX = 0;
      let startY = 0;
      let startOffset = 0;
      let offsetX = 0;
      let startTime = 0;
      let dragging = false;
      let removing = false;
      let suppressClickUntil = 0;

      function triggerRemove() {
        if (removing) return;
        removing = true;
        core().triggerHaptic(12);
        wrap.style.maxHeight = `${wrap.offsetHeight}px`;
        content.style.transition = "transform 0.2s cubic-bezier(0.4, 0, 1, 1)";
        content.style.transform = "translate3d(-100%, 0, 0)";
        requestAnimationFrame(() => wrap.classList.add("is-removing"));
        setTimeout(() => onDelete(wrap), 210);
      }

      content.addEventListener("pointerdown", (e) => {
        if (removing) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        container.querySelectorAll(".swipe-delete-wrap.is-open").forEach((other) => {
          if (other !== wrap) {
            other.classList.remove("is-open");
            const oc = other.querySelector(".swipe-delete-content");
            if (oc) oc.style.transform = "";
          }
        });
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        startOffset = wrap.classList.contains("is-open") ? -88 : 0;
        offsetX = startOffset;
        startTime = Date.now();
        dragging = false;
      });

      content.addEventListener("pointermove", (e) => {
        if (e.pointerId !== pointerId || removing) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!dragging) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            pointerId = null;
            return;
          }
          dragging = true;
          content.style.transition = "none";
          try { content.setPointerCapture(e.pointerId); } catch (_) {}
        }
        const raw = startOffset + dx;
        const wrapW = wrap.offsetWidth || 320;
        offsetX = raw > 0 ? Math.min(12, raw * 0.2) : Math.max(-wrapW, raw);
        content.style.transform = `translate3d(${offsetX.toFixed(1)}px, 0, 0)`;
      });

      function endPointer(e) {
        if (e.pointerId !== pointerId) return;
        pointerId = null;
        if (!dragging) {
          if (wrap.classList.contains("is-open")) {
            suppressClickUntil = Date.now() + 260;
            wrap.classList.remove("is-open");
            content.style.transform = "";
          }
          return;
        }
        dragging = false;
        suppressClickUntil = Date.now() + 260;
        content.style.transition = "";
        const wrapW = wrap.offsetWidth || 320;
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = (offsetX - startOffset) / elapsed;
        if (offsetX < -Math.max(150, wrapW * 0.52) || (offsetX < -95 && velocity < -0.45)) {
          triggerRemove();
        } else if (offsetX < -44) {
          wrap.classList.add("is-open");
          content.style.transform = "translate3d(-88px, 0, 0)";
        } else {
          wrap.classList.remove("is-open");
          content.style.transform = "";
        }
      }

      content.addEventListener("pointerup", endPointer);
      content.addEventListener("pointercancel", endPointer);
      content.addEventListener(
        "click",
        (e) => {
          if (Date.now() < suppressClickUntil) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );

      actionBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerRemove();
      });
    });
  }

  function deleteFavTripWithUndo(oId, dId) {
    const c = core();
    const idx = c.state.favTrips.findIndex((t) => t.originId === oId && t.destId === dId);
    if (idx < 0) return;
    const removed = c.state.favTrips.splice(idx, 1)[0];
    c.persistState();
    renderHome();
    if (c.state.activeTab === "fav") renderFavTab();

    const oSt = c.getStation(oId);
    const dSt = c.getStation(dId);
    const label = oSt && dSt ? `${c.stationName(oSt)} → ${c.stationName(dSt)}` : "";
    c.showToast(`${c.t("removedFromFav")}${label}`, {
      actionLabel: c.t("undoBtn"),
      onAction: () => {
        if (!c.isFavTrip(removed.originId, removed.destId)) {
          const insertAt = Math.min(idx, c.state.favTrips.length);
          c.state.favTrips.splice(insertAt, 0, removed);
          c.persistState();
          renderHome();
          if (c.state.activeTab === "fav") renderFavTab();
        }
      }
    });
  }

  function deleteFavStationWithUndo(stationId) {
    const c = core();
    const ordered = Array.from(c.state.favStations);
    const idx = ordered.indexOf(stationId);
    if (idx < 0) return;
    c.state.favStations.delete(stationId);
    c.persistState();
    if (activeMapStationId === stationId) {
      document.getElementById("mapSheetFavBtn")?.classList.remove("active");
    }
    renderHome();
    if (c.state.activeTab === "fav") renderFavTab();

    const st = c.getStation(stationId);
    const label = st ? c.stationName(st) : stationId;
    c.showToast(`${c.t("removedFromFav")}${label}`, {
      actionLabel: c.t("undoBtn"),
      onAction: () => {
        if (!c.state.favStations.has(stationId)) {
          const restored = ordered.filter((id) => id === stationId || c.state.favStations.has(id));
          c.state.favStations.forEach((id) => {
            if (!restored.includes(id)) restored.push(id);
          });
          c.state.favStations = new Set(restored);
          c.persistState();
          if (activeMapStationId === stationId) {
            document.getElementById("mapSheetFavBtn")?.classList.add("active");
          }
          renderHome();
          if (c.state.activeTab === "fav") renderFavTab();
        }
      }
    });
  }

  function renderFavTripsHtml(trips, swipeable = false) {
    const c = core();
    if (!trips || trips.length === 0) {
      return `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${c.t("noFavTrips")}</div>`;
    }
    return trips
      .map((tr) => {
        const o = c.getStation(tr.originId);
        const d = c.getStation(tr.destId);
        if (!o || !d) return "";
        const cardHtml = `
          <div class="fav-trip-card liquid-card" data-open-trip-o="${esc(o.id)}" data-open-trip-d="${esc(d.id)}">
            <div class="fav-trip-route">
              <span class="station-code-tag">${esc(o.code)}</span>
              <span>${esc(c.stationName(o))}</span>
              <span class="fav-trip-arrow">→</span>
              <span>${esc(c.stationName(d))}</span>
            </div>
            <div class="fav-trip-actions">
              <button class="fav-trip-rev-btn" type="button" data-rev-trip-o="${esc(d.id)}" data-rev-trip-d="${esc(o.id)}" aria-label="${esc(c.t("reverseTrip"))}" title="${esc(c.t("reverseTrip"))}">⇄</button>
              <span style="font-size:13px;font-weight:800;color:var(--text-muted);">›</span>
            </div>
          </div>
        `;
        return swipeable
          ? wrapSwipeDeleteHtml(cardHtml, `data-del-trip-o="${esc(o.id)}" data-del-trip-d="${esc(d.id)}"`, true)
          : cardHtml;
      })
      .join("");
  }

  function bindFavTripEvents(container) {
    container.querySelectorAll("[data-rev-trip-o]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        core().triggerHaptic(8);
        const oId = btn.getAttribute("data-rev-trip-o");
        const dId = btn.getAttribute("data-rev-trip-d");
        openJourneyOverlay(oId, dId, "");
      });
    });
    container.querySelectorAll("[data-open-trip-o]").forEach((el) => {
      el.addEventListener("click", () => {
        const oId = el.getAttribute("data-open-trip-o");
        const dId = el.getAttribute("data-open-trip-d");
        openJourneyOverlay(oId, dId, "");
      });
    });
    bindSwipeDelete(container, (wrap) => {
      const oId = wrap.getAttribute("data-del-trip-o");
      const dId = wrap.getAttribute("data-del-trip-d");
      if (oId && dId) deleteFavTripWithUndo(oId, dId);
    });
  }

  function hexToHsl(hex) {
    let h = String(hex || "#0369a1").replace("#", "");
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let hue = 0, sat = 0, light = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      sat = light > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) hue = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue /= 6;
    }
    return [Math.round(hue * 360), Math.round(sat * 100), Math.round(light * 100)];
  }

  function buildMosaicDataUri(baseHex, seedStr) {
    const c = core();
    const rng = c.seededRandom(c.hashString("mosaic:" + seedStr));
    const [h, s, l] = hexToHsl(baseHex);
    const palette = [
      `hsl(${h},${s}%,${l}%)`,
      `hsl(${h},${Math.max(18, s - 12)}%,${Math.min(82, l + 13)}%)`,
      `hsl(${h},${Math.min(96, s + 8)}%,${Math.max(12, l - 13)}%)`,
      `hsl(${(h + 18) % 360},${Math.max(16, s - 10)}%,${Math.min(78, l + 8)}%)`,
      `hsl(${(h + 342) % 360},${Math.min(92, s + 5)}%,${Math.max(14, l - 8)}%)`,
      `hsl(${h},${Math.max(12, s - 24)}%,${Math.min(90, l + 22)}%)`
    ];
    let rects = "";
    const cell = 16;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * cell + 1;
        const y = row * cell + 1;
        const roll = rng();
        const colIdx = roll < 0.30 ? 0 : roll < 0.52 ? 1 : roll < 0.72 ? 2 : roll < 0.84 ? 3 : roll < 0.93 ? 4 : 5;
        rects += `<rect x="${x}" y="${y}" width="14" height="14" rx="1.2" fill="${palette[colIdx]}"/>`;
        rects += `<path d="M${x} ${y + 13}V${y}H${x + 13}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="0.9"/>`;
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="rgba(0,0,0,0.28)"/>${rects}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function setHomeSeg(idx) {
    activeHomeSeg = Math.max(0, Math.min(2, Number(idx) || 0));
    const ind = document.getElementById("homeSegIndicator");
    if (ind) {
      ind.style.setProperty("--sort-idx", String(activeHomeSeg));
      ind.classList.add("is-moving");
      clearTimeout(ind._moveTimer);
      ind._moveTimer = setTimeout(() => ind.classList.remove("is-moving"), 260);
    }
    document.querySelectorAll(".home-seg-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.getAttribute("data-home-seg")) === activeHomeSeg);
    });
    document.getElementById("homePanelNext")?.classList.toggle("hidden", activeHomeSeg !== 0);
    document.getElementById("homePanelRoutes")?.classList.toggle("hidden", activeHomeSeg !== 1);
    document.getElementById("homePanelShops")?.classList.toggle("hidden", activeHomeSeg !== 2);
  }

  function renderHome() {
    const c = core();
    const e = eta();
    const now = c.getNowDate();
    const mockSt = c.getStation(c.state.mockLocation) || c.getStations()[0];

    const heroEl = document.getElementById("homeStationHero");
    if (heroEl && mockSt) {
      const wallClass = mockSt.wallStyle === "solid" ? "wall-solid" : "wall-mosaic";
      const fontClass =
        mockSt.nameFont === "calligraphy"
          ? "font-calligraphy"
          : mockSt.nameFont === "sans"
          ? "font-sans"
          : "font-serif";
      const wallColor = mockSt.wallColor || "#0369a1";
      const serving = c.getLines().filter(
        (l) => l.stops.some((x) => x.stationId === mockSt.id) || (l.branch && l.branch.stops.some((x) => x.stationId === mockSt.id))
      );
      const chips = serving.map((l) => lineBadgeHtml(l)).join("");

      heroEl.innerHTML = `
        <div class="station-hero" data-hero-station="${esc(mockSt.id)}">
          <div id="homeHeroBg" class="station-hero-bg ${wallClass}" style="--wall-color:${esc(wallColor)};"></div>
          <div class="station-hero-content">
            <div class="station-hero-zh ${fontClass}">${esc(mockSt.zh)}</div>
            <div class="station-hero-en">${esc(mockSt.en)}</div>
          </div>
        </div>
      `;
      const mosaicUri = wallClass === "wall-mosaic" ? buildMosaicDataUri(wallColor, mockSt.id) : "";
      const bgEl = document.getElementById("homeHeroBg");
      if (bgEl && mosaicUri) {
        bgEl.style.backgroundImage = mosaicUri;
      }
      if (c.state.activeTab === "home") {
        document.documentElement.style.setProperty("--home-wall-bg", wallColor);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute("content", wallColor);
      }
      heroEl.querySelector("[data-hero-station]")?.addEventListener("click", () => openStationModal(mockSt.id, "all", null, { hideShops: true }));
    }

    const nearbyWrap = document.getElementById("homeNearbyCard");
    if (nearbyWrap && mockSt) {
      const groups = e.getStationArrivals(mockSt.id, now);
      const maxPerPlat = 2;
      const cards = [];
      for (const g of groups) {
        for (const p of g.platforms) {
          const platDest = c.getStation(p.destId);
          const rowsHtml = g.outOfService
            ? `<div class="home-eta-empty">${c.t("serviceEnded")}</div>`
            : p.trains
                .slice(0, maxPerPlat)
                .map((tr) => {
                  const trDest = c.getStation(tr.destId);
                  const viaBadge = tr.viaRacecourse ? `<span class="cars-pill">${c.t("viaRacecourse")}</span>` : "";
                  return `
                    <div class="home-eta-row">
                      <div class="home-eta-left">
                        <span class="home-eta-dest">${c.t("toPrefix")}${esc(c.stationName(trDest))}</span>
                        ${viaBadge}
                      </div>
                      <div class="home-eta-right">
                        ${carBarHtml(tr.cars, true)}
                        ${formatEtaMin(tr.etaMin)}
                      </div>
                    </div>
                  `;
                })
                .join("");

          cards.push(`
            <div class="home-dir-card liquid-card" data-platform-line="${esc(g.line.id)}">
              <div class="home-dir-head">
                <div class="home-dir-left">
                  ${lineBadgeHtml(g.line)}
                  <span class="home-dir-title">${c.t("toPrefix")}${esc(c.stationName(platDest))}</span>
                  <span class="plat-circle" style="--plat-col:${g.line.color};">${p.platformNo}</span>
                </div>
                <span class="cars-pill">${g.line.cars}${c.t("carsUnit")}</span>
              </div>
              ${rowsHtml}
            </div>
          `);
        }
      }
      const emptyMsg = mockSt.status === "event" ? c.t("raceClosedLabel") : c.t("unopenedLabel");
      nearbyWrap.innerHTML = cards.length
        ? cards.join("")
        : `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${emptyMsg}</div>`;
      nearbyWrap.querySelectorAll("[data-platform-line]").forEach((el) => {
        el.addEventListener("click", () => {
          c.triggerHaptic(8);
          c.state.selectedLineId = el.getAttribute("data-platform-line");
          c.state.selectedStationId = mockSt.id;
          root.SMS_MAIN.switchTab("lines");
        });
      });
    }

    const favTripsWrap = document.getElementById("homeFavTrips");
    if (favTripsWrap) {
      favTripsWrap.innerHTML = renderFavTripsHtml(c.state.favTrips, true);
      bindFavTripEvents(favTripsWrap);
    }

    const shopsWrap = document.getElementById("homeStationShops");
    if (shopsWrap && mockSt) {
      if (activeHomeShopStationId !== mockSt.id) {
        activeHomeShopStationId = mockSt.id;
        activeHomeShopCat = "all";
      }
      const shopList = mockSt.shopList || [];
      shopsWrap.innerHTML = renderCategorizedShopsHtml(shopList, activeHomeShopCat, "data-home-shop-cat");
      shopsWrap.querySelectorAll("[data-home-shop-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          c.triggerHaptic(6);
          activeHomeShopCat = btn.getAttribute("data-home-shop-cat") || "all";
          shopsWrap.innerHTML = renderCategorizedShopsHtml(shopList, activeHomeShopCat, "data-home-shop-cat");
          const rebind = () => {
            shopsWrap.querySelectorAll("[data-home-shop-cat]").forEach((b) => {
              b.addEventListener("click", () => {
                c.triggerHaptic(6);
                activeHomeShopCat = b.getAttribute("data-home-shop-cat") || "all";
                renderHome();
              });
            });
          };
          rebind();
        });
      });
    }

    setHomeSeg(activeHomeSeg);
  }

  function renderFavTab() {
    const c = core();
    const e = eta();
    const now = c.getNowDate();

    const tripsWrap = document.getElementById("favTabTrips");
    if (tripsWrap) {
      tripsWrap.innerHTML = renderFavTripsHtml(c.state.favTrips, true);
      bindFavTripEvents(tripsWrap);
    }

    const stWrap = document.getElementById("favTabStations");
    if (stWrap) {
      const favIds = Array.from(c.state.favStations).filter((id) => c.getStation(id));
      if (favIds.length === 0) {
        stWrap.innerHTML = `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${c.t("noFavs")}</div>`;
      } else {
        stWrap.innerHTML = favIds
          .map((id) =>
            wrapSwipeDeleteHtml(
              renderStationSummaryCard(c.getStation(id), e.getStationArrivals(id, now)),
              `data-del-station="${esc(id)}"`
            )
          )
          .join("");
        bindStationCardEvents(stWrap);
        bindSwipeDelete(stWrap, (wrap) => {
          const sid = wrap.getAttribute("data-del-station");
          if (sid) deleteFavStationWithUndo(sid);
        });
      }
    }
  }

  function renderLinesTab(onlyPlatforms = false) {
    const c = core();
    const e = eta();
    const now = c.getNowDate();
    const lines = c.getLines();

    const statusList = document.getElementById("linesStatusList");
    if (statusList && !onlyPlatforms) {
      const statuses = e.getLineStatus(now);
      const issueStatuses = statuses.filter((s) => s.level !== "ok");
      const okStatuses = statuses.filter((s) => s.level === "ok");
      const renderStatusCard = (s) => `
          <div class="line-status-card liquid-card" data-jump-line="${s.line.id}">
            <div class="line-status-left">
              ${lineBadgeHtml(s.line, true)}
              <div class="line-status-names">
                <div class="line-status-title">
                  <span>${esc(c.lineName(s.line))}</span>
                  <span class="cars-pill">${s.line.cars}${c.t("carsUnit")}</span>
                </div>
                <div class="line-status-sub">${s.line.quadTrackWith ? c.t("quadTrackHint") + " · " : ""}${s.headway} ${c.t("minUnit")}</div>
              </div>
            </div>
            <span class="status-pill ${s.level}"><span class="status-dot"></span>${c.t(s.msgKey)}</span>
          </div>
        `;

      const issueHtml = issueStatuses.map(renderStatusCard).join("");
      const okHtml = okStatuses.map(renderStatusCard).join("");
      const summaryLabel = issueStatuses.length === 0 ? c.t("allLinesNormal") : c.t("otherLinesNormal");
      const summaryHtml = okStatuses.length > 0
        ? `<div id="lineStatusSummaryBtn" class="line-status-summary liquid-card ${statusListExpanded ? "expanded" : ""}">
             <div class="line-status-summary-left">
               <span class="status-dot"></span>
               <span>${summaryLabel}</span>
             </div>
             <svg class="line-status-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
           </div>`
        : "";

      statusList.innerHTML = issueHtml + summaryHtml + (statusListExpanded ? okHtml : "");

      document.getElementById("lineStatusSummaryBtn")?.addEventListener("click", () => {
        c.triggerHaptic(6);
        statusListExpanded = !statusListExpanded;
        renderLinesTab(false);
      });

      statusList.querySelectorAll("[data-jump-line]").forEach((el) => {
        el.addEventListener("click", () => {
          c.state.selectedLineId = el.getAttribute("data-jump-line");
          const line = c.getLine(c.state.selectedLineId);
          if (line && line.stops.length > 0) c.state.selectedStationId = line.stops[0].stationId;
          renderLinesTab(false);
          document.getElementById("nextLineFilter")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }

    const lineFilter = document.getElementById("nextLineFilter");
    const stationStrip = document.getElementById("nextStationStrip");
    const platformsWrap = document.getElementById("nextPlatformsList");
    const activeLine = c.getLine(c.state.selectedLineId) || lines[0];

    const canReuseStrips =
      onlyPlatforms &&
      lineFilter &&
      stationStrip &&
      lineFilter.children.length > 0 &&
      stationStrip.children.length > 0;

    if (!canReuseStrips) {
      if (lineFilter) {
        const prevFilterScroll = lineFilter.scrollLeft;
        lineFilter.innerHTML = lines
          .map(
            (l) => `
          <button class="line-filter-chip ${c.state.selectedLineId === l.id ? "active" : ""}" type="button" data-line-id="${l.id}">
            ${lineBadgeHtml(l)}
            <span>${esc(c.lineName(l))}</span>
          </button>
        `
          )
          .join("");
        lineFilter.scrollLeft = prevFilterScroll;
        const activeLineBtn = lineFilter.querySelector(".line-filter-chip.active");
        if (activeLineBtn) {
          const r = activeLineBtn.getBoundingClientRect();
          const pr = lineFilter.getBoundingClientRect();
          if (r.left < pr.left || r.right > pr.right) {
            activeLineBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          }
        }

        lineFilter.querySelectorAll("[data-line-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            c.triggerHaptic(8);
            c.state.selectedLineId = btn.getAttribute("data-line-id");
            const line = c.getLine(c.state.selectedLineId);
            if (line && !line.stops.some((s) => s.stationId === c.state.selectedStationId)) {
              c.state.selectedStationId = line.stops[0].stationId;
            }
            renderLinesTab(false);
          });
        });
      }

      if (stationStrip && activeLine) {
        const sameLine = lastRenderedNextLineId === activeLine.id;
        const prevStripScroll = sameLine ? stationStrip.scrollLeft : 0;
        lastRenderedNextLineId = activeLine.id;
        const allIds = activeLine.stops.map((s) => s.stationId);
        if (activeLine.branch && activeLine.branch.stops) {
          for (const bs of activeLine.branch.stops) allIds.push(bs.stationId);
        }

        stationStrip.innerHTML = allIds
          .map((sid) => {
            const st = c.getStation(sid);
            const unusable = !c.isStationUsable(st);
            const locked = st && st.status === "unopened" && !c.state.devMode;
            return `
            <button class="station-pill-btn ${c.state.selectedStationId === sid ? "active" : ""} ${unusable ? "unopened" : ""}" type="button" data-st-id="${sid}" ${locked ? "disabled" : ""}>
              ${esc(c.stationName(st))}
            </button>
          `;
          })
          .join("");
        stationStrip.scrollLeft = prevStripScroll;
        const activeStBtn = stationStrip.querySelector(".station-pill-btn.active");
        if (activeStBtn) {
          const r = activeStBtn.getBoundingClientRect();
          const pr = stationStrip.getBoundingClientRect();
          if (!sameLine || r.left < pr.left || r.right > pr.right) {
            activeStBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          }
        }

        stationStrip.querySelectorAll("[data-st-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            c.triggerHaptic(6);
            c.state.selectedStationId = btn.getAttribute("data-st-id");
            renderLinesTab(false);
          });
        });
      }
    }

    if (platformsWrap) {
      const st = c.getStation(c.state.selectedStationId);
      const groups = e.getStationArrivals(c.state.selectedStationId, now).slice().sort((a, b) => {
        const aSel = a.line.id === c.state.selectedLineId ? 0 : 1;
        const bSel = b.line.id === c.state.selectedLineId ? 0 : 1;
        return aSel - bSel;
      });
      const infoBtn = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-size:18px;font-weight:800;">${esc(c.stationName(st))} <span class="station-code-tag">${esc(st ? st.code : "")}</span></div>
        <button id="nextStationInfoBtn" class="mini-btn primary" type="button">${c.t("stationInfoBtn")}</button>
      </div>`;
      platformsWrap.innerHTML = infoBtn + renderPlatformsHtml(groups);
      const btn = document.getElementById("nextStationInfoBtn");
      if (btn && st) btn.addEventListener("click", () => openStationModal(st.id));
    }
  }

  function renderMapTab() {
    const c = core();
    const banner = document.getElementById("mapHighlightBanner");
    if (banner) {
      if (c.state.highlightedItinerary) {
        banner.classList.remove("hidden");
        const legsText = c.state.highlightedItinerary.legs.map((l) => l.lineId).join(" → ");
        document.getElementById("mapHighlightText").textContent = legsText;
      } else {
        banner.classList.add("hidden");
      }
    }
    syncMapPlannerInputs();
    if (root.SMS_MAP) {
      root.SMS_MAP.renderMap();
      root.SMS_MAP.setOnTransformChange(updateCalloutPosition);
    }
  }

  function syncMapPlannerInputs() {
    const c = core();
    const oInp = document.getElementById("mapOriginInput");
    const dInp = document.getElementById("mapDestInput");
    const oSt = c.getStation(mapOriginId);
    const dSt = c.getStation(mapDestId);
    if (oInp && document.activeElement !== oInp) {
      oInp.value = mapOriginExit ? mapOriginExit.place : oSt ? c.stationName(oSt) : "";
    }
    if (dInp && document.activeElement !== dInp) {
      dInp.value = mapDestExit ? mapDestExit.place : dSt ? c.stationName(dSt) : "";
    }
  }

  function updateCalloutPosition() {
    const callout = document.getElementById("mapCallout");
    if (!callout || callout.classList.contains("hidden") || !activeMapStationId) return;
    const pos = root.SMS_MAP?.getStationScreenPos?.(activeMapStationId);
    const view = document.getElementById("mapView");
    if (!pos || !view) return;
    const vr = view.getBoundingClientRect();
    const x = pos.x - vr.left;
    const y = pos.y - vr.top;
    if (x < 40 || x > vr.width - 40 || y < 55 || y > vr.height - 80) {
      callout.style.opacity = "0";
      callout.style.pointerEvents = "none";
    } else {
      callout.style.opacity = "1";
      callout.style.pointerEvents = "auto";
      callout.style.left = `${x}px`;
      callout.style.top = `${y}px`;
    }
  }

  function closeMapStationUI() {
    const callout = document.getElementById("mapCallout");
    const sheet = document.getElementById("mapStationSheet");
    if (callout) callout.classList.add("hidden");
    if (sheet && !sheet.classList.contains("hidden")) {
      sheet.classList.remove("is-open", "is-expanded");
      clearTimeout(mapSheetHideTimer);
      mapSheetHideTimer = setTimeout(() => {
        if (!sheet.classList.contains("is-open")) sheet.classList.add("hidden");
      }, 240);
    }
    activeMapStationId = null;
  }

  function onMapSheetExpandChange(expanded) {
    const callout = document.getElementById("mapCallout");
    if (callout) {
      if (expanded) {
        callout.classList.add("hidden");
      } else if (activeMapStationId) {
        callout.classList.remove("hidden");
        updateCalloutPosition();
      }
    }
    if (activeMapStationId) renderMapStationSheetBody();
  }

  function refreshMapStationSheet() {
    const sheet = document.getElementById("mapStationSheet");
    if (sheet && sheet.classList.contains("is-open") && activeMapStationId) {
      renderMapStationSheetBody();
    }
  }

  function renderMapStationSheetBody() {
    const c = core();
    const e = eta();
    const st = c.getStation(activeMapStationId);
    if (!st) return;

    const lines = c.getLines().filter(
      (l) => l.stops.some((x) => x.stationId === st.id) || (l.branch && l.branch.stops.some((x) => x.stationId === st.id))
    );
    if (!activeMapSheetLineId || !lines.some((l) => l.id === activeMapSheetLineId)) {
      activeMapSheetLineId = lines[0]?.id || null;
    }

    const tabsEl = document.getElementById("mapSheetLineTabs");
    if (tabsEl) {
      tabsEl.innerHTML = lines
        .map(
          (l) => `
          <button class="sheet-line-tab ${l.id === activeMapSheetLineId ? "active" : ""}" style="--line-col:${l.color};" type="button" data-sheet-line="${l.id}">
            ${esc(c.lineName(l))}
          </button>`
        )
        .join("");
      tabsEl.querySelectorAll("[data-sheet-line]").forEach((btn) => {
        btn.addEventListener("click", () => {
          c.triggerHaptic(6);
          activeMapSheetLineId = btn.getAttribute("data-sheet-line");
          renderMapStationSheetBody();
        });
      });
    }

    const etaBox = document.getElementById("mapSheetEtaBox");
    if (etaBox) {
      const expanded = !!document.getElementById("mapStationSheet")?.classList.contains("is-expanded");
      const maxTrains = expanded ? 3 : 1;
      const groups = e.getStationArrivals(st.id, c.getNowDate()).filter((g) => g.line.id === activeMapSheetLineId);
      if (groups.length === 0) {
        const msg = st.status === "event" ? c.t("raceClosedLabel") : c.t("unopenedLabel");
        etaBox.innerHTML = `<div style="font-size:13px;font-weight:700;color:var(--text-muted);">${msg}</div>`;
      } else if (groups[0].outOfService) {
        etaBox.innerHTML = `<div style="font-size:13px;font-weight:700;color:var(--text-muted);">${c.t("serviceEnded")}</div>`;
      } else {
        etaBox.innerHTML = groups[0].platforms
          .map((p) => {
            const list = p.trains.slice(0, maxTrains);
            if (list.length === 0) {
              const destSt = c.getStation(p.destId);
              return `
                <div class="home-eta-row" style="cursor:default;">
                  <div class="home-eta-left">
                    <span class="home-eta-dest">${c.t("toPrefix")}${esc(c.stationName(destSt))}</span>
                    <span class="plat-circle" style="--plat-col:${groups[0].line.color};">${p.platformNo}</span>
                  </div>
                  <div class="home-eta-right">
                    <span class="train-eta" style="color:var(--text-muted);">-</span>
                  </div>
                </div>`;
            }
            return list
              .map((tr) => {
                const destSt = c.getStation(tr.destId);
                const viaBadge = tr.viaRacecourse ? `<span class="cars-pill">${c.t("viaRacecourse")}</span>` : "";
                return `
                  <div class="home-eta-row" style="cursor:default;">
                    <div class="home-eta-left">
                      <span class="home-eta-dest">${c.t("toPrefix")}${esc(c.stationName(destSt))}</span>
                      ${viaBadge}
                      <span class="plat-circle" style="--plat-col:${groups[0].line.color};">${p.platformNo}</span>
                    </div>
                    <div class="home-eta-right">
                      ${carBarHtml(tr.cars, true)}
                      ${formatEtaMin(tr.etaMin)}
                    </div>
                  </div>`;
              })
              .join("");
          })
          .join("");
      }
    }

    const shortcutsEl = document.getElementById("mapSheetShortcuts");
    if (shortcutsEl) {
      shortcutsEl.innerHTML = `
        <button class="sheet-shortcut-btn" type="button" data-sc="hours">
          <span class="sheet-shortcut-icon" style="background:rgba(59,130,246,0.14);color:#2563eb;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
          </span>
          <span>${c.t("serviceHours")}</span>
        </button>
        <button class="sheet-shortcut-btn" type="button" data-sc="facilities">
          <span class="sheet-shortcut-icon" style="background:rgba(16,185,129,0.14);color:#059669;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12h8M12 8v8"/></svg>
          </span>
          <span>${c.t("stationFacilities")}</span>
        </button>
        <button class="sheet-shortcut-btn" type="button" data-sc="exits">
          <span class="sheet-shortcut-icon" style="background:rgba(34,197,94,0.14);color:#16a34a;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </span>
          <span>${c.t("exitInfo")}</span>
        </button>
        <button class="sheet-shortcut-btn" type="button" data-sc="layout">
          <span class="sheet-shortcut-icon" style="background:rgba(168,85,247,0.14);color:#9333ea;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          </span>
          <span>${c.t("stationLayout")}</span>
        </button>
      `;
      shortcutsEl.querySelectorAll("[data-sc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.getAttribute("data-sc");
          if (kind === "layout") {
            c.showToast(c.t("layoutComingSoon"));
          } else {
            openStationModal(st.id, kind);
          }
        });
      });
    }

    const shopsEl = document.getElementById("mapSheetShops");
    if (shopsEl) {
      const list = st.shops || [];
      if (list.length === 0) {
        shopsEl.innerHTML = "";
      } else {
        shopsEl.innerHTML = `
          <div class="sheet-shops-title">${c.t("stationShops")}</div>
          <div class="sheet-shops-row">
            ${list
              .map((k) => {
                const item = SHOP_CATEGORIES.find((x) => x.id === k);
                if (!item) return "";
                return `<div class="sheet-shop-item" style="cursor:pointer;" data-shop-cat="${k}"><span style="font-size:18px;">${item.icon}</span><span>${c.t(item.key)}</span></div>`;
              })
              .join("")}
          </div>
        `;
        shopsEl.querySelectorAll("[data-shop-cat]").forEach((el) => {
          el.addEventListener("click", () => {
            openStationModal(st.id, "shops", el.getAttribute("data-shop-cat"));
          });
        });
      }
    }
  }

  function onMapStationClick(stationId) {
    const c = core();
    const st = c.getStation(stationId);
    if (!st) return;
    if (st.status === "unopened" && !c.state.devMode) return;

    activeMapStationId = st.id;
    activeMapSheetLineId = null;

    const title = document.getElementById("mapSheetTitle");
    const favBtn = document.getElementById("mapSheetFavBtn");
    const sheet = document.getElementById("mapStationSheet");
    const callout = document.getElementById("mapCallout");

    if (title) {
      title.innerHTML = `<span>${esc(c.stationName(st))}</span> <span class="station-code-tag">${esc(st.code)}</span>`;
    }
    if (favBtn) {
      favBtn.classList.toggle("active", c.state.favStations.has(st.id));
    }

    renderMapStationSheetBody();

    if (sheet) {
      clearTimeout(mapSheetHideTimer);
      sheet.classList.remove("hidden");
      requestAnimationFrame(() => {
        sheet.classList.add("is-open");
        root.SMS_MAP?.focusStationAboveSheet?.(st.id);
      });
    }
    if (callout) {
      callout.classList.remove("hidden");
      updateCalloutPosition();
    }
  }

  function showSameLocationAlert() {
    const c = core();
    const modal = document.getElementById("stationModal");
    const title = document.getElementById("stationModalTitle");
    const body = document.getElementById("stationModalBody");
    if (!modal || !title || !body) return;
    document.getElementById("modalFavBtn")?.classList.add("hidden");
    title.textContent = c.t("sameLocAlertTitle");
    body.innerHTML = `
      <div style="font-size:14px;font-weight:600;line-height:1.55;margin-bottom:14px;">${c.t("sameLocAlertBody")}</div>
      <button id="sameLocOkBtn" class="primary-btn" style="width:100%;" type="button">OK</button>
    `;
    document.getElementById("sameLocOkBtn").onclick = () => closeAllModals();
    if (modal._closeTimer) {
      clearTimeout(modal._closeTimer);
      modal._closeTimer = null;
    }
    modal.classList.remove("closing");
    modal.classList.add("modal-compact");
    modal.classList.remove("hidden");
    root.SMS_MAIN?.syncBodyScrollLock?.();
  }

  function formatHHMM(d) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function getJourneyDepartDate() {
    const c = core();
    const base = c.getNowDate();
    if (journeyDepartMode === "custom" && /^(\d{2}):(\d{2})$/.test(journeyDepartTimeVal)) {
      const [hh, mm] = journeyDepartTimeVal.split(":").map((n) => parseInt(n, 10));
      const d = new Date(base.getTime());
      d.setHours(hh, mm, 0, 0);
      return d;
    }
    return base;
  }

  function computeItineraryTiming(itin, departDate) {
    const c = core();
    const e = eta();
    const firstLine = c.getLine(itin.legs[0].lineId);
    const allInService = itin.legs.every((l) => {
      const lineObj = c.getLine(l.lineId);
      return !lineObj || e.isLineInService(lineObj, departDate);
    });
    if (!allInService) {
      return {
        inService: false,
        firstTrain: (firstLine && firstLine.firstTrain) || "05:45",
        waitMin: 0,
        depStr: "",
        arrStr: "",
        totalMin: itin.totalMin
      };
    }

    let firstWait = 2;
    const arrivals = e.getStationArrivals(itin.legs[0].from, departDate);
    const lineGrp = arrivals.find((g) => g.line.id === itin.legs[0].lineId);
    if (lineGrp && lineGrp.platforms.length > 0) {
      const candidateWaits = lineGrp.platforms
        .map((p) => (p.trains && p.trains[0] ? p.trains[0].etaMin : null))
        .filter((v) => typeof v === "number");
      if (candidateWaits.length > 0) {
        firstWait = Math.min(...candidateWaits);
      }
    }

    const depMs = departDate.getTime() + firstWait * 60000;
    const rideAndTransferMin = Math.max(1, itin.totalMin - 2);
    const arrMs = depMs + rideAndTransferMin * 60000;
    return {
      inService: true,
      firstTrain: (firstLine && firstLine.firstTrain) || "05:45",
      waitMin: firstWait,
      depStr: formatHHMM(new Date(depMs)),
      arrStr: formatHHMM(new Date(arrMs)),
      totalMin: firstWait + rideAndTransferMin
    };
  }

  function resetJourneyDepartTime() {
    journeyDepartMode = "now";
    journeyDepartTimeVal = "";
  }

  function openJourneyOverlay(originId, destId, destExitLabel = "", opts = {}) {
    const c = core();
    mapOriginId = originId;
    mapDestId = destId;
    mapDestExitLabel = destExitLabel || "";
    syncMapPlannerInputs();

    if (originId === destId) {
      showSameLocationAlert();
      return;
    }

    const pairKey = `${originId}>${destId}`;
    if (!opts.keepDepartTime && pairKey !== lastJourneyPairKey) {
      resetJourneyDepartTime();
    }
    lastJourneyPairKey = pairKey;

    const overlay = document.getElementById("journeyOverlay");
    const origSt = c.getStation(originId);
    const destSt = c.getStation(destId);
    if (!overlay || !origSt || !destSt) return;

    document.getElementById("journeyOrigLabel").textContent = mapOriginExit ? mapOriginExit.place : c.stationName(origSt);
    document.getElementById("journeyDestLabel").textContent = mapDestExit ? mapDestExit.place : c.stationName(destSt);
    document.getElementById("journeyFavBtn")?.classList.toggle("active", c.isFavTrip(originId, destId));

    const departDate = getJourneyDepartDate();
    const depNowBtn = document.getElementById("journeyDepartNowBtn");
    const depCustomBtn = document.getElementById("journeyDepartCustomBtn");
    const depInp = document.getElementById("journeyDepartInput");
    if (depNowBtn) {
      depNowBtn.classList.toggle("active", journeyDepartMode !== "custom");
      depNowBtn.textContent = `${c.t("departNow")} (${formatHHMM(c.getNowDate())})`;
    }
    if (depCustomBtn) depCustomBtn.classList.toggle("active", journeyDepartMode === "custom");
    if (depInp) {
      depInp.classList.toggle("hidden", journeyDepartMode !== "custom");
      if (journeyDepartMode === "custom") {
        if (!journeyDepartTimeVal) journeyDepartTimeVal = formatHHMM(c.getNowDate());
        if (depInp.value !== journeyDepartTimeVal) depInp.value = journeyDepartTimeVal;
      }
    }

    const rawList = router().findRoutes(originId, destId, c.state.passengerType);
    rawList.forEach((itin) => {
      itin._timing = computeItineraryTiming(itin, departDate);
    });
    const effTime = (itin) => (itin._timing && itin._timing.inService ? itin._timing.totalMin : itin.totalMin);
    const isAirportTrip = originId === "airport" || destId === "airport";
    const QUAD_STATIONS = new Set(["deer_lake", "chung_muk", "pak_shui", "pak_shui_west", "shan_yip"]);
    const hasNonExpressRoute = rawList.some((r) => !r.legs.some((l) => l.lineId === "A"));
    const usesUrbanExpress = (itin) => {
      if (isAirportTrip) return false;
      const aLegs = itin.legs.filter((l) => l.lineId === "A");
      if (aLegs.length === 0) return false;
      if (hasNonExpressRoute) return true;
      return aLegs.some((leg) => (leg.stopIds || []).filter((id) => QUAD_STATIONS.has(id)).length >= 2);
    };

    // Unless going to/from Airport, put non-express routes at the top and push Line A express routes to the bottom
    const normalRoutes = rawList.filter((x) => !usesUrbanExpress(x));
    const expressRoutes = rawList.filter((x) => usesUrbanExpress(x));
    normalRoutes.sort((a, b) => effTime(a) - effTime(b) || a.transfers - b.transfers || a.fare - b.fare);
    expressRoutes.sort((a, b) => effTime(a) - effTime(b) || a.fare - b.fare);

    let list = [];
    if (normalRoutes.length > 0) {
      const sugTime = effTime(normalRoutes[0]);
      normalRoutes.forEach((x, i) => { x._tagType = i === 0 ? "suggested" : "other"; });
      expressRoutes.forEach((x) => { x._tagType = effTime(x) < sugTime ? "faster" : "other"; });
      list = [...normalRoutes, ...expressRoutes];
    } else {
      expressRoutes.forEach((x, i) => { x._tagType = i === 0 ? "suggested" : "other"; });
      list = expressRoutes;
    }
    lastItineraries = list;

    const fareBar = document.getElementById("journeyFareBar");
    const paxLbl = document.getElementById("journeyPaxLabel");
    const fareVal = document.getElementById("journeyFareRange");
    if (fareBar && paxLbl && fareVal) {
      paxLbl.textContent = c.state.passengerType === "concession" ? c.t("paxConcession") : c.t("paxAdult");
      if (list.length > 0) {
        const fares = list.map((x) => x.fare);
        const minF = Math.min(...fares);
        const maxF = Math.max(...fares);
        if (Math.abs(maxF - minF) < 0.05) {
          fareVal.textContent = `$${minF.toFixed(1)}`;
        } else {
          fareVal.textContent =
            c.state.lang === "zh"
              ? `$${minF.toFixed(1)} ${c.t("fromFarePrefix")}`
              : `${c.t("fromFarePrefix")}$${minF.toFixed(1)}`;
        }
      } else {
        fareVal.textContent = "-";
      }
    }

    const exitBanner = document.getElementById("journeyExitBanner");
    if (exitBanner) {
      const topItin = list[0] || null;
      const topFirstLine = topItin && topItin.legs[0] ? topItin.legs[0].lineId : "";
      const topLastLine = topItin && topItin.legs[topItin.legs.length - 1] ? topItin.legs[topItin.legs.length - 1].lineId : "";
      const origCode = resolveBestExitCode(mapOriginExit, topFirstLine, "enter");
      const destCode = resolveBestExitCode(mapDestExit, topLastLine, "exit");
      const parts = [];
      if (mapOriginExit && origCode) {
        parts.push(
          c.state.lang === "zh"
            ? `${renderExitBadgeHtml(origCode, true)} ${esc(c.stationName(origSt))} 入站`
            : `Enter ${esc(c.stationName(origSt))} ${renderExitBadgeHtml(origCode, true)}`
        );
      }
      if (mapDestExit && destCode) {
        parts.push(
          c.state.lang === "zh"
            ? `${renderExitBadgeHtml(destCode, true)} ${esc(mapDestExit.place)} 出站`
            : `Exit ${renderExitBadgeHtml(destCode, true)} ${esc(mapDestExit.place)}`
        );
      }
      if (parts.length > 0) {
        exitBanner.innerHTML = `<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">${parts.join(' <span style="opacity:0.6;">→</span> ')}</div>`;
        exitBanner.classList.remove("hidden");
      } else if (mapDestExitLabel) {
        exitBanner.textContent = `${c.t("exitGuidePrefix")}${mapDestExitLabel}`;
        exitBanner.classList.remove("hidden");
      } else {
        exitBanner.classList.add("hidden");
      }
    }

    const resWrap = document.getElementById("journeyResults");
    if (resWrap) {
      if (list.length === 0) {
        resWrap.innerHTML = `<div class="station-card liquid-card" style="color:var(--text-muted);font-weight:700;">${c.t("noRouteFound")}</div>`;
      } else {
        resWrap.innerHTML = list
          .map((itin, idx) => {
            const label =
              itin._tagType === "suggested"
                ? c.t("suggestedRoute")
                : itin._tagType === "faster"
                ? c.t("fasterOption")
                : c.t("otherOptions");
            const timing = itin._timing || computeItineraryTiming(itin, departDate);
            itin._timing = timing;
            const extraWalk = (mapOriginExit ? 2 : 0) + (mapDestExit ? 2 : 0);
            const walkTotal =
              itin.legs.reduce((acc, l) => acc + (l.transferFromPrev ? l.transferFromPrev.walkMin : 0), 0) + extraWalk;
            const waitEst = timing.inService ? timing.waitMin + Math.max(0, itin.legs.length - 1) * 2 : itin.legs.length * 2;
            const displayTotalMin = timing.totalMin + extraWalk;
            const totalLegs = itin.legs.length;
            const nodeIds = [itin.legs[0].from, ...itin.legs.map((l) => l.to)];
            const namesRowHtml = nodeIds
              .map((nid, nIdx) => {
                const nSt = c.getStation(nid);
                let posStyle = "";
                if (nIdx === 0) posStyle = "left:0;";
                else if (nIdx === nodeIds.length - 1) posStyle = "right:0;";
                else posStyle = `left:${(nIdx / totalLegs) * 100}%;transform:translateX(-50%);`;
                return `<span class="rb-node-name" style="${posStyle}">${esc(c.stationName(nSt))}</span>`;
              })
              .join("");
            const segBarsHtml = itin.legs
              .map((leg) => {
                const line = c.getLine(leg.lineId);
                const col = line ? line.color : "#64748b";
                return `<div class="rb-seg-bar" style="--seg-col:${col};"></div>`;
              })
              .join("");
            const nodeDotsHtml = nodeIds
              .map((nid, nIdx) => {
                const legRef = nIdx < totalLegs ? itin.legs[nIdx] : itin.legs[totalLegs - 1];
                const line = c.getLine(legRef.lineId);
                const col = line ? line.color : "#64748b";
                return `<span class="rb-node-dot" style="left:${(nIdx / totalLegs) * 100}%;--dot-col:${col};"></span>`;
              })
              .join("");
            const clockSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`;
            const walkSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><circle cx="13" cy="4.5" r="2"/><path d="M10.5 8.5l2.8-.6 2.2 2.4 2.7 1.1-.6 1.5-3.1-1.2-1.4-1.5-.8 3.1 2.7 3 .9 4.7-1.7.3-.8-4.1-2.5-2.7-1.7 5.9-1.7-.5 2-6.9.8-3-2 1.4-1.2 2.9-1.5-.6 1.5-3.6 3.7-2.6z"/></svg>`;
            const transferSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg>`;

            const timeOrOosHtml = timing.inService
              ? `<span class="journey-time-range">${timing.depStr} → ${timing.arrStr}</span>`
              : `<span class="journey-oos-pill">${c.t("serviceEnded")} · ${c.t("firstTrainAt")} ${esc(timing.firstTrain)}</span>`;

            return `
              <div class="journey-route-card liquid-card ${itin._tagType === "suggested" ? "suggested" : ""}" data-detail-itin="${idx}">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                  <div class="journey-section-label" style="margin-bottom:0;${itin._tagType === "faster" ? "color:var(--purple);" : ""}">${label} · $${itin.fare.toFixed(1)}</div>
                  ${timeOrOosHtml}
                </div>
                <div class="journey-meta-row">
                  <div class="journey-chips">
                    <span class="journey-chip">${clockSvg} ${c.t("waitMin")} ${waitEst} ${c.t("minUnit")}</span>
                    ${walkTotal > 0 ? `<span class="journey-chip">${walkSvg} ${c.t("walkMin")} ${walkTotal} ${c.t("minUnit")}</span>` : ""}
                    <span class="journey-chip">${transferSvg} ${itin.transfers} ${c.state.lang === "zh" ? "次轉乘" : "transfer(s)"}</span>
                  </div>
                  <div class="journey-dur">~${displayTotalMin} ${c.t("minUnit")}</div>
                </div>
                <div class="route-bar-diagram">
                  <div class="rb-names-row">${namesRowHtml}</div>
                  <div class="rb-track-row">${segBarsHtml}${nodeDotsHtml}</div>
                </div>
              </div>
            `;
          })
          .join("");

        resWrap.querySelectorAll("[data-detail-itin]").forEach((card) => {
          card.addEventListener("click", () => {
            const idx = parseInt(card.getAttribute("data-detail-itin"), 10);
            if (lastItineraries[idx]) openRouteSplitView(lastItineraries[idx]);
          });
        });
      }
    }

    clearTimeout(journeyCloseTimer);
    overlay.classList.remove("closing");
    overlay.classList.remove("hidden");
  }

  function isRouteSplitOpen() {
    const sheet = document.getElementById("mapRouteSheet");
    return !!(sheet && !sheet.classList.contains("hidden"));
  }

  function openRouteSplitView(itin) {
    const c = core();
    if (!itin) return;
    c.state.highlightedItinerary = itin;
    closeMapStationUI();
    closeJourneyOverlay();
    if (c.state.activeTab !== "map") root.SMS_MAIN.switchTab("map");

    const sheet = document.getElementById("mapRouteSheet");
    const head = document.getElementById("mapRouteSheetHead");
    const body = document.getElementById("mapRouteSheetBody");
    const plannerBar = document.getElementById("mapPlannerBar");
    const banner = document.getElementById("mapHighlightBanner");
    const backBtn = document.getElementById("topRouteBackBtn");

    if (head) {
      const origSt = c.getStation(itin.legs[0].from);
      const destSt = c.getStation(itin.legs[itin.legs.length - 1].to);
      const tm = itin._timing;
      const extraWalk = (mapOriginExit ? 2 : 0) + (mapDestExit ? 2 : 0);
      const durVal = (tm ? tm.totalMin : itin.totalMin) + extraWalk;
      const timeRangeHtml = tm && tm.inService ? `<span style="font-size:12px;color:var(--text-muted);">${tm.depStr}→${tm.arrStr}</span>` : "";
      const headOrig = mapOriginExit ? mapOriginExit.place : c.stationName(origSt);
      const headDest = mapDestExit ? mapDestExit.place : c.stationName(destSt);
      head.innerHTML = `
        <div class="map-route-sheet-title">${esc(headOrig)} → ${esc(headDest)}</div>
        <div class="map-route-sheet-meta">
          ${timeRangeHtml}
          <span>~${durVal} ${c.t("minUnit")}</span>
          <span style="color:var(--accent);">$${itin.fare.toFixed(1)}</span>
        </div>
      `;
    }

    if (body) {
      const walkSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="flex-shrink:0;"><circle cx="13" cy="4.5" r="2"/><path d="M10.5 8.5l2.8-.6 2.2 2.4 2.7 1.1-.6 1.5-3.1-1.2-1.4-1.5-.8 3.1 2.7 3 .9 4.7-1.7.3-.8-4.1-2.5-2.7-1.7 5.9-1.7-.5 2-6.9.8-3-2 1.4-1.2 2.9-1.5-.6 1.5-3.6 3.7-2.6z"/></svg>`;
      const transferSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg>`;
      const origStObj = c.getStation(itin.legs[0].from);
      const destStObj = c.getStation(itin.legs[itin.legs.length - 1].to);
      const firstLineId = itin.legs[0] ? itin.legs[0].lineId : "";
      const lastLineId = itin.legs[itin.legs.length - 1] ? itin.legs[itin.legs.length - 1].lineId : "";
      const startExitCode = resolveBestExitCode(mapOriginExit, firstLineId, "enter");
      const endExitCode = resolveBestExitCode(mapDestExit, lastLineId, "exit");

      const startWalkHtml = mapOriginExit && startExitCode
        ? `<div class="route-tl-walk">
             <div class="route-tl-walk-left">
               ${walkSvg}
               <span>${
                 c.state.lang === "zh"
                   ? `由 <strong>${esc(mapOriginExit.place)}</strong> 步行至 ${esc(c.stationName(origStObj))}`
                   : `Walk from <strong>${esc(mapOriginExit.place)}</strong> to ${esc(c.stationName(origStObj))}`
               }</span>
               ${renderExitBadgeHtml(startExitCode, true)}
               <span>${c.state.lang === "zh" ? "出口入站" : "Exit"}</span>
             </div>
             <span style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;">2 ${c.t("minUnit")}</span>
           </div>`
        : "";

      const endWalkHtml = mapDestExit && endExitCode
        ? `<div class="route-tl-walk">
             <div class="route-tl-walk-left">
               ${walkSvg}
               <span>${
                 c.state.lang === "zh"
                   ? `於 ${esc(c.stationName(destStObj))} 下車，經`
                   : `Alight at ${esc(c.stationName(destStObj))}, exit`
               }</span>
               ${renderExitBadgeHtml(endExitCode, true)}
               <span>${
                 c.state.lang === "zh"
                   ? `出口步行至 <strong>${esc(mapDestExit.place)}</strong>`
                   : `to <strong>${esc(mapDestExit.place)}</strong>`
               }</span>
             </div>
             <span style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;">2 ${c.t("minUnit")}</span>
           </div>`
        : mapDestExitLabel
        ? `<div class="journey-exit-banner" style="margin-bottom:4px;">${esc(c.t("exitGuidePrefix") + mapDestExitLabel)}</div>`
        : "";

      const stepsHtml = itin.legs
        .map((leg, i) => {
          const line = c.getLine(leg.lineId);
          const col = line ? line.color : "#64748b";
          const fromSt = c.getStation(leg.from);
          const toSt = c.getStation(leg.to);
          const trBanner =
            i > 0 && leg.transferFromPrev
              ? `<div class="route-tl-transfer">${transferSvg} ${walkSvg} ${leg.transferFromPrev.crossPlatform ? c.t("transferCross") : c.t("transferConcourse")} · ${leg.transferFromPrev.walkMin} ${c.t("minUnit")}</div>`
              : "";

          return `
            ${trBanner}
            <div class="route-tl-step" style="--tl-col:${col};">
              <div class="route-tl-rail">
                <span class="route-tl-dot"></span>
                <span class="route-tl-line"></span>
                <span class="route-tl-dot"></span>
              </div>
              <div class="route-tl-card">
                <div class="route-tl-card-head">
                  <div style="display:flex;align-items:center;gap:7px;">
                    ${lineBadgeHtml(line)}
                    <span>${esc(c.lineName(line))}</span>
                    <span class="cars-pill">${leg.cars}${c.t("carsUnit")}</span>
                  </div>
                  <span style="font-size:12px;font-weight:700;color:var(--text-muted);">${leg.rideMin} ${c.t("minUnit")}</span>
                </div>
                <div class="route-tl-card-sub">${esc(c.stationName(fromSt))} → ${esc(c.stationName(toSt))} · ${leg.stops} ${c.t("stopsCount")}</div>
              </div>
            </div>
          `;
        })
        .join("");

      body.innerHTML = startWalkHtml + stepsHtml + endWalkHtml;
    }

    if (plannerBar) plannerBar.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
    if (backBtn) backBtn.classList.remove("hidden");
    if (sheet) {
      sheet.classList.remove("hidden");
      requestAnimationFrame(() => sheet.classList.add("is-open"));
    }
    root.SMS_MAIN?.syncTopLocBtn?.();
    renderMapTab();
    if (banner) banner.classList.add("hidden");
    setTimeout(() => root.SMS_MAP?.fitItineraryToTopHalf?.(itin), 30);
  }

  function clearMapJourneyState(resetCamera = false) {
    const c = core();
    mapOriginId = "";
    mapDestId = "";
    mapOriginExit = null;
    mapDestExit = null;
    mapDestExitLabel = "";
    lastJourneyPairKey = "";
    resetJourneyDepartTime();
    c.state.highlightedItinerary = null;
    syncMapPlannerInputs();
    if (c.state.activeTab === "map") {
      renderMapTab();
      if (resetCamera) root.SMS_MAP?.resetView?.();
    }
  }

  function closeRouteSplitView(returnToOverlay = false) {
    const sheet = document.getElementById("mapRouteSheet");
    const plannerBar = document.getElementById("mapPlannerBar");
    const backBtn = document.getElementById("topRouteBackBtn");
    if (sheet) {
      sheet.classList.remove("is-open");
      sheet.classList.add("hidden");
    }
    if (plannerBar) plannerBar.classList.remove("hidden");
    if (backBtn) backBtn.classList.add("hidden");
    root.SMS_MAIN?.syncTopLocBtn?.();

    if (returnToOverlay) {
      const overlay = document.getElementById("journeyOverlay");
      if (overlay) {
        clearTimeout(journeyCloseTimer);
        overlay.classList.remove("closing");
        overlay.classList.remove("hidden");
      }
    } else {
      clearMapJourneyState(false);
    }
  }

  function closeJourneyOverlay() {
    const overlay = document.getElementById("journeyOverlay");
    if (!overlay || overlay.classList.contains("hidden") || overlay.classList.contains("closing")) return;
    overlay.classList.add("closing");
    clearTimeout(journeyCloseTimer);
    journeyCloseTimer = setTimeout(() => {
      overlay.classList.remove("closing");
      overlay.classList.add("hidden");
    }, 200);
  }

  function openItineraryModal(itin) {
    const c = core();
    const modal = document.getElementById("navDetailModal");
    const body = document.getElementById("navDetailBody");
    if (!modal || !body) return;

    const legsHtml = itin.legs
      .map((leg, i) => {
        const line = c.getLine(leg.lineId);
        const fromSt = c.getStation(leg.from);
        const toSt = c.getStation(leg.to);
        const trBanner =
          i > 0 && leg.transferFromPrev
            ? `<div class="transfer-banner"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg> ${leg.transferFromPrev.crossPlatform ? c.t("transferCross") : c.t("transferConcourse")} · ${leg.transferFromPrev.walkMin} ${c.t("minUnit")}</div>`
            : "";

        return `
          ${trBanner}
          <div class="leg-detail-step">
            <div class="leg-detail-head">
              <div style="display:flex;align-items:center;gap:8px;">
                ${lineBadgeHtml(line)}
                <strong>${esc(c.lineName(line))}</strong>
                <span class="cars-pill">${leg.cars}${c.t("carsUnit")}</span>
              </div>
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);">${leg.rideMin} ${c.t("minUnit")}</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;">${esc(c.stationName(fromSt))} → ${esc(c.stationName(toSt))} (${leg.stops} ${c.t("stopsCount")})</div>
          </div>
        `;
      })
      .join("");

    body.innerHTML =
      legsHtml +
      `<button id="detailShowOnMapBtn" class="primary-btn" style="width:100%;margin-top:8px;" type="button">${c.t("showOnMap")}</button>`;

    document.getElementById("detailShowOnMapBtn").onclick = () => {
      c.state.highlightedItinerary = itin;
      closeAllModals();
      closeJourneyOverlay();
      if (c.state.activeTab === "map") renderMapTab();
      else root.SMS_MAIN.switchTab("map");
    };

    if (modal._closeTimer) {
      clearTimeout(modal._closeTimer);
      modal._closeTimer = null;
    }
    modal.classList.remove("closing");
    modal.classList.remove("modal-compact");
    modal.classList.remove("hidden");
    root.SMS_MAIN?.syncBodyScrollLock?.();
  }

  function openStationModal(stationId, focusSection = "all", shopCat = null, opts = {}) {
    const c = core();
    const st = c.getStation(stationId);
    if (!st) return;
    const modal = document.getElementById("stationModal");
    const title = document.getElementById("stationModalTitle");
    const body = document.getElementById("stationModalBody");
    if (!modal || !title || !body) return;

    const lines = c.getLines().filter(
      (l) => l.stops.some((x) => x.stationId === st.id) || (l.branch && l.branch.stops.some((x) => x.stationId === st.id))
    );
    const isFav = c.state.favStations.has(st.id);
    title.innerHTML = `<span class="station-code-tag">${esc(st.code)}</span> ${esc(c.stationName(st))}`;

    // Build per-line, per-direction First & Last Train rows
    const firstLastRows = [];
    for (const l of lines) {
      const idx = l.stops.findIndex((x) => x.stationId === st.id);
      if (idx >= 0) {
        if (idx < l.stops.length - 1) {
          const destEnd = c.getStation(l.stops[l.stops.length - 1].stationId);
          firstLastRows.push(`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;font-size:13px;font-weight:700;border-bottom:1px dashed var(--border);">
              <span style="display:flex;align-items:center;gap:6px;">${lineBadgeHtml(l)} ${c.t("toPrefix")}${esc(c.stationName(destEnd))}</span>
              <span style="font-variant-numeric:tabular-nums;">${l.firstTrain} – ${l.lastTrain}</span>
            </div>`);
        }
        if (idx > 0) {
          const destStart = c.getStation(l.stops[0].stationId);
          firstLastRows.push(`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;font-size:13px;font-weight:700;border-bottom:1px dashed var(--border);">
              <span style="display:flex;align-items:center;gap:6px;">${lineBadgeHtml(l)} ${c.t("toPrefix")}${esc(c.stationName(destStart))}</span>
              <span style="font-variant-numeric:tabular-nums;">${l.firstTrain} – ${l.lastTrain}</span>
            </div>`);
        }
      } else if (l.branch && l.branch.stops.some((x) => x.stationId === st.id)) {
        const destStart = c.getStation(l.stops[0].stationId);
        firstLastRows.push(`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;font-size:13px;font-weight:700;border-bottom:1px dashed var(--border);">
            <span style="display:flex;align-items:center;gap:6px;">${lineBadgeHtml(l)} ${c.t("toPrefix")}${esc(c.stationName(destStart))}</span>
            <span style="font-variant-numeric:tabular-nums;">${l.firstTrain} – ${l.lastTrain}</span>
          </div>`);
      }
    }

    // Build Facilities Checklist + SVG
    const STANDARD_FACILITIES = [
      { zh: "升降機", en: "Lifts", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 10l3-3 3 3M9 14l3 3 3-3"/></svg>' },
      { zh: "洗手間", en: "Toilets", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16"/><circle cx="7" cy="6.5" r="1.5"/><path d="M5 10h4v4.5H8v5.5H6v-5.5H5V10z"/><circle cx="17" cy="6.5" r="1.5"/><path d="M15.5 10h3l1 5.5H18v4.5h-2v-4.5h-1.5l1-5.5z"/></svg>' },
      { zh: "客務中心", en: "Customer Service", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4.5"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/></svg>' },
      { zh: "哺乳室", en: "Babycare Room", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5a2 2 0 0 1 4 0v1.5h-4V3.5z"/><rect x="8" y="5" width="8" height="3" rx="1"/><path d="M7.5 8h9v10a2.5 2.5 0 0 1-2.5 2.5h-4A2.5 2.5 0 0 1 7.5 18V8z"/><path d="M10.5 12h2M10.5 15h2"/></svg>' },
      { zh: "行李寄存", en: "Left Luggage", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 11v5M15 11v5"/></svg>' },
      { zh: "渡輪接駁通道", en: "Ferry Pier Link", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V5h10v4"/><path d="M3.5 13.5l2-4.5h13l2 4.5-8.5 3-8.5-3z"/><path d="M3 19c1.8 1.2 3.5 1.2 5.3 0 1.8 1.2 3.6 1.2 5.4 0 1.8 1.2 3.5 1.2 5.3 0"/></svg>' },
      { zh: "機場快綫預辦登機", en: "In-town Check-in", svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>' }
    ];
    const stFacs = new Set([...(st.facilities?.zh || []), ...(st.facilities?.en || [])]);
    const facPresent = [];
    const facAbsent = [];
    for (const f of STANDARD_FACILITIES) {
      const has = stFacs.has(f.zh) || stFacs.has(f.en);
      const label = c.state.lang === "zh" ? f.zh : f.en;
      const row = `<div class="fac-check-row ${has ? "" : "absent"}"><div class="fac-left">${f.svg}<span>${esc(label)}</span></div><span class="fac-status-icon ${has ? "ok" : "no"}">${has ? "✓" : "✕"}</span></div>`;
      if (has) facPresent.push(row);
      else facAbsent.push(row);
    }
    const facChecklistHtml = facPresent.join("") + facAbsent.join("");

    // Build Exits List (square MTR teal badges + Lift/Escalator SVGs + secondary landmarks)
    const exitNoteHtml =
      st.exitNote && st.exitNote[c.state.lang]
        ? `<div class="exit-note-banner">${esc(st.exitNote[c.state.lang])}</div>`
        : "";
    let exitsRowsHtml = "";
    if (Array.isArray(st.exitDetails) && st.exitDetails.length > 0) {
      const liftTitle = c.state.lang === "zh" ? "升降機" : "Lift";
      const escTitle = c.state.lang === "zh" ? "扶手電梯" : "Escalator";
      const liftSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 10l3-3 3 3M9 14l3 3 3-3"/></svg>';
      const escSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h4.5l9-9H21"/><path d="M3 14h3.5l8.5-8.5H21"/><circle cx="10.5" cy="7" r="1.4"/></svg>';
      exitsRowsHtml =
        exitNoteHtml +
        st.exitDetails
          .map((ex) => {
            const places = c.state.lang === "zh" ? ex.placesZh : ex.placesEn;
            const mainName = (places && places[0]) || "";
            const subPlacesHtml =
              places && places.length > 1
                ? places
                    .slice(1)
                    .map((p) => `<span style="display:inline-block;">${esc(p)}</span>`)
                    .join(" · ")
                : "";
            const icons = [];
            if (ex.lift) icons.push(`<span class="exit-icon-badge" title="${liftTitle}" aria-label="${liftTitle}">${liftSvg}</span>`);
            if (ex.escalator) icons.push(`<span class="exit-icon-badge" title="${escTitle}" aria-label="${escTitle}">${escSvg}</span>`);
            return `
              <div class="exit-row">
                ${renderExitBadgeHtml(ex.code)}
                <div class="exit-info-col">
                  <div class="exit-main-row">
                    <span class="exit-main-name">${esc(mainName)}</span>
                    ${icons.length ? `<span class="exit-tags">${icons.join("")}</span>` : ""}
                  </div>
                  ${subPlacesHtml ? `<div class="exit-sub-places">${subPlacesHtml}</div>` : ""}
                </div>
              </div>`;
          })
          .join("");
    } else {
      const rawExits = st.exits[c.state.lang] || [];
      exitsRowsHtml =
        exitNoteHtml +
        rawExits
          .map((ex) => {
            const m = String(ex).match(/^([A-Z]\d*)\s+(.*)$/);
            const code = m ? m[1] : "•";
            const desc = m ? m[2] : ex;
            return `<div class="exit-row">${renderExitBadgeHtml(code)}<span>${esc(desc)}</span></div>`;
          })
          .join("");
    }

    // Build Parody Shops List
    const allShops = st.shopList || [];
    let selectedModalShopCat = shopCat || "all";
    const shopsHtml = renderCategorizedShopsHtml(allShops, selectedModalShopCat, "data-modal-shop-cat");

    const showAll = focusSection === "all";
    const hideHeaderChips = focusSection === "facilities" || focusSection === "exits" || focusSection === "shops";
    const headerFavBtn = document.getElementById("modalFavBtn");
    if (headerFavBtn) {
      headerFavBtn.classList.toggle("hidden", hideHeaderChips);
      headerFavBtn.classList.toggle("active", isFav);
      headerFavBtn.onclick = () => {
        c.triggerHaptic(10);
        if (c.state.favStations.has(st.id)) c.state.favStations.delete(st.id);
        else c.state.favStations.add(st.id);
        c.persistState();
        const nowFav = c.state.favStations.has(st.id);
        headerFavBtn.classList.toggle("active", nowFav);
        if (activeMapStationId === st.id) {
          document.getElementById("mapSheetFavBtn")?.classList.toggle("active", nowFav);
        }
        renderHome();
        if (c.state.activeTab === "fav") renderFavTab();
      };
    }

    body.innerHTML = `
      ${
        hideHeaderChips
          ? ""
          : `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
               <div class="station-line-chips">${lines.map((l) => lineBadgeHtml(l, true)).join("")}</div>
             </div>`
      }
      ${
        showAll || focusSection === "hours"
          ? `<div class="detail-section">
               <div class="detail-section-title">${c.t("stationOpenHours")}</div>
               <div style="font-size:15px;font-weight:800;margin-bottom:10px;font-variant-numeric:tabular-nums;">${esc(st.openHours || "05:40 – 01:00")}</div>
               <div class="detail-section-title">${c.t("firstLastTitle")}</div>
               ${firstLastRows.join("")}
             </div>`
          : ""
      }
      ${
        showAll || focusSection === "exits"
          ? `<div class="detail-section">
               <div class="detail-section-title">${c.t("exitsTitle")}</div>
               ${exitsRowsHtml || `<div style="font-size:13px;color:var(--text-muted);margin-bottom:6px;">${c.t("unopenedLabel")}</div>`}
             </div>`
          : ""
      }
      ${
        showAll || focusSection === "facilities"
          ? `<div class="detail-section"><div class="detail-section-title">${c.t("facilitiesTitle")}</div>${facChecklistHtml}</div>`
          : ""
      }
      ${
        focusSection === "shops"
          ? `<div class="detail-section"><div class="detail-section-title">${c.t("stationShops")}</div><div id="modalShopsContainer">${shopsHtml}</div></div>`
          : ""
      }
      ${
        showAll
          ? `<div class="detail-actions">
               <button id="modalSetOriginBtn" class="secondary-btn" type="button">${c.t("setOrigin")}</button>
               <button id="modalSetDestBtn" class="primary-btn" type="button">${c.t("setDest")}</button>
             </div>`
          : ""
      }
    `;

    document.getElementById("modalSetOriginBtn")?.addEventListener("click", () => {
      closeAllModals();
      setOriginAndPlan(st.id);
    });

    document.getElementById("modalSetDestBtn")?.addEventListener("click", () => {
      closeAllModals();
      setDestAndPlan(st.id);
    });

    function bindModalShopCats() {
      const container = document.getElementById("modalShopsContainer");
      if (!container) return;
      container.querySelectorAll("[data-modal-shop-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          c.triggerHaptic(6);
          selectedModalShopCat = btn.getAttribute("data-modal-shop-cat") || "all";
          container.innerHTML = renderCategorizedShopsHtml(allShops, selectedModalShopCat, "data-modal-shop-cat");
          bindModalShopCats();
        });
      });
    }
    bindModalShopCats();

    if (modal._closeTimer) {
      clearTimeout(modal._closeTimer);
      modal._closeTimer = null;
    }
    modal.classList.remove("closing");
    modal.classList.remove("modal-compact");
    modal.classList.remove("hidden");
    root.SMS_MAIN?.syncBodyScrollLock?.();
  }

  function renderSearch(query, useFlip = false) {
    const c = core();
    const list = document.getElementById("searchResults");
    if (!list) return;

    const doRender = () => {
      const q = String(query || "").trim().toLowerCase();
      const stations = c.getStations().filter((st) => {
        if (!q) return true;
        return (
          st.zh.toLowerCase().includes(q) ||
          st.en.toLowerCase().includes(q) ||
          st.code.toLowerCase().includes(q) ||
          (st.exits.zh || []).some((x) => x.toLowerCase().includes(q)) ||
          (st.exits.en || []).some((x) => x.toLowerCase().includes(q))
        );
      });

      list.innerHTML = stations
        .map((st) => {
          const locked = st.status === "unopened" && !c.state.devMode;
          const lines = c.getLines().filter(
            (l) => l.stops.some((x) => x.stationId === st.id) || (l.branch && l.branch.stops.some((x) => x.stationId === st.id))
          );
          return `
            <div class="search-result-card liquid-card" ${locked ? 'style="opacity:0.55;cursor:default;"' : `data-open-station="${st.id}"`}>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="station-code-tag">${esc(st.code)}</span>
                <strong>${esc(c.stationName(st))}</strong>
                ${locked ? `<span class="cars-pill">${c.t("unopenedLabel")}</span>` : ""}
              </div>
              <div class="station-line-chips">${lines.map((l) => lineBadgeHtml(l)).join("")}</div>
            </div>
          `;
        })
        .join("");

      bindStationCardEvents(list);
    };

    if (useFlip) {
      animateListFLIP(list, ".search-result-card", (el) => el.getAttribute("data-open-station"), doRender);
    } else {
      doRender();
    }
  }

  function closeAllModals() {
    const openModals = document.querySelectorAll(".modal:not(.hidden)");
    if (openModals.length === 0) {
      root.SMS_MAIN?.syncBodyScrollLock?.();
      return;
    }
    openModals.forEach((m) => {
      if (m.classList.contains("closing")) return;
      if (document.activeElement && m.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      m.classList.add("closing");
      clearTimeout(m._closeTimer);
      m._closeTimer = setTimeout(() => {
        m.classList.remove("closing");
        m.classList.add("hidden");
        m._closeTimer = null;
        root.SMS_MAIN?.syncBodyScrollLock?.();
      }, 210);
    });
  }

  function bindMapPlannerInputs() {
    const c = core();
    const orig = document.getElementById("mapOriginInput");
    const dest = document.getElementById("mapDestInput");
    const sug = document.getElementById("mapSearchSuggestions");

    function matchRank(text, q) {
      const t = String(text || "").toLowerCase();
      if (!q || !t) return 3;
      if (t === q) return 0;
      if (t.startsWith(q)) return 1;
      if (t.includes(q)) return 2;
      return 3;
    }

    function buildCandidates(val) {
      const q = String(val || "").trim().toLowerCase();
      const stationOut = [];
      const landmarkMap = new Map();

      for (const s of c.getStations()) {
        if (!c.isStationUsable(s)) continue;
        const rZh = matchRank(s.zh, q);
        const rEn = matchRank(s.en, q);
        const rCode = matchRank(s.code, q);
        const stRank = !q ? 1 : Math.min(rZh, rEn, rCode);
        if (!q || stRank < 3) {
          stationOut.push({
            tier: 0,
            matchRank: stRank,
            nameLen: c.stationName(s).length,
            station: s,
            exitCodes: [],
            placeName: ""
          });
        }
        if (q) {
          if (Array.isArray(s.exitDetails) && s.exitDetails.length > 0) {
            for (const ex of s.exitDetails) {
              const pZh = ex.placesZh || [];
              const pEn = ex.placesEn || [];
              const maxLen = Math.max(pZh.length, pEn.length);
              for (let i = 0; i < maxLen; i++) {
                const zh = pZh[i] || "";
                const en = pEn[i] || "";
                const r = Math.min(matchRank(zh, q), matchRank(en, q));
                if (r < 3) {
                  const place = c.state.lang === "zh" ? zh || en : en || zh;
                  const tier = i === 0 ? 1 : 2; // 1 = 大出口 (primary), 2 = 小出口 (secondary)
                  const k = `${s.id}|${place.toLowerCase()}`;
                  const prev = landmarkMap.get(k);
                  if (prev) {
                    if (ex.code && !prev.exitCodes.includes(ex.code)) prev.exitCodes.push(ex.code);
                    if (tier < prev.tier) prev.tier = tier;
                    if (r < prev.matchRank) prev.matchRank = r;
                  } else {
                    landmarkMap.set(k, {
                      tier,
                      matchRank: r,
                      nameLen: place.length,
                      station: s,
                      exitCodes: ex.code ? [ex.code] : [],
                      placeName: place
                    });
                  }
                }
              }
            }
          } else {
            const list = s.exits[c.state.lang] || [];
            const altList = s.exits[c.state.lang === "zh" ? "en" : "zh"] || [];
            for (let i = 0; i < Math.max(list.length, altList.length); i++) {
              const primary = list[i] || altList[i] || "";
              const alt = altList[i] || "";
              const m = String(primary).match(/^([A-Z]\d*)\s+(.*)$/);
              const code = m ? m[1] : "";
              const place = m ? m[2] : primary;
              const altPlace = String(alt).replace(/^[A-Z]\d*\s+/, "");
              const r = Math.min(matchRank(place, q), matchRank(altPlace, q));
              if (r < 3) {
                const k = `${s.id}|${place.toLowerCase()}`;
                const prev = landmarkMap.get(k);
                if (prev) {
                  if (code && !prev.exitCodes.includes(code)) prev.exitCodes.push(code);
                  if (r < prev.matchRank) prev.matchRank = r;
                } else {
                  landmarkMap.set(k, {
                    tier: 1,
                    matchRank: r,
                    nameLen: place.length,
                    station: s,
                    exitCodes: code ? [code] : [],
                    placeName: place
                  });
                }
              }
            }
          }
        }
      }

      const all = [...stationOut, ...landmarkMap.values()];
      if (q) {
        // Priority: 站名 (0) > 大出口 (1) > 小出口 (2), then exact > startsWith > includes, then shorter name
        all.sort((a, b) => {
          if (a.tier !== b.tier) return a.tier - b.tier;
          if (a.matchRank !== b.matchRank) return a.matchRank - b.matchRank;
          if (a.nameLen !== b.nameLen) return a.nameLen - b.nameLen;
          return (a.placeName || c.stationName(a.station)).localeCompare(b.placeName || c.stationName(b.station));
        });
      }
      return all.slice(0, 10);
    }

    function showSug(field, val) {
      if (!sug) return;
      const items = buildCandidates(val);
      if (items.length === 0) {
        sug.classList.add("hidden");
        return;
      }
      sug.innerHTML = items
        .map((item) => {
          const codesStr = (item.exitCodes || []).join(",");
          if (!item.placeName) {
            const serving = c.getLines().filter(
              (l) =>
                l.stops.some((x) => x.stationId === item.station.id) ||
                (l.branch && l.branch.stops.some((x) => x.stationId === item.station.id))
            );
            const badgesHtml = serving.map((l) => lineBadgeHtml(l)).join("");
            return `
              <div class="nav-sug-item" data-pick-st="${item.station.id}" data-pick-codes="" data-pick-place="">
                <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                  <div style="display:inline-flex;align-items:center;gap:3px;flex-shrink:0;">${badgesHtml}</div>
                  <span>${esc(c.stationName(item.station))}</span>
                </div>
                <span class="station-code-tag">${esc(item.station.code)}</span>
              </div>
            `;
          }
          return `
            <div class="nav-sug-item" data-pick-st="${item.station.id}" data-pick-codes="${esc(codesStr)}" data-pick-place="${esc(item.placeName)}">
              <div>${esc(item.placeName)}</div>
            </div>
          `;
        })
        .join("");
      sug.classList.remove("hidden");

      sug.querySelectorAll("[data-pick-st]").forEach((row) => {
        row.addEventListener("click", () => {
          const sid = row.getAttribute("data-pick-st");
          const codesRaw = row.getAttribute("data-pick-codes") || "";
          const codes = codesRaw ? codesRaw.split(",").filter(Boolean) : [];
          const place = row.getAttribute("data-pick-place") || "";
          const exitObj = codes.length > 0 && place
            ? { stationId: sid, code: codes[0], codes, place }
            : null;
          sug.classList.add("hidden");
          if (field === "origin") {
            mapOriginId = sid;
            mapOriginExit = exitObj;
            syncMapPlannerInputs();
            root.SMS_MAP?.renderMap?.();
            if (mapDestId) openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel);
          } else {
            mapDestId = sid;
            mapDestExit = exitObj;
            mapDestExitLabel = exitObj ? `${exitObj.code} ${exitObj.place}` : "";
            if (!mapOriginId) mapOriginId = c.state.mockLocation;
            syncMapPlannerInputs();
            openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel);
          }
        });
      });
    }

    function closeSug(restore = true) {
      if (sug) sug.classList.add("hidden");
      if (restore) syncMapPlannerInputs();
    }

    if (orig) {
      orig.addEventListener("focus", () => {
        closeMapStationUI();
        orig.select();
        showSug("origin", "");
      });
      orig.addEventListener("input", () => showSug("origin", orig.value));
      orig.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { closeSug(true); orig.blur(); }
        else if (e.key === "Enter") { closeSug(false); orig.blur(); }
      });
    }

    if (dest) {
      dest.addEventListener("focus", () => {
        closeMapStationUI();
        dest.select();
        showSug("dest", "");
      });
      dest.addEventListener("input", () => showSug("dest", dest.value));
      dest.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { closeSug(true); dest.blur(); }
        else if (e.key === "Enter") { closeSug(false); dest.blur(); }
      });
    }

    document.addEventListener("pointerdown", (e) => {
      if (sug && !sug.classList.contains("hidden") && !e.target.closest("#mapPlannerBar")) {
        closeSug(true);
      }
    });

    document.getElementById("mapSwapBtn")?.addEventListener("click", () => {
      c.triggerHaptic(10);
      closeSug(false);
      const tmp = mapOriginId;
      mapOriginId = mapDestId;
      mapDestId = tmp;
      const tmpEx = mapOriginExit;
      mapOriginExit = mapDestExit;
      mapDestExit = tmpEx;
      mapDestExitLabel = mapDestExit ? `${mapDestExit.code} ${mapDestExit.place}` : "";
      syncMapPlannerInputs();
    });

    // Callout & Sheet buttons
    document.getElementById("mapSheetCloseBtn")?.addEventListener("click", closeMapStationUI);
    document.getElementById("mapSheetFavBtn")?.addEventListener("click", (ev) => {
      if (!activeMapStationId) return;
      c.triggerHaptic(10);
      if (c.state.favStations.has(activeMapStationId)) c.state.favStations.delete(activeMapStationId);
      else c.state.favStations.add(activeMapStationId);
      c.persistState();
      ev.currentTarget.classList.toggle("active", c.state.favStations.has(activeMapStationId));
      renderHome();
    });

    document.getElementById("mapCalloutOrigin")?.addEventListener("click", () => {
      if (!activeMapStationId) return;
      c.triggerHaptic(8);
      mapOriginId = activeMapStationId;
      syncMapPlannerInputs();
      closeMapStationUI();
      root.SMS_MAP?.renderMap?.();
    });

    document.getElementById("topRouteBackBtn")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      closeRouteSplitView(true);
    });

    document.getElementById("mapCalloutDest")?.addEventListener("click", () => {
      if (!activeMapStationId) return;
      c.triggerHaptic(8);
      const targetId = activeMapStationId;
      if (!mapOriginId) mapOriginId = c.state.mockLocation;
      if (mapOriginId === targetId) {
        showSameLocationAlert();
        return;
      }
      mapDestId = targetId;
      mapDestExitLabel = "";
      closeMapStationUI();
      openJourneyOverlay(mapOriginId, mapDestId, "");
    });

    // Journey Overlay controls
    document.getElementById("journeyBackBtn")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      closeJourneyOverlay();
      clearMapJourneyState(true);
    });
    document.getElementById("journeySwapBtn")?.addEventListener("click", () => {
      c.triggerHaptic(10);
      const tmpEx = mapOriginExit;
      mapOriginExit = mapDestExit;
      mapDestExit = tmpEx;
      mapDestExitLabel = mapDestExit ? `${mapDestExit.code} ${mapDestExit.place}` : "";
      openJourneyOverlay(mapDestId, mapOriginId, mapDestExitLabel, { keepDepartTime: true });
    });
    document.getElementById("journeyFavBtn")?.addEventListener("click", (ev) => {
      if (!mapOriginId || !mapDestId) return;
      c.triggerHaptic(10);
      const added = c.toggleFavTrip(mapOriginId, mapDestId);
      ev.currentTarget.classList.toggle("active", added);
      renderHome();
      if (c.state.activeTab === "fav") renderFavTab();
    });
    document.getElementById("journeyFareBar")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      c.state.passengerType = c.state.passengerType === "adult" ? "concession" : "adult";
      c.persistState();
      openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel, { keepDepartTime: true });
    });
    document.getElementById("journeyDepartNowBtn")?.addEventListener("click", () => {
      c.triggerHaptic(6);
      journeyDepartMode = "now";
      openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel, { keepDepartTime: true });
    });
    document.getElementById("journeyDepartCustomBtn")?.addEventListener("click", () => {
      c.triggerHaptic(6);
      journeyDepartMode = "custom";
      if (!journeyDepartTimeVal) journeyDepartTimeVal = formatHHMM(c.getNowDate());
      openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel, { keepDepartTime: true });
    });
    const depInp = document.getElementById("journeyDepartInput");
    function onDepartTimeChange(val) {
      if (!val) return;
      journeyDepartMode = "custom";
      journeyDepartTimeVal = val;
      openJourneyOverlay(mapOriginId, mapDestId, mapDestExitLabel, { keepDepartTime: true });
    }
    depInp?.addEventListener("change", (e) => onDepartTimeChange(e.target.value));
    depInp?.addEventListener("input", (e) => onDepartTimeChange(e.target.value));
  }

  function setOriginAndPlan(stationId) {
    mapOriginId = stationId;
    root.SMS_MAIN.switchTab("map");
    syncMapPlannerInputs();
  }

  function setDestAndPlan(stationId) {
    const c = core();
    if (!mapOriginId) mapOriginId = c.state.mockLocation;
    root.SMS_MAIN.switchTab("map");
    openJourneyOverlay(mapOriginId, stationId, "");
  }

  root.SMS_VIEWS = {
    renderHome,
    setHomeSeg,
    renderFavTab,
    renderLinesTab,
    renderMapTab,
    renderSearch,
    openStationModal,
    onMapStationClick,
    closeMapStationUI,
    onMapSheetExpandChange,
    refreshMapStationSheet,
    bindMapPlannerInputs,
    openJourneyOverlay,
    closeJourneyOverlay,
    openRouteSplitView,
    closeRouteSplitView,
    isRouteSplitOpen,
    setOriginAndPlan,
    setDestAndPlan,
    closeAllModals,
    getMapOriginId: () => mapOriginId
  };
})(typeof window !== "undefined" ? window : globalThis);

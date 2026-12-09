(function (root) {
  function core() {
    return root.SMS_CORE;
  }
  function views() {
    return root.SMS_VIEWS;
  }

  const TAB_INDEX = { home: 0, map: 1, fav: 2, lines: 3 };
  const tabScrollY = { home: 0, fav: 0, lines: 0, search: 0 };
  let hasInitializedTab = false;
  let versionTapCount = 0;
  let optionsCloseTimer = null;

  function applyTheme() {
    const c = core();
    const m = c.state.themeMode;
    const dark =
      m === "dark" ||
      (m !== "light" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      if (c.state.activeTab === "home") {
        const st = c.getStation(c.state.mockLocation) || c.getStations()[0];
        themeColorMeta.setAttribute("content", (st && st.wallColor) || "#0369a1");
      } else {
        themeColorMeta.setAttribute("content", dark ? "#0c1017" : "#eef2f7");
      }
    }
  }

  function applyFontSize() {
    const c = core();
    document.documentElement.setAttribute("data-font-size", c.state.fontSizeMode);
  }

  function syncTopLocBtn() {
    const c = core();
    const btn = document.getElementById("topLocBtn");
    const lbl = document.getElementById("topLocLabel");
    const locBtn = document.getElementById("mapLocateBtn");
    const splitOpen = !!views().isRouteSplitOpen?.();
    if (btn) {
      const st = c.getStation(c.state.mockLocation) || c.getStations()[0];
      if (lbl && st) lbl.textContent = c.stationName(st);
      const show = (c.state.activeTab === "home" || c.state.activeTab === "map") && !splitOpen;
      btn.classList.toggle("hidden", !show);
      btn.classList.remove("is-hidden");
    }
    if (locBtn) {
      locBtn.classList.toggle("hidden", c.state.activeTab !== "map" || splitOpen);
    }
  }

  function applyI18n() {
    const c = core();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = c.t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      el.setAttribute("placeholder", c.t(el.getAttribute("data-i18n-ph")));
    });
    updateBanners();
    syncOptionsUI();
    syncTopLocBtn();
  }

  function formatDateTimeLocalValue(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function updateBanners() {
    const c = core();
    const mockBanner = document.getElementById("mockTimeBanner");
    const mockText = document.getElementById("mockTimeBannerText");
    if (mockBanner && mockText) {
      if (c.state.mockTimeMode === "custom") {
        const d = c.getNowDate();
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        const zhDays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
        const enDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const dayLbl = c.state.lang === "zh" ? zhDays[d.getDay()] : enDays[d.getDay()];
        mockText.textContent = `⏱ ${dayLbl} ${hh}:${mm}`;
        mockBanner.classList.remove("hidden");
      } else {
        mockBanner.classList.add("hidden");
      }
    }

    const devBanner = document.getElementById("devModeBanner");
    if (devBanner) {
      devBanner.classList.toggle("hidden", !c.state.devMode);
    }
  }

  function switchTab(tab) {
    const c = core();
    if (hasInitializedTab && c.state.activeTab === tab) {
      if (tab === "map") {
        views().closeJourneyOverlay?.();
        views().closeRouteSplitView?.(false);
        views().closeMapStationUI?.();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (hasInitializedTab && c.state.activeTab in tabScrollY) {
      tabScrollY[c.state.activeTab] = window.scrollY;
    }

    c.state.activeTab = tab;
    document.body.classList.toggle("tab-home", tab === "home");
    document.body.classList.toggle("tab-map", tab === "map");
    if (tab !== "home") {
      applyTheme();
    }

    if (tab !== "map") {
      document.getElementById("mapSearchSuggestions")?.classList.add("hidden");
      views().closeJourneyOverlay?.();
      views().closeRouteSplitView?.(false);
      views().closeMapStationUI?.();
    }

    document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
    const target = document.getElementById(tab + "View");
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tab);
    });
    const searchOrb = document.getElementById("navSearchBtn");
    if (searchOrb) searchOrb.classList.toggle("active", tab === "search");

    const ind = document.getElementById("navPillIndicator");
    if (ind) {
      if (TAB_INDEX[tab] !== undefined) {
        const prevIdx = ind.style.getPropertyValue("--tab-idx");
        const nextIdx = String(TAB_INDEX[tab]);
        ind.style.setProperty("--tab-idx", nextIdx);
        ind.classList.remove("is-hidden");
        if (prevIdx !== "" && prevIdx !== nextIdx && !ind.classList.contains("is-dragging")) {
          ind.classList.add("is-moving");
          clearTimeout(ind._moveTimer);
          ind._moveTimer = setTimeout(() => ind.classList.remove("is-moving"), 280);
        }
      } else {
        ind.classList.add("is-hidden");
      }
    }

    renderActiveTab();
    syncTopLocBtn();
    window.scrollTo(0, tab === "map" ? 0 : tabScrollY[tab] || 0);
    hasInitializedTab = true;
  }

  function renderActiveTab(isAutoTick = false) {
    const c = core();
    const v = views();
    const t = c.state.activeTab;
    if (t === "home") v.renderHome();
    else if (t === "map") v.renderMapTab();
    else if (t === "fav") v.renderFavTab();
    else if (t === "lines") v.renderLinesTab(isAutoTick);
    else if (t === "search") v.renderSearch(document.getElementById("searchInput")?.value || "");
  }

  function setSegmentActive(indId, idx, btnIds) {
    const ind = document.getElementById(indId);
    if (ind) ind.style.setProperty("--seg-idx", String(idx));
    btnIds.forEach((id, i) => {
      document.getElementById(id)?.classList.toggle("active", i === idx);
    });
  }

  function syncOptionsUI() {
    const c = core();
    setSegmentActive("optLangIndicator", c.state.lang === "en" ? 1 : 0, ["optLangZh", "optLangEn"]);

    const themeIdx = c.state.themeMode === "light" ? 1 : c.state.themeMode === "dark" ? 2 : 0;
    setSegmentActive("optThemeIndicator", themeIdx, ["optThemeSystem", "optThemeLight", "optThemeDark"]);

    const fontIdx = c.state.fontSizeMode === "large" ? 1 : 0;
    setSegmentActive("optFontSizeIndicator", fontIdx, ["optFontNormal", "optFontLarge"]);

    const timeIdx = c.state.mockTimeMode === "custom" ? 2 : c.state.timeZoneMode === "local" ? 1 : 0;
    setSegmentActive("optTimeIndicator", timeIdx, ["optTimeHk", "optTimeLocal", "optTimeCustom"]);
    document.getElementById("optMockTimeRow")?.classList.toggle("hidden", c.state.mockTimeMode !== "custom");
    if (c.state.mockTimeMode === "custom") {
      const inp = document.getElementById("mockDateTimeInput");
      if (inp && !inp.value) {
        inp.value = c.state.mockTimeInputVal || formatDateTimeLocalValue(c.getNowDate());
      }
    }

    const verEl = document.getElementById("optVersionMeta");
    if (verEl) {
      verEl.textContent = `${c.t("versionLabel")} ${c.APP_VERSION} (${c.DATA_UPDATED})`;
    }
  }

  function syncBodyScrollLock() {
    const hasModal = Boolean(
      document.querySelector(".modal:not(.hidden), #optionsModal:not(.hidden)")
    );
    document.documentElement.classList.toggle("modal-open", hasModal);
    document.body.classList.toggle("modal-open", hasModal);
  }

  function closeOptionsModal() {
    const optModal = document.getElementById("optionsModal");
    if (!optModal || optModal.classList.contains("hidden") || optModal.classList.contains("closing")) return;
    document.getElementById("menuBtn")?.setAttribute("aria-expanded", "false");
    optModal.classList.add("closing");
    clearTimeout(optionsCloseTimer);
    optionsCloseTimer = setTimeout(() => {
      optModal.classList.remove("closing");
      optModal.classList.add("hidden");
      syncBodyScrollLock();
    }, 170);
  }

  let locFilterLineId = "all";

  function openLocModal() {
    const c = core();
    const modal = document.getElementById("locModal");
    const body = document.getElementById("locModalBody");
    if (!modal || !body) return;

    function renderLocList() {
      const lines = c.getLines();
      const filterChips = [
        `<button class="loc-filter-chip ${locFilterLineId === "all" ? "active" : ""}" type="button" data-loc-line="all">${c.t("allLines")}</button>`,
        ...lines.map(
          (l) => `
          <button class="loc-filter-chip ${locFilterLineId === l.id ? "active" : ""}" type="button" data-loc-line="${l.id}">
            <span class="line-badge" style="background:${l.color};color:${l.textColor};width:20px;min-width:20px;height:20px;padding:0;font-size:11.5px;">${l.code}</span>
            <span>${c.lineName(l)}</span>
          </button>`
        )
      ].join("");

      const activeLine = locFilterLineId === "all" ? null : c.getLine(locFilterLineId);
      const allowedIds = activeLine
        ? new Set([
            ...activeLine.stops.map((s) => s.stationId),
            ...(activeLine.branch ? activeLine.branch.stops.map((s) => s.stationId) : [])
          ])
        : null;

      const stationsHtml = c
        .getStations()
        .filter((s) => s.status === "open" && (!allowedIds || allowedIds.has(s.id)))
        .map(
          (s) => `
          <div class="loc-pick-row" data-pick-loc="${s.id}">
            <span>${c.stationName(s)}</span>
            <span class="station-code-tag">${s.code}</span>
          </div>`
        )
        .join("");

      body.innerHTML = `<div class="loc-line-filter">${filterChips}</div>${stationsHtml}`;

      body.querySelectorAll("[data-loc-line]").forEach((btn) => {
        btn.addEventListener("click", () => {
          c.triggerHaptic(6);
          locFilterLineId = btn.getAttribute("data-loc-line");
          renderLocList();
        });
      });

      body.querySelectorAll("[data-pick-loc]").forEach((row) => {
        row.addEventListener("click", () => {
          c.state.mockLocation = row.getAttribute("data-pick-loc");
          c.persistState();
          views().closeAllModals();
          syncTopLocBtn();
          renderActiveTab();
        });
      });
    }

    renderLocList();
    if (modal._closeTimer) {
      clearTimeout(modal._closeTimer);
      modal._closeTimer = null;
    }
    modal.classList.remove("closing");
    modal.classList.remove("modal-compact");
    modal.classList.remove("hidden");
    syncBodyScrollLock();
  }

  // Rubber-band curve and elastic capsule drag physics (ported from NCT App)
  function rubberBand(val, min, max, factor = 0.25) {
    if (val < min) return min - Math.tanh((min - val) * 1.4) * factor;
    if (val > max) return max + Math.tanh((val - max) * 1.4) * factor;
    return val;
  }

  function bindCapsuleDrag(container, itemSelector, indicatorEl, cssVar) {
    if (!container || !indicatorEl) return;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let activeIdx = -1;
    let items = [];
    let barRect = null;
    let padLeft = 0;
    let stepWidth = 0;
    let currentIdxFloat = 0;
    let moved = false;
    let suppressNativeClickUntil = 0;
    let isSyntheticClick = false;

    function idxFromClientX(clientX) {
      const raw = (clientX - barRect.left - padLeft - stepWidth * 0.5) / stepWidth;
      return rubberBand(raw, 0, items.length - 1, 0.22);
    }

    container.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      items = [...container.querySelectorAll(itemSelector)].filter((el) => el.offsetParent !== null);
      if (items.length < 2) return;

      activeIdx = items.findIndex((el) => el.classList.contains("active"));
      if (activeIdx < 0) activeIdx = 0;

      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      barRect = container.getBoundingClientRect();
      const cs = getComputedStyle(container);
      padLeft = parseFloat(cs.paddingLeft) || 4;
      const indRect = indicatorEl.getBoundingClientRect();
      stepWidth = indRect.width > 0 ? indRect.width : (barRect.width - padLeft * 2) / items.length;
      moved = false;
      currentIdxFloat = activeIdx;
    });

    container.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerId || !barRect) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        moved = true;
        indicatorEl.classList.remove("is-hidden");
        indicatorEl.classList.add("is-dragging");
        indicatorEl.style.transition = "none";
        try { container.setPointerCapture(e.pointerId); } catch (_) {}
      }

      currentIdxFloat = idxFromClientX(e.clientX);
      indicatorEl.style.setProperty(cssVar, currentIdxFloat.toFixed(4));

      const screenH = Math.max(500, window.innerHeight || 750);
      const screenW = Math.max(320, window.innerWidth || 400);
      const ny = dy / (screenH * 0.75);
      const nx = dx / (screenW * 0.85);
      const pullY = Math.tanh(ny) * 5.5;
      const pullX = Math.tanh(nx) * 4;
      const vertStretch = Math.tanh(Math.abs(ny)) * 0.065;
      const edgeOver =
        currentIdxFloat < 0
          ? -currentIdxFloat
          : currentIdxFloat > items.length - 1
          ? currentIdxFloat - (items.length - 1)
          : 0;
      const horizStretch = Math.min(0.045, edgeOver * 0.14);

      const barSx = 1 - vertStretch * 0.42 + horizStretch;
      const barSy = 1 + vertStretch - horizStretch * 0.42;
      container.style.transition = "none";
      container.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0) scale(${barSx.toFixed(4)}, ${barSy.toFixed(4)})`;
    });

    function endDrag(e) {
      if (e.pointerId !== pointerId) return;
      pointerId = null;

      const wasMoved = moved;
      const targetIdx = Math.max(0, Math.min(items.length - 1, Math.round(currentIdxFloat)));
      indicatorEl.classList.remove("is-dragging");
      indicatorEl.style.transition = "";
      container.style.transition = "transform 0.32s cubic-bezier(0.22, 1.12, 0.36, 1)";
      container.style.transform = "";

      if (wasMoved) {
        suppressNativeClickUntil = Date.now() + 260;
        indicatorEl.style.setProperty(cssVar, String(targetIdx));
        if (items[targetIdx] && (targetIdx !== activeIdx || !items[targetIdx].classList.contains("active"))) {
          isSyntheticClick = true;
          try { items[targetIdx].click(); } finally { isSyntheticClick = false; }
        }
      }

      activeIdx = -1;
      barRect = null;
      moved = false;
    }

    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointercancel", endDrag);

    container.addEventListener(
      "click",
      (e) => {
        if (isSyntheticClick) return;
        if (Date.now() < suppressNativeClickUntil) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const btn = e.target.closest(itemSelector);
        if (btn && !indicatorEl.classList.contains("is-dragging")) {
          indicatorEl.classList.add("is-moving");
          clearTimeout(indicatorEl._moveTimer);
          indicatorEl._moveTimer = setTimeout(() => indicatorEl.classList.remove("is-moving"), 260);
        }
      },
      true
    );
  }

  function initLiquidCircleButtons() {
    let activeBtn = null;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let captured = false;

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const btn = e.target.closest(".glass-circle-btn, .liquid-search-orb");
      if (!btn || btn.classList.contains("is-hidden")) return;
      activeBtn = btn;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      captured = false;
      btn.style.transition = "transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)";
      btn.style.transform = "scale(1.03)";
    });

    document.addEventListener("pointermove", (e) => {
      if (!activeBtn || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!captured && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        captured = true;
        try { activeBtn.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (!captured) return;
      const refSpan = Math.max(360, Math.min(window.innerWidth || 400, window.innerHeight || 750) * 0.85);
      const nx = dx / refSpan;
      const ny = dy / refSpan;
      const tx = Math.tanh(nx) * 9.5;
      const ty = Math.tanh(ny) * 9.5;
      const absNx = Math.abs(nx);
      const absNy = Math.abs(ny);
      const sx = 1.02 + Math.tanh(absNx) * 0.18 - Math.tanh(absNy) * 0.085;
      const sy = 1.02 + Math.tanh(absNy) * 0.18 - Math.tanh(absNx) * 0.085;
      activeBtn.style.transition = "none";
      activeBtn.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    });

    function releaseCircle(e) {
      if (!activeBtn || e.pointerId !== pointerId) return;
      const btn = activeBtn;
      activeBtn = null;
      pointerId = null;
      captured = false;
      btn.style.transition = "transform 0.3s cubic-bezier(0.22, 1.12, 0.36, 1)";
      btn.style.transform = "";
      setTimeout(() => {
        if (btn && btn !== activeBtn) btn.style.transition = "";
      }, 320);
    }

    document.addEventListener("pointerup", releaseCircle);
    document.addEventListener("pointercancel", releaseCircle);
  }

  function initModalSwipeClose() {
    document.querySelectorAll(".modal").forEach((modal) => {
      const sheet = modal.querySelector(".modal-sheet");
      const backdrop = modal.querySelector(".modal-backdrop");
      const body = modal.querySelector(".modal-body");
      if (!sheet) return;

      let tracking = false;
      let swiping = false;
      let startX = 0;
      let startY = 0;
      let lastDy = 0;
      let startTime = 0;
      let startedInBody = false;

      sheet.addEventListener(
        "touchstart",
        (e) => {
          if (modal.classList.contains("hidden") || modal.classList.contains("closing") || e.touches.length !== 1) return;
          const t = e.touches[0];
          startedInBody = !!(body && body.contains(e.target));
          if (startedInBody && body.scrollTop > 0) return;
          tracking = true;
          swiping = false;
          startX = t.clientX;
          startY = t.clientY;
          lastDy = 0;
          startTime = Date.now();
        },
        { passive: true }
      );

      sheet.addEventListener(
        "touchmove",
        (e) => {
          if (!tracking || e.touches.length !== 1) return;
          const t = e.touches[0];
          const dx = t.clientX - startX;
          const dy = t.clientY - startY;

          if (!swiping) {
            if (dy < -6 || (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy))) {
              tracking = false;
              return;
            }
            if (dy > 10 && (!startedInBody || !body || body.scrollTop <= 0)) {
              swiping = true;
              sheet.style.transition = "none";
              if (backdrop) backdrop.style.transition = "none";
            } else {
              return;
            }
          }

          if (swiping) {
            e.preventDefault();
            lastDy = Math.max(0, dy);
            sheet.style.transform = `translate3d(0, ${lastDy}px, 0)`;
            if (backdrop) {
              const ratio = Math.max(0, 1 - lastDy / Math.max(220, sheet.offsetHeight * 0.7));
              backdrop.style.opacity = String(ratio);
            }
          }
        },
        { passive: false }
      );

      function endModalSwipe() {
        if (!tracking) return;
        tracking = false;
        if (!swiping) return;
        swiping = false;
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = lastDy / elapsed;
        if (lastDy > 95 || (lastDy > 40 && velocity > 0.35)) {
          sheet.style.transition = "transform 0.2s cubic-bezier(0.4, 0, 1, 1)";
          sheet.style.transform = "translate3d(0, 100%, 0)";
          if (backdrop) {
            backdrop.style.transition = "opacity 0.2s ease";
            backdrop.style.opacity = "0";
          }
          setTimeout(() => {
            modal.classList.add("hidden");
            sheet.style.transition = "";
            sheet.style.transform = "";
            if (backdrop) {
              backdrop.style.transition = "";
              backdrop.style.opacity = "";
            }
            syncBodyScrollLock();
          }, 200);
        } else {
          sheet.style.transition = "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)";
          sheet.style.transform = "translate3d(0, 0, 0)";
          if (backdrop) {
            backdrop.style.transition = "opacity 0.2s ease";
            backdrop.style.opacity = "";
          }
          setTimeout(() => {
            sheet.style.transition = "";
            sheet.style.transform = "";
            if (backdrop) backdrop.style.transition = "";
          }, 225);
        }
      }

      sheet.addEventListener("touchend", endModalSwipe, { passive: true });
      sheet.addEventListener("touchcancel", endModalSwipe, { passive: true });
    });

    // Swipe up to expand / swipe down to collapse or dismiss #mapStationSheet
    const mapSheet = document.getElementById("mapStationSheet");
    const mapScroll = mapSheet?.querySelector(".map-sheet-scroll");
    if (mapSheet) {
      let mTrack = false;
      let mSwipe = false;
      let mDir = "";
      let mStartExpanded = false;
      let mStartX = 0;
      let mStartY = 0;
      let mStartH = 0;
      let mCollapsedH = 0;
      let mExpandedH = 0;
      let mDy = 0;
      let mTime = 0;
      let mInScroll = false;

      function measureSheetHeights() {
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const maxH = parseFloat(getComputedStyle(mapSheet).maxHeight);
        mCollapsedH = Math.round(vh * 0.54);
        mExpandedH = Number.isFinite(maxH) && maxH > mCollapsedH ? Math.round(maxH) : Math.round(vh - 64);
      }

      mapSheet.querySelector(".sheet-drag-handle")?.addEventListener("click", () => {
        if (!mapSheet.classList.contains("is-open")) return;
        const next = !mapSheet.classList.contains("is-expanded");
        mapSheet.classList.toggle("is-expanded", next);
        views().onMapSheetExpandChange?.(next);
      });

      mapSheet.addEventListener(
        "touchstart",
        (e) => {
          if (!mapSheet.classList.contains("is-open") || e.touches.length !== 1) return;
          const t = e.touches[0];
          mInScroll = !!(mapScroll && mapScroll.contains(e.target));
          mStartExpanded = mapSheet.classList.contains("is-expanded");
          measureSheetHeights();
          mStartH = mapSheet.getBoundingClientRect().height || (mStartExpanded ? mExpandedH : mCollapsedH);
          mTrack = true;
          mSwipe = false;
          mDir = "";
          mStartX = t.clientX;
          mStartY = t.clientY;
          mDy = 0;
          mTime = Date.now();
        },
        { passive: true }
      );

      mapSheet.addEventListener(
        "touchmove",
        (e) => {
          if (!mTrack || e.touches.length !== 1) return;
          const t = e.touches[0];
          const dx = t.clientX - mStartX;
          const dy = t.clientY - mStartY;
          if (!mSwipe) {
            if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
              mTrack = false;
              return;
            }
            if (!mStartExpanded && dy < -10) {
              mSwipe = true;
              mDir = "up";
              mapSheet.style.transition = "none";
            } else if (dy > 10 && (!mInScroll || !mapScroll || mapScroll.scrollTop <= 0)) {
              mSwipe = true;
              mDir = "down";
              mapSheet.style.transition = "none";
            } else {
              return;
            }
          }
          if (mSwipe) {
            e.preventDefault();
            mDy = dy;
            const targetH = mStartH - dy;
            if (targetH >= mCollapsedH) {
              const clampedH = Math.min(mExpandedH, targetH);
              mapSheet.style.height = `${clampedH.toFixed(1)}px`;
              mapSheet.style.transform = "translate3d(0, 0, 0)";
            } else {
              const extraDown = mCollapsedH - targetH;
              mapSheet.style.height = `${mCollapsedH}px`;
              mapSheet.style.transform = `translate3d(0, ${extraDown.toFixed(1)}px, 0)`;
            }
          }
        },
        { passive: false }
      );

      function endMapSheetSwipe() {
        if (!mTrack) return;
        mTrack = false;
        if (!mSwipe) return;
        mSwipe = false;
        const vel = Math.abs(mDy) / Math.max(1, Date.now() - mTime);
        const curH = mStartH - mDy;
        const midH = (mCollapsedH + mExpandedH) * 0.5;
        mapSheet.style.transition = "";
        mapSheet.style.height = "";
        mapSheet.style.transform = "";
        if (mDir === "up") {
          if (curH > midH || mDy < -60 || (mDy < -24 && vel > 0.3)) {
            mapSheet.classList.add("is-expanded");
            views().onMapSheetExpandChange?.(true);
          }
        } else if (mDir === "down") {
          if (mStartExpanded) {
            if (curH < mCollapsedH - 95) {
              views().closeMapStationUI?.();
            } else if (curH < midH || mDy > 65 || (mDy > 28 && vel > 0.32)) {
              mapSheet.classList.remove("is-expanded");
              views().onMapSheetExpandChange?.(false);
            }
          } else if (mDy > 80 || (mDy > 36 && vel > 0.32)) {
            views().closeMapStationUI?.();
          }
        }
      }

      mapSheet.addEventListener("touchend", endMapSheetSwipe, { passive: true });
      mapSheet.addEventListener("touchcancel", endMapSheetSwipe, { passive: true });
    }
  }

  function bindGlobalEvents() {
    const c = core();
    const v = views();

    document.querySelectorAll(".nav-tab, #navSearchBtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        c.triggerHaptic(8);
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    document.getElementById("topLocBtn")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      openLocModal();
    });

    // Map controls
    document.getElementById("mapLocateBtn")?.addEventListener("click", () => {
      c.triggerHaptic(10);
      root.SMS_MAP?.centerOnStation(c.state.mockLocation, true);
    });
    document.getElementById("mapHighlightClear")?.addEventListener("click", () => {
      c.state.highlightedItinerary = null;
      v.renderMapTab();
    });
    document.getElementById("optShareMapBtn")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      closeOptionsModal();
      root.SMS_MAP?.exportMapPng();
    });
    document.getElementById("optShareAppBtn")?.addEventListener("click", async () => {
      c.triggerHaptic(8);
      const url = /^https?:/i.test(location.href) ? location.href : "https://github.com/SCWSProduction/smsmobile";
      if (navigator.share) {
        try {
          await navigator.share({ title: "SMS Mobile", text: "上門市地鐵 Sheung Mun Subway", url });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        c.showToast(c.t("linkCopied"));
      } catch (_) {}
    });

    // Search input
    document.getElementById("searchInput")?.addEventListener("input", (e) => {
      v.renderSearch(e.target.value, true);
    });

    // Options popover
    const optModal = document.getElementById("optionsModal");
    document.getElementById("menuBtn")?.addEventListener("click", () => {
      c.triggerHaptic(8);
      if (optModal?.classList.contains("hidden") || optModal?.classList.contains("closing")) {
        clearTimeout(optionsCloseTimer);
        optModal.classList.remove("closing");
        optModal.classList.remove("hidden");
        document.getElementById("menuBtn")?.setAttribute("aria-expanded", "true");
        syncBodyScrollLock();
      } else {
        closeOptionsModal();
      }
    });
    optModal?.querySelector(".options-backdrop")?.addEventListener("click", closeOptionsModal);

    // Prevent background page scroll when dragging over modal/options backdrops
    document.querySelectorAll(".modal-backdrop, .options-backdrop").forEach((el) => {
      el.addEventListener(
        "touchmove",
        (e) => {
          e.preventDefault();
        },
        { passive: false }
      );
    });

    // Sync system theme changes live
    if (window.matchMedia) {
      const themeMql = window.matchMedia("(prefers-color-scheme: dark)");
      themeMql.addEventListener?.("change", () => {
        if (c.state.themeMode === "system") applyTheme();
      });
    }

    document.getElementById("optLangZh")?.addEventListener("click", () => {
      c.state.lang = "zh";
      c.persistState();
      applyI18n();
      renderActiveTab();
    });
    document.getElementById("optLangEn")?.addEventListener("click", () => {
      c.state.lang = "en";
      c.persistState();
      applyI18n();
      renderActiveTab();
    });

    document.getElementById("optThemeSystem")?.addEventListener("click", () => {
      c.state.themeMode = "system";
      c.persistState();
      applyTheme();
      syncOptionsUI();
    });
    document.getElementById("optThemeLight")?.addEventListener("click", () => {
      c.state.themeMode = "light";
      c.persistState();
      applyTheme();
      syncOptionsUI();
    });
    document.getElementById("optThemeDark")?.addEventListener("click", () => {
      c.state.themeMode = "dark";
      c.persistState();
      applyTheme();
      syncOptionsUI();
    });

    document.getElementById("optFontNormal")?.addEventListener("click", () => {
      c.state.fontSizeMode = "normal";
      c.persistState();
      applyFontSize();
      syncOptionsUI();
    });
    document.getElementById("optFontLarge")?.addEventListener("click", () => {
      c.state.fontSizeMode = "large";
      c.persistState();
      applyFontSize();
      syncOptionsUI();
    });

    document.getElementById("optTimeHk")?.addEventListener("click", () => {
      c.state.mockTimeMode = "live";
      c.state.timeZoneMode = "hk";
      c.persistState();
      updateBanners();
      syncOptionsUI();
      renderActiveTab();
    });
    document.getElementById("optTimeLocal")?.addEventListener("click", () => {
      c.state.mockTimeMode = "live";
      c.state.timeZoneMode = "local";
      c.persistState();
      updateBanners();
      syncOptionsUI();
      renderActiveTab();
    });
    document.getElementById("optTimeCustom")?.addEventListener("click", () => {
      c.state.mockTimeMode = "custom";
      const inp = document.getElementById("mockDateTimeInput");
      const curVal = (inp && inp.value) || c.state.mockTimeInputVal || formatDateTimeLocalValue(c.getNowDate());
      if (inp) inp.value = curVal;
      c.state.mockTimeInputVal = curVal;
      const parsed = new Date(curVal);
      c.state.mockTimeAnchorMs = Number.isNaN(parsed.getTime()) ? c.getNowDate().getTime() : parsed.getTime();
      c.state.mockTimeSetAtMs = Date.now();
      c.persistState();
      updateBanners();
      syncOptionsUI();
      renderActiveTab();
      v.refreshMapStationSheet?.();
    });
    function applyCustomDateTime(val) {
      const parsed = new Date(val);
      if (!Number.isNaN(parsed.getTime())) {
        c.state.mockTimeInputVal = val;
        c.state.mockTimeAnchorMs = parsed.getTime();
        c.state.mockTimeSetAtMs = Date.now();
        c.state.mockTimeMode = "custom";
        c.persistState();
        updateBanners();
        renderActiveTab();
        v.refreshMapStationSheet?.();
      }
    }
    const mockDtInp = document.getElementById("mockDateTimeInput");
    mockDtInp?.addEventListener("change", (e) => applyCustomDateTime(e.target.value));
    mockDtInp?.addEventListener("input", (e) => applyCustomDateTime(e.target.value));

    document.getElementById("resetMockTimeBtn")?.addEventListener("click", () => {
      c.state.mockTimeMode = "live";
      c.persistState();
      updateBanners();
      syncOptionsUI();
      renderActiveTab();
      v.refreshMapStationSheet?.();
    });

    document.getElementById("optVersionMeta")?.addEventListener("click", () => {
      versionTapCount += 1;
      if (versionTapCount >= 5) {
        versionTapCount = 0;
        c.state.devMode = !c.state.devMode;
        c.persistState();
        updateBanners();
        renderActiveTab();
        c.showToast(c.state.devMode ? "DEV MODE ON" : "DEV MODE OFF");
      }
    });

    document.getElementById("exitDevModeBtn")?.addEventListener("click", () => {
      c.state.devMode = false;
      c.persistState();
      updateBanners();
      renderActiveTab();
    });

    // Modal close buttons
    document.querySelectorAll(".modal .modal-backdrop, .modal [data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => v.closeAllModals());
    });

    // Liquid Glass capsule drag & circle elasticity
    bindCapsuleDrag(document.querySelector(".liquid-pill-bar"), ".nav-tab", document.getElementById("navPillIndicator"), "--tab-idx");
    document.querySelectorAll("#optionsModal .glass-segment").forEach((seg) => {
      const ind = seg.querySelector(".seg-indicator");
      bindCapsuleDrag(seg, ".seg-btn", ind, "--seg-idx");
    });
    document.querySelectorAll(".home-seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        c.triggerHaptic(8);
        v.setHomeSeg?.(Number(btn.getAttribute("data-home-seg")) || 0);
      });
    });
    bindCapsuleDrag(document.getElementById("homeSegBar"), ".home-seg-btn", document.getElementById("homeSegIndicator"), "--sort-idx");

    initLiquidCircleButtons();
    initModalSwipeClose();
    initMobileKeyboardViewport();
  }

  function initMobileKeyboardViewport() {
    function isTextInput(el) {
      if (!el) return false;
      if (el.tagName === "TEXTAREA") return true;
      if (el.tagName === "INPUT") {
        const t = (el.type || "text").toLowerCase();
        return !["checkbox", "radio", "range", "button", "submit", "reset", "color"].includes(t);
      }
      return false;
    }

    const syncViewport = () => {
      const ae = document.activeElement;
      const focused = isTextInput(ae);
      if (window.visualViewport) {
        const vv = window.visualViewport;
        const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        const kbOpen = Boolean(focused && (kbHeight > 80 || window.innerWidth <= 520));
        document.documentElement.classList.toggle("keyboard-open", kbOpen);
        if (kbOpen) {
          document.documentElement.style.setProperty("--vv-h", `${Math.round(vv.height)}px`);
          if (core().state.activeTab === "map" && (window.scrollY > 0 || vv.offsetTop > 0)) {
            window.scrollTo(0, 0);
          }
        } else {
          document.documentElement.style.removeProperty("--vv-h");
        }
      } else {
        document.documentElement.classList.toggle("keyboard-open", focused);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncViewport);
      window.visualViewport.addEventListener("scroll", syncViewport);
    }
    document.addEventListener("focusin", (e) => {
      if (isTextInput(e.target)) {
        document.documentElement.classList.add("keyboard-open");
      }
      setTimeout(syncViewport, 60);
    });
    document.addEventListener("focusout", () =>
      setTimeout(() => {
        syncViewport();
        if (!isTextInput(document.activeElement) && core().state.activeTab === "map") {
          window.scrollTo(0, 0);
        }
      }, 90)
    );
  }

  function dismissSplash() {
    const splash = document.getElementById("appSplash");
    if (!splash) return;
    const minDelay = new Promise((res) => setTimeout(res, 420));
    const fontsReady =
      document.fonts && document.fonts.ready
        ? Promise.all([
            document.fonts.load('400 58px "SMSCalligraphy"').catch(() => {}),
            document.fonts.ready
          ])
        : Promise.resolve();
    const maxWait = new Promise((res) => setTimeout(res, 1400));

    Promise.all([minDelay, Promise.race([fontsReady, maxWait])]).then(() => {
      splash.classList.add("is-done");
      setTimeout(() => splash.remove(), 360);
    });
  }

  function init() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      }).catch(() => {});
    }
    applyTheme();
    applyFontSize();
    applyI18n();
    views().bindMapPlannerInputs();
    bindGlobalEvents();
    switchTab("home");
    dismissSplash();

    setInterval(() => {
      const c = core();
      const t = c.state.activeTab;
      if (c.state.mockTimeMode === "custom") updateBanners();
      if (t === "home" || t === "lines" || t === "fav") renderActiveTab(true);
      else if (t === "map") views().refreshMapStationSheet?.();
    }, 10000);
  }

  root.SMS_MAIN = {
    switchTab,
    renderActiveTab,
    syncBodyScrollLock,
    syncTopLocBtn,
    openLocModal
  };

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", init);
  }
})(typeof window !== "undefined" ? window : globalThis);

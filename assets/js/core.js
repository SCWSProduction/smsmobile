(function (root) {
  const hasDom = typeof document !== "undefined";
  const storage = typeof localStorage !== "undefined" ? localStorage : null;

  function getItem(k, fallback) {
    try {
      const v = storage ? storage.getItem(k) : null;
      return v !== null ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setItem(k, v) {
    try {
      if (storage) storage.setItem(k, v);
    } catch (e) {}
  }

  function detectLang() {
    if (typeof navigator === "undefined") return "zh";
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const c of list) {
      const s = String(c).toLowerCase();
      if (s.startsWith("zh") || s.includes("-hk") || s.includes("-tw") || s.includes("hant")) return "zh";
    }
    return "en";
  }

  const state = {
    lang: getItem("sms_lang", "") || detectLang(),
    themeMode: getItem("sms_theme", "system"),
    fontSizeMode: getItem("sms_font", "normal"),
    timeZoneMode: getItem("sms_tz", "hk"),
    mockTimeMode: getItem("sms_mock_time_mode", "live"),
    mockTimeInputVal: getItem("sms_mock_time_val", ""),
    mockTimeAnchorMs: null,
    mockTimeSetAtMs: (() => {
      const n = Number(getItem("sms_mock_time_set_at", ""));
      return Number.isFinite(n) && n > 0 ? n : Date.now();
    })(),
    mockLocation: getItem("sms_mock_loc", "pak_shui_west"),
    devMode: getItem("sms_dev_mode", "0") === "1",
    passengerType: getItem("sms_pax", "adult"),
    activeTab: "home",
    selectedLineId: "1",
    selectedStationId: "nam_wai",
    highlightedItinerary: null,
    favStations: new Set(),
    favTrips: []
  };

  if (state.lang !== "zh" && state.lang !== "en") state.lang = "zh";
  if (!["system", "light", "dark"].includes(state.themeMode)) state.themeMode = "system";
  if (!["normal", "large"].includes(state.fontSizeMode)) state.fontSizeMode = "normal";
  if (!["hk", "local"].includes(state.timeZoneMode)) state.timeZoneMode = "hk";

  try {
    const savedFavs = JSON.parse(getItem("sms_favs", "[]"));
    if (Array.isArray(savedFavs)) state.favStations = new Set(savedFavs);
  } catch (e) {}

  try {
    const savedTrips = JSON.parse(getItem("sms_fav_trips", "[]"));
    if (Array.isArray(savedTrips)) state.favTrips = savedTrips;
  } catch (e) {}

  if (state.mockTimeMode === "custom" && state.mockTimeInputVal) {
    const parsed = new Date(state.mockTimeInputVal);
    if (!Number.isNaN(parsed.getTime())) {
      state.mockTimeAnchorMs = parsed.getTime();
    } else {
      state.mockTimeMode = "live";
    }
  }

  const I18N = {
    zh: {
      appName: "上門地鐵",
      tabHome: "首頁",
      tabMap: "車程",
      tabFav: "收藏",
      tabLines: "路綫",
      lineStatusTitle: "各綫服務狀況",
      nearbyTitle: "鄰近車站",
      currentStationNext: "本站下班車",
      homeTabNext: "下班車",
      homeTabRoutes: "常用路綫",
      homeTabShops: "車站商店",
      favRoutesTitle: "常用路綫",
      favTitle: "常用車站",
      noFavs: "尚未收藏任何車站",
      noFavTrips: "尚未收藏任何行程",
      nextTrainTitle: "下班列車",
      tripTitle: "行程指南",
      searchTitle: "搜尋",
      searchPlaceholder: "搜尋車站、代碼、路綫或出口地標",
      originPlaceholder: "選擇起點或地點",
      destPlaceholder: "選擇終點或地點",
      shareMapPng: "分享路綫圖 (PNG)",
      shareImgBtn: "分享圖片",
      downloadImgBtn: "下載 PNG",
      longPressSaveHint: "如無法直接分享，亦可長按上方圖片儲存",
      shareApp: "分享 App",
      linkCopied: "已複製連結",
      mapExportFailed: "無法產生路綫圖 PNG",
      locateMe: "定位",
      originBtn: "起點",
      destBtn: "終點",
      suggestedRoute: "建議路綫",
      fasterOption: "更快選項",
      otherOptions: "其他選項",
      fromFarePrefix: "起",
      waitMin: "候車",
      walkMin: "步行",
      exitGuidePrefix: "建議出口：",
      sameLocAlertTitle: "起點與終點相同",
      sameLocAlertBody: "你選擇的車站與目前定位站相同，請先揀選其他起點或目的地。",
      serviceHours: "服務時間",
      stationFacilities: "車站設施",
      exitInfo: "出口資訊",
      stationLayout: "車站位置圖",
      layoutComingSoon: "車站位置圖功能即將推出",
      stationShops: "車站商店",
      shopRetail: "生活百貨",
      shopConvenience: "便利零售",
      shopFood: "食物及飲品",
      shopFashion: "時裝及飾物",
      shopHealth: "健康及美容",
      shopBank: "銀行",
      shopServices: "乘客服務",
      shopOther: "其他",
      changeLocHint: "切換位置",
      sortFastest: "最快",
      sortFewest: "最少轉乘",
      sortCheapest: "最平",
      paxAdult: "成人",
      paxConcession: "特惠",
      statusNormal: "服務正常",
      serviceEnded: "非服務時段",
      allLinesNormal: "所有路綫服務正常",
      otherLinesNormal: "其餘路綫服務正常",
      statusDelay: "輕微延誤",
      statusEvent: "活動加密班次",
      statusRace: "賽馬日（三／日）",
      carsUnit: "卡",
      minUnit: "分鐘",
      arriving: "即將到達",
      departing: "正在離站",
      toPrefix: "往 ",
      viaRacecourse: "經馬場",
      platform: "月台",
      stopsCount: "個站",
      transferCross: "對面月台轉乘（四軌並行）",
      transferConcourse: "經大堂轉乘",
      showOnMap: "在地圖顯示",
      detailsBtn: "詳細行程",
      stationInfoBtn: "車站資訊",
      setOrigin: "由此出發",
      setDest: "往此站",
      viewNextTrain: "查看班次",
      unopenedLabel: "暫未開通",
      raceClosedLabel: "非賽馬日暫停",
      distantZone: "遠距離區",
      futureExt: "未來延伸",
      exitsTitle: "車站出口",
      facilitiesTitle: "站內設施",
      firstLastTitle: "首尾班車",
      stationOpenHours: "車站開放時間",
      allLines: "全部",
      availableExits: "可用出口",
      unavailableExits: "未設出口",
      favAdd: "加入收藏",
      favRemove: "已收藏",
      removeBtn: "移除",
      undoBtn: "復原",
      removedFromFav: "已從收藏移除 ",
      departTimeLabel: "出發",
      departNow: "現在",
      departCustom: "自訂",
      firstTrainAt: "首班車",
      reverseTrip: "反轉行程",
      optLang: "語言",
      optTheme: "外觀",
      optThemeAuto: "自動",
      optFont: "字體大小",
      optFontNormal: "標準",
      optFontLarge: "大字",
      optTime: "時間",
      optTimeHk: "香港",
      optTimeLocal: "本地",
      optTimeCustom: "自訂",
      optRaceDay: "馬場賽馬日",
      optRaceAuto: "自動",
      optSportsEvent: "體育城活動",
      on: "開啟",
      off: "關閉",
      resetLive: "恢復即時",
      exitDev: "關閉",
      pickLocation: "選擇目前模擬車站",
      noRouteFound: "未能找到可用路綫（請檢查車站是否已開通或賽馬日設定）",
      sameStationTip: "起點與終點相同",
      clearHighlight: "清除路綫",
      quadTrackHint: "四軌並行快慢綫",
      versionLabel: "版本"
    },
    en: {
      appName: "SMS Mobile",
      tabHome: "Home",
      tabMap: "Journey",
      tabFav: "Saved",
      tabLines: "Lines",
      lineStatusTitle: "Line Status",
      nearbyTitle: "Nearby Station",
      currentStationNext: "Next Trains Here",
      homeTabNext: "Next Train",
      homeTabRoutes: "Saved Trips",
      homeTabShops: "Shops",
      favRoutesTitle: "Saved Journeys",
      favTitle: "Favorite Stations",
      noFavs: "No favorite stations yet",
      noFavTrips: "No saved journeys yet",
      nextTrainTitle: "Next Train",
      tripTitle: "Trip Planner",
      searchTitle: "Search",
      searchPlaceholder: "Search station, code, line or landmark",
      originPlaceholder: "Origin station or place",
      destPlaceholder: "Destination station or place",
      shareMapPng: "Share Map (PNG)",
      shareImgBtn: "Share Image",
      downloadImgBtn: "Download PNG",
      longPressSaveHint: "You can also long-press the image above to save",
      shareApp: "Share App",
      linkCopied: "Link copied",
      mapExportFailed: "Failed to export map PNG",
      locateMe: "Locate",
      originBtn: "From",
      destBtn: "To",
      suggestedRoute: "Suggested Route",
      fasterOption: "Faster Option",
      otherOptions: "Other Options",
      fromFarePrefix: "From ",
      waitMin: "Wait",
      walkMin: "Walk",
      exitGuidePrefix: "Suggested Exit: ",
      sameLocAlertTitle: "Same Origin & Destination",
      sameLocAlertBody: "This station is already your current location. Please pick a different origin or destination.",
      serviceHours: "Service Hours",
      stationFacilities: "Facilities",
      exitInfo: "Exit Info",
      stationLayout: "Station Map",
      layoutComingSoon: "Station layout map coming soon",
      stationShops: "Station Shops",
      shopRetail: "Lifestyle",
      shopConvenience: "Convenience",
      shopFood: "Food & Drinks",
      shopFashion: "Fashion & Accessories",
      shopHealth: "Health & Beauty",
      shopBank: "Banking",
      shopServices: "Passenger Services",
      shopOther: "Others",
      changeLocHint: "Switch",
      sortFastest: "Fastest",
      sortFewest: "Fewest Transfers",
      sortCheapest: "Cheapest",
      paxAdult: "Adult",
      paxConcession: "Concession",
      statusNormal: "Good Service",
      serviceEnded: "Service Ended",
      allLinesNormal: "All lines operating normally",
      otherLinesNormal: "Other lines operating normally",
      statusDelay: "Minor Delay",
      statusEvent: "Event Extra Service",
      statusRace: "Race Day (Wed/Sun)",
      carsUnit: "-car",
      minUnit: "min",
      arriving: "Arriving",
      departing: "Departing",
      toPrefix: "To ",
      viaRacecourse: "Via Racecourse",
      platform: "Platform",
      stopsCount: "stops",
      transferCross: "Cross-platform transfer (4-track)",
      transferConcourse: "Transfer via concourse",
      showOnMap: "Show on Map",
      detailsBtn: "Details",
      stationInfoBtn: "Station Info",
      setOrigin: "From Here",
      setDest: "To Here",
      viewNextTrain: "Next Train",
      unopenedLabel: "Not Opened",
      raceClosedLabel: "Closed (Non-Race Day)",
      distantZone: "Distant Zone",
      futureExt: "Future Ext.",
      exitsTitle: "Station Exits",
      facilitiesTitle: "Facilities",
      firstLastTitle: "First & Last Trains",
      stationOpenHours: "Station Opening Hours",
      allLines: "All",
      availableExits: "Available Exits",
      unavailableExits: "Not Available",
      favAdd: "Favorite",
      favRemove: "Favorited",
      removeBtn: "Remove",
      undoBtn: "Undo",
      removedFromFav: "Removed ",
      departTimeLabel: "Depart",
      departNow: "Now",
      departCustom: "Custom",
      firstTrainAt: "First train",
      reverseTrip: "Reverse trip",
      optLang: "Language",
      optTheme: "Appearance",
      optThemeAuto: "Auto",
      optFont: "Text Size",
      optFontNormal: "Normal",
      optFontLarge: "Large",
      optTime: "Time",
      optTimeHk: "HK",
      optTimeLocal: "Local",
      optTimeCustom: "Custom",
      optRaceDay: "Racecourse Day",
      optRaceAuto: "Auto",
      optSportsEvent: "Sports Park Event",
      on: "ON",
      off: "OFF",
      resetLive: "Live",
      exitDev: "Exit",
      pickLocation: "Select Mock Location",
      noRouteFound: "No available route found (check unopened stations or Race Day toggle)",
      sameStationTip: "Origin and destination are the same",
      clearHighlight: "Clear Route",
      quadTrackHint: "4-track express corridor",
      versionLabel: "Version"
    }
  };

  function t(key) {
    const dict = I18N[state.lang] || I18N.zh;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function getStations() {
    return root.SMS_STATIONS || [];
  }

  function getLines() {
    return root.SMS_LINES || [];
  }

  function getTransfers() {
    return root.SMS_TRANSFERS || [];
  }

  function getStation(id) {
    return getStations().find((s) => s.id === id) || null;
  }

  function getLine(id) {
    return getLines().find((l) => l.id === id) || null;
  }

  function stationName(st) {
    if (!st) return "";
    return state.lang === "zh" ? st.zh : st.en;
  }

  function lineName(line) {
    if (!line) return "";
    return state.lang === "zh" ? line.zh : line.en;
  }

  function isRaceDayActive(date) {
    const d = date || getNowDate();
    const day = d.getDay();
    const minOfDay = d.getHours() * 60 + d.getMinutes();
    if (day === 3) return minOfDay >= 1050 && minOfDay <= 1410;
    if (day === 0) return minOfDay >= 690 && minOfDay <= 1140;
    return false;
  }

  function isStationUsable(st) {
    if (!st) return false;
    if (st.status === "open") return true;
    if (st.status === "unopened") return state.devMode;
    if (st.status === "event") return isRaceDayActive() || state.devMode;
    return false;
  }

  function getNowDate() {
    if (state.mockTimeMode === "custom" && state.mockTimeAnchorMs !== null) {
      const elapsed = Date.now() - state.mockTimeSetAtMs;
      return new Date(state.mockTimeAnchorMs + elapsed);
    }
    const now = new Date();
    if (state.timeZoneMode === "hk") {
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      return new Date(utcMs + 8 * 3600000);
    }
    return now;
  }

  function hashString(str) {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let x = seed >>> 0 || 1;
    return function () {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
  }

  function triggerHaptic(ms) {
    try {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(ms || 10);
      }
    } catch (e) {}
  }

  let toastTimer = null;
  let toastHideTimer = null;
  function showToast(msg, opts) {
    if (!hasDom) return;
    const el = document.getElementById("glassToast");
    const txt = document.getElementById("glassToastText");
    const act = document.getElementById("glassToastAction");
    if (!el || !txt) return;
    txt.textContent = msg;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);

    const hasAction = !!(opts && opts.actionLabel && typeof opts.onAction === "function");
    if (act) {
      if (hasAction) {
        act.textContent = opts.actionLabel;
        act.classList.remove("hidden");
        el.classList.add("has-action");
        act.onclick = () => {
          clearTimeout(toastTimer);
          clearTimeout(toastHideTimer);
          el.classList.remove("is-visible", "has-action");
          act.classList.add("hidden");
          act.onclick = null;
          el.classList.add("hidden");
          opts.onAction();
        };
      } else {
        act.classList.add("hidden");
        act.onclick = null;
        el.classList.remove("has-action");
      }
    }

    el.classList.remove("hidden");
    requestAnimationFrame(() => el.classList.add("is-visible"));
    const duration = (opts && opts.duration) || (hasAction ? 4200 : 2400);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
      toastHideTimer = setTimeout(() => {
        el.classList.add("hidden");
        el.classList.remove("has-action");
        if (act) {
          act.classList.add("hidden");
          act.onclick = null;
        }
      }, 240);
    }, duration);
  }

  function isFavTrip(originId, destId) {
    return state.favTrips.some((t) => t.originId === originId && t.destId === destId);
  }

  function toggleFavTrip(originId, destId) {
    const idx = state.favTrips.findIndex((t) => t.originId === originId && t.destId === destId);
    if (idx >= 0) {
      state.favTrips.splice(idx, 1);
      persistState();
      return false;
    }
    state.favTrips.unshift({ originId, destId });
    persistState();
    return true;
  }

  function persistState() {
    setItem("sms_lang", state.lang);
    setItem("sms_theme", state.themeMode);
    setItem("sms_font", state.fontSizeMode);
    setItem("sms_tz", state.timeZoneMode);
    setItem("sms_mock_time_mode", state.mockTimeMode);
    setItem("sms_mock_time_val", state.mockTimeInputVal);
    setItem("sms_mock_time_set_at", String(state.mockTimeSetAtMs));
    setItem("sms_mock_loc", state.mockLocation);
    setItem("sms_dev_mode", state.devMode ? "1" : "0");
    setItem("sms_pax", state.passengerType);
    setItem("sms_favs", JSON.stringify(Array.from(state.favStations)));
    setItem("sms_fav_trips", JSON.stringify(state.favTrips));
  }

  root.SMS_CORE = {
    APP_VERSION: "v1.0.1",
    DATA_UPDATED: "2026-12-09",
    state,
    t,
    getStations,
    getLines,
    getTransfers,
    getStation,
    getLine,
    stationName,
    lineName,
    isRaceDayActive,
    isStationUsable,
    getNowDate,
    hashString,
    seededRandom,
    triggerHaptic,
    showToast,
    isFavTrip,
    toggleFavTrip,
    persistState
  };
})(typeof window !== "undefined" ? window : globalThis);

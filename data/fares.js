window.SMS_FARES = (function () {
  function roundTenth(n) {
    return Math.round(n * 10) / 10;
  }

  function hasCrossHarbour(leg) {
    const core = window.SMS_CORE;
    const line = core ? core.getLine(leg.lineId) : null;
    const ids = leg.stopIds || [];
    for (let i = 0; i < ids.length - 1; i++) {
      const a = ids[i];
      const b = ids[i + 1];
      if (line && Array.isArray(line.stops)) {
        const idxA = line.stops.findIndex((s) => s.stationId === a);
        const idxB = line.stops.findIndex((s) => s.stationId === b);
        if (idxA >= 0 && idxB >= 0 && Math.abs(idxA - idxB) === 1) {
          const earlier = line.stops[Math.min(idxA, idxB)];
          if (earlier && earlier.crossHarbour) return true;
        }
      }
      if ((a === "south_point" && b === "pak_shui_west") || (a === "pak_shui_west" && b === "south_point")) {
        return true;
      }
    }
    return false;
  }

  function calculateJourneyFare(legs, passengerType) {
    if (!legs || legs.length === 0) return 0;
    const core = window.SMS_CORE;
    let urbanStops = 0;
    let hasUrban = false;
    let crossHarbour = false;
    let expressFare = 0;

    for (const leg of legs) {
      const line = core ? core.getLine(leg.lineId) : null;
      const isExp = line ? !!line.isExpress : leg.lineId === "A";
      if (isExp) {
        let base = 18.0 + Math.max(0, leg.stops - 1) * 2.5;
        const fromSt = core ? core.getStation(leg.from) : null;
        const toSt = core ? core.getStation(leg.to) : null;
        if ((fromSt && fromSt.landmarkIcon === "airport") || (toSt && toSt.landmarkIcon === "airport") || leg.from === "airport" || leg.to === "airport") {
          base += 45.0;
        }
        const ids = leg.stopIds || [];
        const hasDistant = ids.some((id) => {
          const st = core ? core.getStation(id) : null;
          return st ? !!st.distantZone : (id === "shue_wan" || id === "sports_park");
        });
        if (hasDistant) {
          base += 12.0;
        }
        expressFare += base;
      } else {
        hasUrban = true;
        urbanStops += leg.stops;
        if (hasCrossHarbour(leg)) crossHarbour = true;
      }
    }

    let adultTotal = 0;
    if (hasUrban) {
      let urban = 4.8 + Math.max(0, urbanStops - 1) * 1.1;
      if (urban > 15.5) urban = 15.5 + (urban - 15.5) * 0.4;
      if (crossHarbour) urban += 3.5;
      adultTotal += urban;
    }
    if (expressFare > 0) {
      adultTotal += expressFare;
    }

    adultTotal = roundTenth(adultTotal);
    if (passengerType === "concession") {
      return roundTenth(adultTotal * 0.5);
    }
    return adultTotal;
  }

  return {
    calculateJourneyFare
  };
})();

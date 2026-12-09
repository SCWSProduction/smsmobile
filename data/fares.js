window.SMS_FARES = (function () {
  const STATION_ZONE = {
    airport: "A",
    deer_lake_east: "1",
    deer_lake: "1",
    exhibition_centre: "1",
    pak_tin: "1",
    fu_king: "2",
    chung_muk: "2",
    pak_shui: "2",
    pak_shui_west: "2",
    pak_shui_south: "2",
    lok_yiu: "3",
    mei_foo_wong: "3",
    racecourse: "3",
    city_two: "3",
    nam_ching: "3",
    nam_wai: "3",
    suica_bay: "3",
    or_man_tin: "3",
    wong_hom: "3",
    yat_lok_leng: "4",
    shan_yip: "4",
    shue_wan: "7",
    sports_park: "7",
    south_point: "8",
    sau_pei_wan: "8"
  };

  const ZONE_FARE_USD = {
    A: { A: 2.0, "1": 8.5, "2": 9.0, "3": 10.0, "4": 10.0, "7": 11.5, "8": 11.0 },
    "1": { A: 8.5, "1": 1.0, "2": 1.5, "3": 1.5, "4": 2.0, "7": 3.0, "8": 2.5 },
    "2": { A: 9.0, "1": 1.5, "2": 1.0, "3": 1.5, "4": 1.5, "7": 2.5, "8": 2.0 },
    "3": { A: 10.0, "1": 1.5, "2": 1.5, "3": 1.0, "4": 2.0, "7": 3.0, "8": 2.5 },
    "4": { A: 10.0, "1": 2.0, "2": 1.5, "3": 2.0, "4": 1.0, "7": 2.0, "8": 3.0 },
    "7": { A: 11.5, "1": 3.0, "2": 2.5, "3": 3.0, "4": 2.0, "7": 1.0, "8": 3.5 },
    "8": { A: 11.0, "1": 2.5, "2": 2.0, "3": 2.5, "4": 3.0, "7": 3.5, "8": 1.0 }
  };

  const QUAD_STATIONS = new Set(["deer_lake", "chung_muk", "pak_shui", "pak_shui_west", "shan_yip"]);
  const HKD_RATE = 7.8;

  function roundTenth(n) {
    return Math.round(n * 10) / 10;
  }

  function getZone(stationId) {
    return STATION_ZONE[stationId] || "2";
  }

  function calculateJourneyFare(legs, passengerType) {
    if (!legs || legs.length === 0) return 0;
    const originId = legs[0].from;
    const destId = legs[legs.length - 1].to;
    const z1 = getZone(originId);
    const z2 = getZone(destId);

    let usd = (ZONE_FARE_USD[z1] && ZONE_FARE_USD[z1][z2]) || 1.5;

    // Urban First-Class Express 3x surcharge applies ONLY to the Line A segment along the 4-track corridor (excluding Airport trips)
    if (z1 !== "A" && z2 !== "A") {
      for (const leg of legs) {
        if (leg.lineId !== "A") continue;
        const quadCount = (leg.stopIds || []).filter((id) => QUAD_STATIONS.has(id)).length;
        if (quadCount >= 2) {
          const lz1 = getZone(leg.from);
          const lz2 = getZone(leg.to);
          const legUsd = (ZONE_FARE_USD[lz1] && ZONE_FARE_USD[lz1][lz2]) || 1.5;
          usd += legUsd * 2;
        }
      }
    }

    // Racecourse special branch surcharge
    if (originId === "racecourse" || destId === "racecourse") {
      usd += 0.5;
    }

    const hkdAdult = roundTenth(usd * HKD_RATE);
    if (passengerType === "concession") {
      return roundTenth(hkdAdult * 0.5);
    }
    return hkdAdult;
  }

  return {
    calculateJourneyFare,
    getZone
  };
})();

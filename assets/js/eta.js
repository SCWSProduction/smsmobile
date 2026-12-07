(function (root) {
  function getCore() {
    return root.SMS_CORE;
  }

  function getMinutesOfDay(date) {
    return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  }

  function isPeakHour(minOfDay) {
    return (minOfDay >= 450 && minOfDay <= 570) || (minOfDay >= 1050 && minOfDay <= 1170);
  }

  function isLateHour(minOfDay) {
    return minOfDay >= 1350 || minOfDay < 360;
  }

  function parseHHMM(str, fallbackMin) {
    const m = String(str || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return fallbackMin;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function isLineInService(line, date) {
    const firstMin = parseHHMM(line && line.firstTrain, 345);
    const lastMin = parseHHMM(line && line.lastTrain, 45);
    const minOfDay = date.getHours() * 60 + date.getMinutes();
    if (lastMin < firstMin) {
      return minOfDay >= firstMin || minOfDay <= lastMin;
    }
    return minOfDay >= firstMin && minOfDay <= lastMin;
  }

  function getHeadway(line, date) {
    const minOfDay = getMinutesOfDay(date);
    let hw = line.headways.offpeak;
    if (isPeakHour(minOfDay)) hw = line.headways.peak;
    else if (isLateHour(minOfDay)) hw = line.headways.late;
    return hw;
  }

  function getLineStatus(date) {
    const core = getCore();
    const now = date || core.getNowDate();
    const slot = Math.floor(now.getTime() / (15 * 60000));
    const lines = core.getLines();

    return lines.map((line) => {
      const rng = core.seededRandom(core.hashString("status:" + line.id + ":" + slot));
      const roll = rng();
      let level = "ok";
      let msgKey = "statusNormal";

      if (!isLineInService(line, now)) {
        level = "warn";
        msgKey = "serviceEnded";
      } else if (line.id === "1" && core.isRaceDayActive(now)) {
        level = "event";
        msgKey = "statusRace";
      } else if (roll > 0.94) {
        level = "warn";
        msgKey = "statusDelay";
      }

      return {
        line,
        level,
        msgKey,
        headway: getHeadway(line, now)
      };
    });
  }

  function buildCarLoads(line, seedStr, date) {
    const core = getCore();
    const rng = core.seededRandom(core.hashString(seedStr));
    const minOfDay = getMinutesOfDay(date);
    const peak = isPeakHour(minOfDay);
    const loads = [];
    const totalCars = line.cars || 8;

    for (let i = 0; i < totalCars; i++) {
      const centerBias = 1 - Math.abs(i - (totalCars - 1) / 2) / (totalCars / 2);
      const r = rng() + (peak ? 0.32 : 0.05) + centerBias * 0.12;
      if (r > 0.92) loads.push(3);
      else if (r > 0.56) loads.push(2);
      else loads.push(1);
    }
    return loads;
  }

  function getActiveStopsForLine(line) {
    const core = getCore();
    return line.stops.filter((s) => {
      const st = core.getStation(s.stationId);
      return core.isStationUsable(st);
    });
  }

  function getStationArrivals(stationId, date) {
    const core = getCore();
    const now = date || core.getNowDate();
    const station = core.getStation(stationId);
    if (!station) return [];

    const minOfDay = getMinutesOfDay(now);
    const lines = core.getLines();
    const results = [];

    for (const line of lines) {
      const inMain = line.stops.some((s) => s.stationId === stationId);
      const inBranch = line.branch && line.branch.stops.some((s) => s.stationId === stationId);
      if (!inMain && !inBranch) continue;

      if (inBranch && !core.isRaceDayActive(now) && !core.state.devMode) {
        continue;
      }

      const activeStops = getActiveStopsForLine(line);
      const hw = getHeadway(line, now);
      const inService = isLineInService(line, now);
      const platforms = [];

      if (inBranch) {
        // Racecourse branch trains
        const firstStop = activeStops[0];
        const peak = isPeakHour(minOfDay);
        const branchHw = hw * (peak ? 3 : 2);
        platforms.push({
          platformNo: 1,
          destId: firstStop ? firstStop.stationId : "suica_bay",
          viaRacecourse: false,
          trains: inService
            ? generateTrainList(line, stationId, "branch-east", branchHw, now, firstStop ? firstStop.stationId : "suica_bay", false)
            : []
        });
      } else {
        const idx = activeStops.findIndex((s) => s.stationId === stationId);
        if (idx === -1) continue;

        // Forward direction (towards last stop)
        if (idx < activeStops.length - 1 || (line.branch && core.isRaceDayActive(now))) {
          const endStop = activeStops[activeStops.length - 1];
          const canBranch = line.id === "1" && core.isRaceDayActive(now) && idx <= activeStops.findIndex((s) => s.stationId === line.branch.from);
          platforms.push({
            platformNo: line.id === "A" ? 3 : 1,
            destId: endStop.stationId,
            trains: inService
              ? generateTrainList(line, stationId, "fwd", hw, now, endStop.stationId, canBranch)
              : []
          });
        }

        // Reverse direction (towards first stop)
        if (idx > 0) {
          const startStop = activeStops[0];
          platforms.push({
            platformNo: line.id === "A" ? 4 : 2,
            destId: startStop.stationId,
            trains: inService
              ? generateTrainList(line, stationId, "rev", hw, now, startStop.stationId, false)
              : []
          });
        }
      }

      results.push({
        line,
        platforms,
        outOfService: !inService
      });
    }

    return results;
  }

  function generateTrainList(line, stationId, dirKey, hw, now, defaultDestId, canBranch) {
    const core = getCore();
    const totalSec = Math.floor(now.getTime() / 1000);
    const hwSec = hw * 60;
    const offset = core.hashString(line.id + ":" + stationId + ":" + dirKey) % hwSec;
    const baseEpoch = totalSec - ((totalSec - offset) % hwSec);

    const peak = isPeakHour(getMinutesOfDay(now));
    const trains = [];
    for (let i = 1; i <= 3; i++) {
      const arrivalSec = baseEpoch + i * hwSec;
      const diffMin = Math.max(0, Math.round((arrivalSec - totalSec) / 60));
      const seqIdx = Math.floor(arrivalSec / hwSec);
      const isRaceTrain = canBranch && (peak ? seqIdx % 3 === 2 : seqIdx % 2 === 1);
      const destId = isRaceTrain ? "racecourse" : defaultDestId;
      const cars = buildCarLoads(line, line.id + ":" + dirKey + ":" + seqIdx, now);

      trains.push({
        etaMin: diffMin,
        destId,
        viaRacecourse: isRaceTrain,
        cars
      });
    }
    return trains;
  }

  root.SMS_ETA = {
    getLineStatus,
    getStationArrivals,
    getHeadway,
    isLineInService
  };
})(typeof window !== "undefined" ? window : globalThis);

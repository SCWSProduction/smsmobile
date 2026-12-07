(function (root) {
  function getCore() {
    return root.SMS_CORE;
  }

  function buildGraph() {
    const core = getCore();
    const lines = core.getLines();
    const transfers = core.getTransfers();
    const adj = new Map();

    function addEdge(fromKey, toKey, edge) {
      if (!adj.has(fromKey)) adj.set(fromKey, []);
      adj.get(fromKey).push({ to: toKey, ...edge });
    }

    for (const line of lines) {
      // Build active main stops preserving cumulative dt across skipped/unopened stations
      const mainNodes = [];
      let pendingDt = 0;
      for (let i = 0; i < line.stops.length; i++) {
        const stop = line.stops[i];
        const st = core.getStation(stop.stationId);
        if (core.isStationUsable(st)) {
          if (mainNodes.length > 0) {
            mainNodes[mainNodes.length - 1].dtToNextUsable = pendingDt;
          }
          mainNodes.push({ stationId: stop.stationId, dtToNextUsable: 0 });
          pendingDt = stop.dtToNext || 2;
        } else {
          pendingDt += stop.dtToNext || 2;
        }
      }

      for (let i = 0; i < mainNodes.length - 1; i++) {
        const a = mainNodes[i].stationId;
        const b = mainNodes[i + 1].stationId;
        const dt = mainNodes[i].dtToNextUsable || 2;
        addEdge(a + "|" + line.id, b + "|" + line.id, { type: "ride", lineId: line.id, dt });
        addEdge(b + "|" + line.id, a + "|" + line.id, { type: "ride", lineId: line.id, dt });
      }

      // Branch handling (Line 1 -> Racecourse*)
      if (line.branch && line.branch.stops) {
        const branchFrom = line.branch.from;
        if (core.isStationUsable(core.getStation(branchFrom))) {
          for (const bs of line.branch.stops) {
            const bst = core.getStation(bs.stationId);
            if (core.isStationUsable(bst)) {
              const dt = bs.dtFromBranch || 3;
              addEdge(branchFrom + "|" + line.id, bs.stationId + "|" + line.id, { type: "ride", lineId: line.id, dt });
              addEdge(bs.stationId + "|" + line.id, branchFrom + "|" + line.id, { type: "ride", lineId: line.id, dt });
            }
          }
        }
      }
    }

    // Transfer edges
    for (const tr of transfers) {
      const st = core.getStation(tr.stationId);
      if (!core.isStationUsable(st)) continue;
      const k1 = tr.stationId + "|" + tr.from;
      const k2 = tr.stationId + "|" + tr.to;
      if (adj.has(k1) && adj.has(k2)) {
        const edgeData = {
          type: "transfer",
          walkMin: tr.walkMin,
          crossPlatform: !!tr.crossPlatform
        };
        addEdge(k1, k2, edgeData);
        addEdge(k2, k1, edgeData);
      }
    }

    return adj;
  }

  function runDijkstra(adj, originId, destId, mode) {
    const core = getCore();
    const lines = core.getLines();
    const dist = new Map();
    const prev = new Map();
    const visited = new Set();
    const queue = [];

    for (const line of lines) {
      const startKey = originId + "|" + line.id;
      if (adj.has(startKey)) {
        const initWait = line.isExpress ? 3 : 2;
        dist.set(startKey, initWait);
        queue.push({ key: startKey, cost: initWait });
      }
    }

    while (queue.length > 0) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      if (visited.has(cur.key)) continue;
      visited.add(cur.key);

      const [curStation] = cur.key.split("|");
      if (curStation === destId) {
        return reconstructPath(prev, cur.key);
      }

      const neighbors = adj.get(cur.key) || [];
      for (const edge of neighbors) {
        if (visited.has(edge.to)) continue;
        let stepCost = 0;

        if (edge.type === "ride") {
          if (mode === "fastest") {
            stepCost = edge.dt;
          } else if (mode === "fewest") {
            stepCost = edge.dt * 0.5;
          } else if (mode === "cheapest") {
            const lineObj = core.getLine(edge.lineId);
            stepCost = lineObj && lineObj.isExpress ? edge.dt + 60 : edge.dt;
          }
        } else {
          // transfer
          const waitPenalty = 2;
          if (mode === "fastest") {
            stepCost = edge.walkMin + waitPenalty;
          } else if (mode === "fewest") {
            stepCost = 120 + edge.walkMin;
          } else if (mode === "cheapest") {
            const toLine = edge.to.split("|")[1];
            stepCost = edge.walkMin + waitPenalty + (toLine === "A" ? 60 : 0);
          }
        }

        const nextCost = cur.cost + stepCost;
        if (nextCost < (dist.get(edge.to) ?? Infinity)) {
          dist.set(edge.to, nextCost);
          prev.set(edge.to, { from: cur.key, edge });
          queue.push({ key: edge.to, cost: nextCost });
        }
      }
    }

    return null;
  }

  function reconstructPath(prev, endKey) {
    const steps = [];
    let cur = endKey;
    while (prev.has(cur)) {
      const p = prev.get(cur);
      steps.unshift({ from: p.from, to: cur, edge: p.edge });
      cur = p.from;
    }
    return steps;
  }

  function buildItinerary(steps, passengerType) {
    const core = getCore();
    const fares = root.SMS_FARES;
    if (!steps || steps.length === 0) return null;

    const legs = [];
    let currentLeg = null;
    let totalTransferMin = 0;

    for (const s of steps) {
      const [fromStation] = s.from.split("|");
      const [toStation, toLine] = s.to.split("|");

      if (s.edge.type === "ride") {
        if (!currentLeg || currentLeg.lineId !== toLine) {
          const lineObj = core.getLine(toLine);
          currentLeg = {
            lineId: toLine,
            cars: lineObj ? lineObj.cars : 8,
            from: fromStation,
            to: toStation,
            stops: 1,
            rideMin: s.edge.dt,
            stopIds: [fromStation, toStation],
            transferFromPrev: null
          };
          legs.push(currentLeg);
        } else {
          currentLeg.to = toStation;
          currentLeg.stops += 1;
          currentLeg.rideMin += s.edge.dt;
          currentLeg.stopIds.push(toStation);
        }
      } else if (s.edge.type === "transfer") {
        totalTransferMin += s.edge.walkMin + 2;
        // Attach transfer note to next leg
        const nextIdx = legs.length;
        legs._pendingTransfer = {
          at: fromStation,
          walkMin: s.edge.walkMin,
          crossPlatform: s.edge.crossPlatform,
          targetIdx: nextIdx
        };
      }
    }

    // Map transfer annotations cleanly
    for (let i = 1; i < legs.length; i++) {
      const prevLeg = legs[i - 1];
      const curLeg = legs[i];
      const tr = core.getTransfers().find(
        (x) =>
          x.stationId === curLeg.from &&
          ((x.from === prevLeg.lineId && x.to === curLeg.lineId) ||
            (x.to === prevLeg.lineId && x.from === curLeg.lineId))
      );
      curLeg.transferFromPrev = tr
        ? { walkMin: tr.walkMin, crossPlatform: !!tr.crossPlatform }
        : { walkMin: 2, crossPlatform: false };
    }

    const totalRideMin = legs.reduce((acc, l) => acc + l.rideMin, 0);
    const totalStops = legs.reduce((acc, l) => acc + l.stops, 0);
    const totalMin = totalRideMin + totalTransferMin + 2;
    const fareAdult = fares.calculateJourneyFare(legs, "adult");
    const fareConcession = fares.calculateJourneyFare(legs, "concession");

    return {
      signature: legs.map((l) => l.lineId + ":" + l.from + "-" + l.to).join(">"),
      legs,
      transfers: Math.max(0, legs.length - 1),
      totalStops,
      totalMin,
      fareAdult,
      fareConcession,
      fare: passengerType === "concession" ? fareConcession : fareAdult
    };
  }

  function findRoutes(originId, destId, passengerType) {
    const core = getCore();
    if (!originId || !destId || originId === destId) return [];
    const orig = core.getStation(originId);
    const dest = core.getStation(destId);
    if (!core.isStationUsable(orig) || !core.isStationUsable(dest)) return [];

    const adj = buildGraph();
    const strategies = ["fastest", "fewest", "cheapest"];
    const bySig = new Map();

    for (const mode of strategies) {
      const steps = runDijkstra(adj, originId, destId, mode);
      if (!steps) continue;
      const itin = buildItinerary(steps, passengerType);
      if (itin && !bySig.has(itin.signature)) {
        bySig.set(itin.signature, itin);
      }
    }

    return Array.from(bySig.values());
  }

  root.SMS_ROUTER = {
    findRoutes
  };
})(typeof window !== "undefined" ? window : globalThis);

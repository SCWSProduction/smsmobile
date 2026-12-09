(function (root) {
  function svgEl(tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function buildRoundedPath(pts, radius, closed) {
    if (!pts || pts.length === 0) return "";
    if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
    const n = pts.length;
    if (closed) {
      let d = "";
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const v1x = p1[0] - p0[0];
        const v1y = p1[1] - p0[1];
        const v2x = p2[0] - p1[0];
        const v2y = p2[1] - p1[1];
        const len1 = Math.hypot(v1x, v1y);
        const len2 = Math.hypot(v2x, v2y);
        if (!len1 || !len2) continue;
        const r = Math.min(radius, len1 * 0.45, len2 * 0.45);
        const ax = p1[0] - (v1x / len1) * r;
        const ay = p1[1] - (v1y / len1) * r;
        const bx = p1[0] + (v2x / len2) * r;
        const by = p1[1] + (v2y / len2) * r;
        d += i === 0 ? `M ${ax.toFixed(1)} ${ay.toFixed(1)}` : ` L ${ax.toFixed(1)} ${ay.toFixed(1)}`;
        d += ` Q ${p1[0]} ${p1[1]} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      }
      return d + " Z";
    }

    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < n - 1; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const v1x = p1[0] - p0[0];
      const v1y = p1[1] - p0[1];
      const v2x = p2[0] - p1[0];
      const v2y = p2[1] - p1[1];
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      if (!len1 || !len2) continue;
      const r = Math.min(radius, len1 * 0.45, len2 * 0.45);
      const ax = p1[0] - (v1x / len1) * r;
      const ay = p1[1] - (v1y / len1) * r;
      const bx = p1[0] + (v2x / len2) * r;
      const by = p1[1] + (v2y / len2) * r;
      d += ` L ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${p1[0]} ${p1[1]} ${bx.toFixed(1)} ${by.toFixed(1)}`;
    }
    const last = pts[n - 1];
    d += ` L ${last[0]} ${last[1]}`;
    return d;
  }

  function getServingLines(stationId, lines) {
    return (lines || []).filter(
      (l) =>
        (l.stops && l.stops.some((x) => x.stationId === stationId)) ||
        (l.branch && l.branch.stops && l.branch.stops.some((x) => x.stationId === stationId))
    );
  }

  function nearestSegmentDirection(pts, px, py) {
    if (!pts || pts.length < 2) return { dx: 0, dy: 1 };
    let bestDist = Infinity;
    let bestDir = { dx: 0, dy: 1 };
    for (let i = 0; i < pts.length - 1; i++) {
      const x1 = pts[i][0];
      const y1 = pts[i][1];
      const x2 = pts[i + 1][0];
      const y2 = pts[i + 1][1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2)) : 0;
      const d = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
      if (d < bestDist) {
        bestDist = d;
        bestDir = { dx, dy };
      }
    }
    return bestDir;
  }

  function resolveStationShape(st, lines) {
    if (st.shape && st.shape !== "auto") return st.shape;
    const serving = getServingLines(st.id, lines);
    if (serving.length <= 1) return "circle";

    for (let i = 0; i < serving.length; i++) {
      for (let j = i + 1; j < serving.length; j++) {
        const a = serving[i];
        const b = serving[j];
        if (a.quadTrackWith === b.id || b.quadTrackWith === a.id) {
          const dir = nearestSegmentDirection(a.path || b.path, st.x, st.y);
          return Math.abs(dir.dx) >= Math.abs(dir.dy) ? "capsule-v" : "capsule-h";
        }
      }
    }
    return "square";
  }

  function renderGeography(vp, geo, opts) {
    const o = opts || {};
    const g = svgEl("g", { id: "mapGeography" });

    g.appendChild(
      svgEl("rect", {
        x: o.seaX !== undefined ? o.seaX : -400,
        y: o.seaY !== undefined ? o.seaY : -400,
        width: o.seaW !== undefined ? o.seaW : 1600,
        height: o.seaH !== undefined ? o.seaH : 1800,
        fill: "var(--map-sea)"
      })
    );

    if (o.showPolygons !== false) {
      const polys = (geo && geo.polygons) || [];
      for (const poly of polys) {
        const pathEl = svgEl("path", {
          d: buildRoundedPath(poly.points, poly.radius || 20, true),
          class: "map-landmass",
          fill: "var(--map-land)",
          stroke: "var(--map-coast)",
          "stroke-width": 2.2
        });
        if (typeof o.onPolygonEl === "function") o.onPolygonEl(pathEl, poly);
        g.appendChild(pathEl);
      }
    }

    if (o.showWatermarks !== false) {
      const watermarks = (geo && geo.watermarks) || [];
      for (const wm of watermarks) {
        const wg = svgEl("g", wm.rotate ? { transform: `rotate(${wm.rotate} ${wm.x} ${wm.y})` } : {});
        const tZh = svgEl("text", { x: wm.x, y: wm.y, class: "map-region-label" });
        if (wm.size) tZh.setAttribute("font-size", wm.size);
        tZh.textContent = wm.zh;
        wg.appendChild(tZh);

        const tEn = svgEl("text", { x: wm.x, y: wm.y + 15, class: "map-region-sub" });
        if (wm.subSize) tEn.setAttribute("font-size", wm.subSize);
        tEn.textContent = wm.en;
        wg.appendChild(tEn);

        if (typeof o.onWatermarkEl === "function") o.onWatermarkEl(wg, wm);
        g.appendChild(wg);
      }
    }

    vp.appendChild(g);
    return g;
  }

  function projectPointOnPolyline(pts, px, py) {
    if (!pts || pts.length < 2) return null;
    let best = null;
    let accum = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const x1 = pts[i][0];
      const y1 = pts[i][1];
      const x2 = pts[i + 1][0];
      const y2 = pts[i + 1][1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      const len = Math.sqrt(len2);
      const t = len2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2)) : 0;
      const projX = x1 + t * dx;
      const projY = y1 + t * dy;
      const d = Math.hypot(px - projX, py - projY);
      if (!best || d < best.dist) {
        best = { segIdx: i, t, x: projX, y: projY, dist: d, distAlong: accum + t * len };
      }
      accum += len;
    }
    return best;
  }

  function extractSubPolyline(pts, pStart, pEnd) {
    if (!pts || pts.length < 2) return [];
    const projA = projectPointOnPolyline(pts, pStart[0], pStart[1]);
    const projB = projectPointOnPolyline(pts, pEnd[0], pEnd[1]);
    if (!projA || !projB) return [];
    const a = projA.distAlong <= projB.distAlong ? projA : projB;
    const b = projA.distAlong <= projB.distAlong ? projB : projA;
    const out = [[a.x, a.y]];
    for (let i = a.segIdx + 1; i <= b.segIdx; i++) {
      out.push(pts[i]);
    }
    out.push([b.x, b.y]);
    return out;
  }

  function renderLines(vp, lines, stations, opts) {
    const o = opts || {};
    const hiLegs = Array.isArray(o.hiLegs) && o.hiLegs.length > 0 ? o.hiLegs : null;
    const hiLines = o.hiLines || null;
    const hasHighlight = !!(hiLegs || (hiLines && hiLines.size > 0));
    const stationMap = new Map((stations || []).map((s) => [s.id, s]));
    const lg = svgEl("g", { id: "mapLines" });
    const zRank = { "4": 1, "3": 2, "1": 3, "2": 4, "A": 5 };
    const ordered = (lines || []).slice().sort((a, b) => (zRank[a.id] || 99) - (zRank[b.id] || 99));

    for (const line of ordered) {
      const pts = line.path || [];
      const d = buildRoundedPath(pts, 18, false);
      const dimmed = hasHighlight && (hiLegs || !hiLines.has(line.id));

      const pathEl = svgEl("path", {
        d,
        fill: "none",
        stroke: line.color,
        "stroke-width": !hiLegs && hiLines && hiLines.has(line.id) ? 9.5 : 7.5,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: o.lineOpacity !== undefined ? o.lineOpacity : dimmed ? 0.2 : 0.96
      });
      if (typeof o.onLineEl === "function") o.onLineEl(pathEl, line);
      lg.appendChild(pathEl);

      // Branch (e.g. Line 1 -> Racecourse*)
      if (line.branch && line.branch.stops) {
        const fromSt = stationMap.get(line.branch.from);
        if (fromSt) {
          for (const bs of line.branch.stops) {
            const toSt = stationMap.get(bs.stationId);
            if (!toSt) continue;
            const active = !!(o.raceDayActive || o.devMode);
            lg.appendChild(
              svgEl("path", {
                d: buildRoundedPath(
                  [
                    [fromSt.x, fromSt.y],
                    [toSt.x, toSt.y]
                  ],
                  12,
                  false
                ),
                fill: "none",
                stroke: line.color,
                "stroke-width": 6,
                "stroke-linecap": "round",
                "stroke-dasharray": active ? "none" : "6 6",
                opacity: dimmed ? 0.2 : active ? 0.96 : 0.48
              })
            );
          }
        }
      }

      // Future extensions
      if (line.futureExtensions) {
        line.futureExtensions.forEach((ext, extIdx) => {
          const extEl = svgEl("path", {
            d: buildRoundedPath(ext.points, 14, false),
            fill: "none",
            stroke: line.color,
            "stroke-width": 5,
            "stroke-linecap": "round",
            "stroke-dasharray": "6 6",
            opacity: o.extOpacity !== undefined ? o.extOpacity : 0.36
          });
          if (typeof o.onExtEl === "function") o.onExtEl(extEl, line, ext, extIdx);
          lg.appendChild(extEl);
        });
      }
    }

    if (hiLegs) {
      const hiG = svgEl("g", { id: "mapRouteHighlight" });
      for (const leg of hiLegs) {
        const line = (lines || []).find((l) => l.id === leg.lineId);
        if (!line || !leg.stopIds || leg.stopIds.length < 2) continue;
        const includesRacecourse = leg.stopIds.includes("racecourse") && line.branch;
        if (includesRacecourse) {
          const fromBranchSt = stationMap.get(line.branch.from);
          const raceSt = stationMap.get("racecourse");
          if (fromBranchSt && raceSt) {
            hiG.appendChild(
              svgEl("path", {
                d: buildRoundedPath(
                  [
                    [fromBranchSt.x, fromBranchSt.y],
                    [raceSt.x, raceSt.y]
                  ],
                  12,
                  false
                ),
                fill: "none",
                stroke: line.color,
                "stroke-width": 9.5,
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                opacity: 1
              })
            );
          }
          const mainStops = leg.stopIds.filter((sid) => sid !== "racecourse");
          if (mainStops.length >= 2) {
            const mStart = stationMap.get(mainStops[0]);
            const mEnd = stationMap.get(mainStops[mainStops.length - 1]);
            if (mStart && mEnd) {
              const subPts = extractSubPolyline(line.path, [mStart.x, mStart.y], [mEnd.x, mEnd.y]);
              if (subPts.length >= 2) {
                hiG.appendChild(
                  svgEl("path", {
                    d: buildRoundedPath(subPts, 18, false),
                    fill: "none",
                    stroke: line.color,
                    "stroke-width": 9.5,
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    opacity: 1
                  })
                );
              }
            }
          }
        } else {
          const firstSt = stationMap.get(leg.stopIds[0]);
          const lastSt = stationMap.get(leg.stopIds[leg.stopIds.length - 1]);
          if (!firstSt || !lastSt) continue;
          const subPts = extractSubPolyline(line.path, [firstSt.x, firstSt.y], [lastSt.x, lastSt.y]);
          if (subPts.length >= 2) {
            hiG.appendChild(
              svgEl("path", {
                d: buildRoundedPath(subPts, 18, false),
                fill: "none",
                stroke: line.color,
                "stroke-width": 9.5,
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                opacity: 1
              })
            );
          }
        }
      }
      lg.appendChild(hiG);
    }

    vp.appendChild(lg);
    return lg;
  }

  function renderLandmarkIcon(g, st, baseX, baseY) {
    const type = st.landmarkIcon;
    if (!type) return;

    let ox = baseX + 20;
    let oy = baseY - 14;
    let scaleIcon = 0.85;
    if (type === "airport") {
      ox = baseX + 20;
      oy = baseY - 14;
      scaleIcon = 0.82;
    } else if (type === "ferry") {
      ox = baseX + 36;
      oy = baseY - 15;
      scaleIcon = 0.9;
    } else if (type === "racecourse") {
      ox = baseX - 50;
      oy = baseY - 14;
      scaleIcon = 0.82;
    } else if (type === "stadium") {
      ox = baseX + 26;
      oy = baseY - 15;
      scaleIcon = 0.9;
    }

    const iconG = svgEl("g", {
      transform: `translate(${ox}, ${oy}) scale(${scaleIcon})`,
      "pointer-events": "none"
    });

    if (type === "airport") {
      iconG.appendChild(
        svgEl("path", {
          d: "M12 2c.9 0 1.6.7 1.6 1.6v4.6l7.4 4.4v2.3l-7.4-2.3v4.7l2.2 1.6v1.8L12 19.6l-3.8 1.1v-1.8l2.2-1.6v-4.7L3 14.9v-2.3l7.4-4.4V3.6C10.4 2.7 11.1 2 12 2z",
          fill: "var(--text)"
        })
      );
    } else if (type === "ferry") {
      iconG.appendChild(
        svgEl("path", {
          d: "M7 3h3l1 3h5l1.6 3.5H4.8L5.5 6H7V3zm-4 7.5h18.5l-2.4 6.5H4.4L3 10.5z",
          fill: "var(--text)"
        })
      );
      for (const px of [6.5, 10, 13.5, 16.8]) {
        iconG.appendChild(svgEl("rect", { x: px, y: 12.2, width: 1.8, height: 1.8, rx: 0.4, fill: "var(--map-land)" }));
      }
    } else if (type === "stadium") {
      iconG.appendChild(
        svgEl("path", {
          d: "M6 3v4M12 2.5V7M18 3v4M6 3l3.2 1.2L6 5.4M12 2.5l3.2 1.2L12 4.9M18 3l3.2 1.2L18 5.4",
          fill: "var(--text)",
          stroke: "var(--text)",
          "stroke-width": 1.3,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );
      iconG.appendChild(
        svgEl("path", {
          d: "M3 10c0-2.1 4-3.5 9-3.5s9 1.4 9 3.5v6.5c0 2.1-4 3.5-9 3.5s-9-1.4-9-3.5V10z",
          fill: "var(--text)"
        })
      );
      iconG.appendChild(
        svgEl("ellipse", {
          cx: 12,
          cy: 9.8,
          rx: 7.4,
          ry: 2.1,
          fill: "var(--map-land)"
        })
      );
      for (const ax of [7.5, 12, 16.5]) {
        iconG.appendChild(svgEl("rect", { x: ax - 1.1, y: 15.2, width: 2.2, height: 3.6, rx: 1.1, fill: "var(--map-land)" }));
      }
    } else if (type === "racecourse") {
      iconG.appendChild(
        svgEl("path", {
          d: "M6.5 4.2a1.4 1.4 0 0 1 2-.2l.7.7a6.5 6.5 0 0 0-1.2 4.3c0 3.4 1.8 6 4 6s4-2.6 4-6a6.5 6.5 0 0 0-1.2-4.3l.7-.7a1.4 1.4 0 0 1 2 .2c1 1.3 1.5 3.1 1.5 5 0 5-3.1 9-7 9s-7-4-7-9c0-1.9.5-3.7 1.5-5z",
          fill: "var(--text)"
        })
      );
    }

    g.appendChild(iconG);
  }

  function renderStations(vp, stations, lines, opts) {
    const o = opts || {};
    const hiStations = o.hiStations || null;
    const hasHighlight = hiStations && hiStations.size > 0;
    const sg = svgEl("g", { id: "mapStations" });

    for (const st of stations || []) {
      const isUnopened = st.status === "unopened";
      const isEventOff = st.status === "event" && !o.raceDayActive && !o.devMode;
      const isCurrent = o.curLocId && st.id === o.curLocId;
      const isOrigin = o.originStationId && st.id === o.originStationId;
      const dimmed = hasHighlight && !hiStations.has(st.id);

      const g = svgEl("g", {
        class: "station-node",
        "data-station-id": st.id,
        opacity: dimmed ? 0.28 : isEventOff ? 0.68 : 1,
        style: isUnopened && !o.devMode && !o.allowUnopenedClick ? "pointer-events: none; cursor: default;" : ""
      });

      if (!hasHighlight && isCurrent) {
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 44,
            fill: "rgba(74, 118, 184, 0.16)",
            stroke: "rgba(74, 118, 184, 0.72)",
            "stroke-width": 1.5,
            "pointer-events": "none",
            class: "station-halo-ring"
          })
        );
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 17,
            fill: "rgba(74, 118, 184, 0.22)",
            "pointer-events": "none",
            class: "station-halo-ring"
          })
        );
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 14,
            fill: "none",
            stroke: "#4a76b8",
            "stroke-width": 2.6,
            class: "current-station-pulse"
          })
        );
      }
      if (!hasHighlight && isOrigin) {
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 26,
            fill: "rgba(190, 45, 55, 0.2)",
            "pointer-events": "none",
            class: "station-halo-ring"
          })
        );
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 16,
            fill: "rgba(190, 45, 55, 0.4)",
            "pointer-events": "none",
            class: "station-halo-ring"
          })
        );
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 15,
            fill: "none",
            stroke: "#be2d37",
            "stroke-width": 2.6,
            class: "origin-station-pulse"
          })
        );
      }

      const serving = getServingLines(st.id, lines);
      const shape = resolveStationShape(st, lines);
      const strokeColor = o.selectedStationId === st.id ? "#2563eb" : "#141921";
      const fillColor = o.multiSelectedIds && o.multiSelectedIds.has(st.id) ? "#dbeafe" : "#ffffff";

      if (shape === "capsule-v") {
        g.appendChild(
          svgEl("rect", {
            x: st.x - 8,
            y: st.y - 13,
            width: 16,
            height: 26,
            rx: 8,
            fill: fillColor,
            stroke: strokeColor,
            "stroke-width": 3
          })
        );
      } else if (shape === "capsule-h") {
        g.appendChild(
          svgEl("rect", {
            x: st.x - 13,
            y: st.y - 8,
            width: 26,
            height: 16,
            rx: 8,
            fill: fillColor,
            stroke: strokeColor,
            "stroke-width": 3
          })
        );
      } else if (shape === "square") {
        g.appendChild(
          svgEl("rect", {
            x: st.x - 9,
            y: st.y - 9,
            width: 18,
            height: 18,
            rx: 8,
            fill: fillColor,
            stroke: strokeColor,
            "stroke-width": 3
          })
        );
      } else {
        g.appendChild(
          svgEl("circle", {
            cx: st.x,
            cy: st.y,
            r: 6.5,
            fill: fillColor,
            stroke: o.selectedStationId === st.id ? "#2563eb" : serving[0] ? serving[0].color : "#64748b",
            "stroke-width": 3.2,
            "stroke-dasharray": isUnopened ? "3 2" : "none",
            opacity: isUnopened ? 0.9 : 1
          })
        );
      }

      const baseX = st.x + (st.lx || 0);
      const baseY = st.y + (st.ly || 20) + ((st.ly || 20) < 0 ? -7 : 0);
      const isInterchange = serving.length > 1;

      const labelG = svgEl("g", { class: "station-label-group" });
      const labelZh = svgEl("text", {
        x: baseX,
        y: baseY,
        "text-anchor": st.anchor || "middle",
        "font-size": isInterchange ? 16 : 14.5,
        "font-weight": 800,
        class: "station-label" + (isUnopened ? " station-label-unopened" : "")
      });
      labelZh.textContent = st.zh;
      labelG.appendChild(labelZh);

      const labelEn = svgEl("text", {
        x: baseX,
        y: baseY + 12.5,
        "text-anchor": st.anchor || "middle",
        "font-size": 9.5,
        "font-weight": 600,
        class: "station-label-sub" + (isUnopened ? " station-label-unopened" : "")
      });
      labelEn.textContent = st.en;
      labelG.appendChild(labelEn);

      if (typeof o.onLabelEl === "function") o.onLabelEl(labelG, st);
      g.appendChild(labelG);

      renderLandmarkIcon(g, st, baseX, baseY);

      if (typeof o.onStationEl === "function") o.onStationEl(g, st);
      sg.appendChild(g);
    }

    vp.appendChild(sg);
    return sg;
  }

  root.SMS_MAP_RENDERER = {
    svgEl,
    buildRoundedPath,
    getServingLines,
    resolveStationShape,
    renderGeography,
    renderLines,
    renderLandmarkIcon,
    renderStations
  };
})(typeof window !== "undefined" ? window : globalThis);

import type { MazeDifficulty } from '../types/print';

export interface Point2D {
  x: number;
  y: number;
}

export interface AnchorStrand {
  spokeIndex: number;
  angleRad: number;
  start: Point2D;
  end: Point2D;
}

export interface SpiderAnchorPlacement {
  x: number;
  y: number;
  angleDeg: number;
  bubbleX: number;
  bubbleY: number;
}

export interface ExitPlacement {
  doorMid: Point2D;
  outwardNormal: Point2D;
  arrowEnd: Point2D;
  labelX: number;
  labelY: number;
}

export interface SpiderWebMazeGeometry {
  seed: number;
  difficulty: MazeDifficulty;
  rings: number;
  spokes: number;
  cx: number;
  cy: number;
  hubRadius: number;
  outerRadius: number;
  strokeWidth: number;
  solutionStrokeWidth: number;
  /** Solid outer silk strands extending from web rim to safe page bounds */
  anchorStrands: AnchorStrand[];
  /** All maze wall SVG path d-strings (hub wall, concentric rings, radial dividers) */
  wallPaths: string[];
  /** Outer perimeter wall SVG paths (rendered slightly crisper for unmistakable web silhouette) */
  outerRimPaths: string[];
  /** Smooth center-to-exit solution path for the Answer Key sheet */
  solutionPathD: string;
  /** Number of cells traversed along the solution path */
  solutionSteps: number;
  /** Exact placement of the sleeping spider along the upper-left anchor strand */
  spiderAnchor: SpiderAnchorPlacement;
  /** Exact placement of the bottom exit gap and escape arrow/label */
  exit: ExitPlacement;
}

interface DifficultyPreset {
  rings: number;
  spokes: number;
  hubRadius: number;
  strokeWidth: number;
  solutionStrokeWidth: number;
  baseAnglesDeg: number[];
  exitSector: number;
}

export const DIFFICULTY_PRESETS: Record<MazeDifficulty, DifficultyPreset> = {
  easy: {
    rings: 6,
    spokes: 7,
    hubRadius: 25,
    strokeWidth: 1.45,
    solutionStrokeWidth: 3.0,
    baseAnglesDeg: [-136, -76, -32, 12, 62, 112, 166],
    exitSector: 4,
  },
  medium: {
    rings: 9,
    spokes: 8,
    hubRadius: 21,
    strokeWidth: 1.2,
    solutionStrokeWidth: 2.5,
    baseAnglesDeg: [-136, -76, -32, 10, 56, 104, 148, 184],
    exitSector: 4,
  },
  hard: {
    rings: 12,
    spokes: 10,
    hubRadius: 18,
    strokeWidth: 1.0,
    solutionStrokeWidth: 2.1,
    baseAnglesDeg: [-136, -76, -32, 2, 34, 66, 102, 134, 164, 194],
    exitSector: 5,
  },
};

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmt(n: number): string {
  return n.toFixed(2);
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

function evalQuadBezier(p0: Point2D, c: Point2D, p1: Point2D, t: number): Point2D {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * c.x + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * c.y + t * t * p1.y,
  };
}

/** Split quadratic Bezier P0-C-P1 into sub-curve on [t0, t1] via de Casteljau */
function sliceQuadBezier(
  p0: Point2D,
  c: Point2D,
  p1: Point2D,
  t0: number,
  t1: number
): { start: Point2D; ctrl: Point2D; end: Point2D } {
  const start = evalQuadBezier(p0, c, p1, t0);
  const end = evalQuadBezier(p0, c, p1, t1);
  // Control point for sub-segment [t0, t1] is the intersection of tangents,
  // given directly by blossom B(t0, t1)
  const q0 = lerpPoint(p0, c, t0);
  const q1 = lerpPoint(c, p1, t0);
  const ctrl = lerpPoint(q0, q1, t1);
  return { start, ctrl, end };
}

function rayIntersectRect(
  origin: Point2D,
  angleRad: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): Point2D {
  const dx = Math.cos(angleRad);
  const dy = Math.sin(angleRad);
  let tMin = Infinity;

  if (dx > 1e-6) {
    tMin = Math.min(tMin, (maxX - origin.x) / dx);
  } else if (dx < -1e-6) {
    tMin = Math.min(tMin, (minX - origin.x) / dx);
  }

  if (dy > 1e-6) {
    tMin = Math.min(tMin, (maxY - origin.y) / dy);
  } else if (dy < -1e-6) {
    tMin = Math.min(tMin, (minY - origin.y) / dy);
  }

  if (!Number.isFinite(tMin) || tMin < 0) {
    return { x: origin.x, y: origin.y };
  }

  return {
    x: origin.x + dx * tMin,
    y: origin.y + dy * tMin,
  };
}

export function createRandomSeed(): number {
  return Math.floor(100000 + Math.random() * 899999);
}

export function generateSpiderWebMaze(
  difficulty: MazeDifficulty,
  seed: number,
  widthPt: number,
  heightPt: number,
  marginPt: number
): SpiderWebMazeGeometry {
  const preset = DIFFICULTY_PRESETS[difficulty];
  const { rings, spokes, hubRadius, strokeWidth, solutionStrokeWidth, exitSector } = preset;

  const safeSeed = Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : 482917;
  const rng = mulberry32(safeSeed ^ (rings * 7919 + spokes * 104729));

  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;

  // Position web slightly below vertical center to create lush upper wedges for title & story note
  const cx = widthPt * 0.5;
  const cy = innerY + innerH * 0.545;
  const outerRadius = Math.min(innerW * 0.41, innerH * 0.345);

  // Subtle deterministic organic jitter on spoke angles and outer spoke reach
  const spokeAnglesDeg = preset.baseAnglesDeg.map((baseDeg, index) => {
    // Keep top framing spokes (0, 1, 2) very stable so title, spider & story note never collide
    const maxJitter = index <= 2 ? 1.2 : 3.0;
    return baseDeg + (rng() * 2 - 1) * maxJitter;
  });
  const spokeAnglesRad = spokeAnglesDeg.map(degToRad);

  // Organic spoke outer radius scale (slightly asymmetric orb-weaver web feel)
  const spokeOuterRadii = spokeAnglesDeg.map((_, index) => {
    const baseBias = index === 1 ? 1.035 : index === 0 ? 0.99 : 1.0;
    const jitter = (rng() * 2 - 1) * 0.032;
    return outerRadius * (baseBias + jitter);
  });

  // Ring radii helper for spoke s and ring level r (0 = hub, rings = outer rim)
  const getVertex = (r: number, s: number): Point2D => {
    const spokeIdx = ((s % spokes) + spokes) % spokes;
    const angle = spokeAnglesRad[spokeIdx];
    const maxR = spokeOuterRadii[spokeIdx];
    const radius = hubRadius + ((maxR - hubRadius) * r) / rings;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  };

  // Per-sector inward catenary sag factor (uniform across r=1..rings so rings stay strictly parallel)
  const getSectorSag = (s: number, r: number): number => {
    if (r === 0) {
      // Slightly convex hub boundary so the center forms a soft organic circle
      return -0.16;
    }
    // Wider top sectors (title & story wedges) get slightly deeper classic orb-web arches
    const sNext = (s + 1) % spokes;
    let spanDeg = spokeAnglesDeg[sNext] - spokeAnglesDeg[s];
    if (spanDeg <= 0) spanDeg += 360;
    const widthFactor = Math.min(1.4, Math.max(0.85, spanDeg / 45));
    return 0.115 * widthFactor;
  };

  const getArcSegment = (
    r: number,
    s: number
  ): { p0: Point2D; ctrl: Point2D; p1: Point2D; mid: Point2D } => {
    const p0 = getVertex(r, s);
    const p1 = getVertex(r, s + 1);
    const chordMid = lerpPoint(p0, p1, 0.5);
    const sag = getSectorSag(s, r);
    const ctrl: Point2D = {
      x: cx + (chordMid.x - cx) * (1 - sag),
      y: cy + (chordMid.y - cy) * (1 - sag),
    };
    const mid = evalQuadBezier(p0, ctrl, p1, 0.5);
    return { p0, ctrl, p1, mid };
  };

  // --- Maze Topology (Spanning Tree via Iterative Randomized DFS) ---
  // Cell index: id = r * spokes + s  (0 <= r < rings, 0 <= s < spokes)
  const totalCells = rings * spokes;
  const visited = new Uint8Array(totalCells);
  // openOuter[r][s] = true means wall between (r, s) and (r+1, s) is open
  const openOuter: boolean[][] = Array.from({ length: rings }, () =>
    Array(spokes).fill(false)
  );
  // openCw[r][s] = true means radial wall at spoke (s+1)%spokes between (r, s) and (r, s+1) is open
  const openCw: boolean[][] = Array.from({ length: rings }, () =>
    Array(spokes).fill(false)
  );

  const cellId = (r: number, s: number) => r * spokes + s;

  // Start DFS from the outer exit cell so the spanning tree grows naturally inward
  const startR = rings - 1;
  const startS = exitSector;
  const stack: Array<{ r: number; s: number }> = [{ r: startR, s: startS }];
  visited[cellId(startR, startS)] = 1;

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const { r, s } = current;

    type Candidate = {
      nr: number;
      ns: number;
      kind: 'in' | 'out' | 'cw' | 'ccw';
      weight: number;
    };
    const candidates: Candidate[] = [];

    const cwS = (s + 1) % spokes;
    const ccwS = (s - 1 + spokes) % spokes;

    if (!visited[cellId(r, cwS)]) {
      candidates.push({ nr: r, ns: cwS, kind: 'cw', weight: 1.55 });
    }
    if (!visited[cellId(r, ccwS)]) {
      candidates.push({ nr: r, ns: ccwS, kind: 'ccw', weight: 1.55 });
    }
    if (r > 0 && !visited[cellId(r - 1, s)]) {
      candidates.push({ nr: r - 1, ns: s, kind: 'in', weight: 1.0 });
    }
    if (r < rings - 1 && !visited[cellId(r + 1, s)]) {
      candidates.push({ nr: r + 1, ns: s, kind: 'out', weight: 1.0 });
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    // Weighted random selection favoring circumferential web spirals
    const totalWeight = candidates.reduce((acc, c) => acc + c.weight, 0);
    let pick = rng() * totalWeight;
    let chosen = candidates[candidates.length - 1];
    for (const c of candidates) {
      pick -= c.weight;
      if (pick <= 0) {
        chosen = c;
        break;
      }
    }

    if (chosen.kind === 'cw') {
      openCw[r][s] = true;
    } else if (chosen.kind === 'ccw') {
      openCw[r][ccwS] = true;
    } else if (chosen.kind === 'out') {
      openOuter[r][s] = true;
    } else if (chosen.kind === 'in') {
      openOuter[r - 1][s] = true;
    }

    visited[cellId(chosen.nr, chosen.ns)] = 1;
    stack.push({ r: chosen.nr, s: chosen.ns });
  }

  // Open the outer exit doorway on the outermost ring
  openOuter[rings - 1][exitSector] = true;

  // --- BFS from Exit Cell to Guarantee Longest Winding Route from Hub ---
  const dist = new Int32Array(totalCells).fill(-1);
  const parent = new Int32Array(totalCells).fill(-1);
  const queue: number[] = [];
  const exitId = cellId(rings - 1, exitSector);
  dist[exitId] = 0;
  queue.push(exitId);

  let qHead = 0;
  while (qHead < queue.length) {
    const u = queue[qHead++];
    const r = Math.floor(u / spokes);
    const s = u % spokes;
    const cwS = (s + 1) % spokes;
    const ccwS = (s - 1 + spokes) % spokes;

    const neighbors: number[] = [];
    if (openCw[r][s]) neighbors.push(cellId(r, cwS));
    if (openCw[r][ccwS]) neighbors.push(cellId(r, ccwS));
    if (r < rings - 1 && openOuter[r][s]) neighbors.push(cellId(r + 1, s));
    if (r > 0 && openOuter[r - 1][s]) neighbors.push(cellId(r - 1, s));

    for (const v of neighbors) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        parent[v] = u;
        queue.push(v);
      }
    }
  }

  // Pick innermost ring-0 sector with maximum distance from exit as the hub doorway
  let entrySector = 0;
  let maxDist = -1;
  for (let s = 0; s < spokes; s++) {
    const d = dist[cellId(0, s)];
    if (d > maxDist) {
      maxDist = d;
      entrySector = s;
    }
  }

  // Reconstruct cell sequence from (0, entrySector) to (rings - 1, exitSector)
  const solutionCells: Array<{ r: number; s: number }> = [];
  let cursor = cellId(0, entrySector);
  while (cursor !== -1) {
    solutionCells.push({
      r: Math.floor(cursor / spokes),
      s: cursor % spokes,
    });
    cursor = parent[cursor];
  }

  // --- Build SVG Wall Paths ---
  const wallPaths: string[] = [];
  const outerRimPaths: string[] = [];

  // 1. Center hub boundary (r = 0): closed everywhere except entrySector
  for (let s = 0; s < spokes; s++) {
    if (s === entrySector) continue;
    const { p0, ctrl, p1 } = getArcSegment(0, s);
    wallPaths.push(`M ${fmt(p0.x)} ${fmt(p0.y)} Q ${fmt(ctrl.x)} ${fmt(ctrl.y)} ${fmt(p1.x)} ${fmt(p1.y)}`);
  }

  // 2. Interior concentric ring walls (r = 1..rings-1)
  for (let r = 0; r < rings - 1; r++) {
    for (let s = 0; s < spokes; s++) {
      if (openOuter[r][s]) continue;
      const { p0, ctrl, p1 } = getArcSegment(r + 1, s);
      wallPaths.push(`M ${fmt(p0.x)} ${fmt(p0.y)} Q ${fmt(ctrl.x)} ${fmt(ctrl.y)} ${fmt(p1.x)} ${fmt(p1.y)}`);
    }
  }

  // 3. Outermost web rim (r = rings): full arch everywhere, crisp centered doorway at exitSector
  for (let s = 0; s < spokes; s++) {
    const { p0, ctrl, p1 } = getArcSegment(rings, s);
    if (s === exitSector) {
      // Leave central 56% open as the escape doorway, keeping left & right rim stubs intact
      const leftStub = sliceQuadBezier(p0, ctrl, p1, 0, 0.22);
      const rightStub = sliceQuadBezier(p0, ctrl, p1, 0.78, 1);
      outerRimPaths.push(
        `M ${fmt(leftStub.start.x)} ${fmt(leftStub.start.y)} Q ${fmt(leftStub.ctrl.x)} ${fmt(leftStub.ctrl.y)} ${fmt(leftStub.end.x)} ${fmt(leftStub.end.y)}`
      );
      outerRimPaths.push(
        `M ${fmt(rightStub.start.x)} ${fmt(rightStub.start.y)} Q ${fmt(rightStub.ctrl.x)} ${fmt(rightStub.ctrl.y)} ${fmt(rightStub.end.x)} ${fmt(rightStub.end.y)}`
      );
    } else {
      outerRimPaths.push(
        `M ${fmt(p0.x)} ${fmt(p0.y)} Q ${fmt(ctrl.x)} ${fmt(ctrl.y)} ${fmt(p1.x)} ${fmt(p1.y)}`
      );
    }
  }

  // 4. Radial spoke walls inside the web
  // Combine contiguous closed radial segments along each spoke into clean single strokes
  for (let s = 0; s < spokes; s++) {
    const ccwSector = (s - 1 + spokes) % spokes;
    let runStart: number | null = null;
    for (let r = 0; r <= rings; r++) {
      const hasWall = r < rings && !openCw[r][ccwSector];
      if (hasWall && runStart === null) {
        runStart = r;
      } else if (!hasWall && runStart !== null) {
        const a = getVertex(runStart, s);
        const b = getVertex(r, s);
        wallPaths.push(`M ${fmt(a.x)} ${fmt(a.y)} L ${fmt(b.x)} ${fmt(b.y)}`);
        runStart = null;
      }
    }
  }

  // 5. Outer anchor silk strands extending from web rim to safe printable margin
  const anchorMinX = innerX + 6;
  const anchorMaxX = innerX + innerW - 6;
  const anchorMinY = innerY + 6;
  // Reserve bottom 26 pt inside safe margin so anchor strands never touch the footer line
  const anchorMaxY = innerY + innerH - 26;

  const anchorStrands: AnchorStrand[] = spokeAnglesRad.map((angleRad, spokeIndex) => {
    const start = getVertex(rings, spokeIndex);
    const end = rayIntersectRect(
      { x: cx, y: cy },
      angleRad,
      anchorMinX,
      anchorMinY,
      anchorMaxX,
      anchorMaxY
    );
    return { spokeIndex, angleRad, start, end };
  });

  // --- Build Exact Wall-Safe Solution Path for Answer Key ---
  const getCorridorPoint = (r: number, s: number, t: number): Point2D => {
    const innerArc = getArcSegment(r, s);
    const outerArc = getArcSegment(r + 1, s);
    const pInner = evalQuadBezier(innerArc.p0, innerArc.ctrl, innerArc.p1, t);
    const pOuter = evalQuadBezier(outerArc.p0, outerArc.ctrl, outerArc.p1, t);
    return lerpPoint(pInner, pOuter, 0.5);
  };

  const getCellCenter = (r: number, s: number): Point2D => getCorridorPoint(r, s, 0.5);

  const hubDoorMid = getArcSegment(0, entrySector).mid;
  const exitArc = getArcSegment(rings, exitSector);
  const exitDoorMid = exitArc.mid;

  // Outward unit normal at exit doorway
  const exitDx = exitDoorMid.x - cx;
  const exitDy = exitDoorMid.y - cy;
  const exitLen = Math.hypot(exitDx, exitDy) || 1;
  const outwardNormal: Point2D = { x: exitDx / exitLen, y: exitDy / exitLen };
  const exitOutside: Point2D = {
    x: exitDoorMid.x + outwardNormal.x * 26,
    y: exitDoorMid.y + outwardNormal.y * 26,
  };

  const solSegments: string[] = [];
  solSegments.push(`M ${fmt(cx)} ${fmt(cy)}`);
  solSegments.push(`L ${fmt(hubDoorMid.x)} ${fmt(hubDoorMid.y)}`);

  for (let i = 0; i < solutionCells.length; i++) {
    const curr = solutionCells[i];
    const currCenter = getCellCenter(curr.r, curr.s);
    solSegments.push(`L ${fmt(currCenter.x)} ${fmt(currCenter.y)}`);

    if (i < solutionCells.length - 1) {
      const next = solutionCells[i + 1];
      if (next.r === curr.r) {
        // Circumferential move across shared spoke wall: sample mid-corridor catenary curve
        const isCw = (curr.s + 1) % spokes === next.s;
        if (isCw) {
          const p1 = getCorridorPoint(curr.r, curr.s, 0.78);
          const door = getCorridorPoint(curr.r, curr.s, 1.0);
          const p2 = getCorridorPoint(next.r, next.s, 0.22);
          solSegments.push(`L ${fmt(p1.x)} ${fmt(p1.y)}`);
          solSegments.push(`L ${fmt(door.x)} ${fmt(door.y)}`);
          solSegments.push(`L ${fmt(p2.x)} ${fmt(p2.y)}`);
        } else {
          const p1 = getCorridorPoint(curr.r, curr.s, 0.22);
          const door = getCorridorPoint(curr.r, curr.s, 0.0);
          const p2 = getCorridorPoint(next.r, next.s, 0.78);
          solSegments.push(`L ${fmt(p1.x)} ${fmt(p1.y)}`);
          solSegments.push(`L ${fmt(door.x)} ${fmt(door.y)}`);
          solSegments.push(`L ${fmt(p2.x)} ${fmt(p2.y)}`);
        }
      } else {
        // Radial move across shared concentric ring arc
        const sharedRing = Math.max(curr.r, next.r);
        const doorMid = getArcSegment(sharedRing, curr.s).mid;
        solSegments.push(`L ${fmt(doorMid.x)} ${fmt(doorMid.y)}`);
      }
    }
  }

  solSegments.push(`L ${fmt(exitDoorMid.x)} ${fmt(exitDoorMid.y)}`);
  solSegments.push(`L ${fmt(exitOutside.x)} ${fmt(exitOutside.y)}`);
  const solutionPathD = solSegments.join(' ');

  // --- Compute Sleeping Spider Placement on Upper-Left Anchor Strand (Spoke 0) ---
  const spiderStrand = anchorStrands[0];
  const spiderPos = lerpPoint(spiderStrand.start, spiderStrand.end, 0.48);
  const spiderAnchor: SpiderAnchorPlacement = {
    x: spiderPos.x,
    y: spiderPos.y,
    angleDeg: spokeAnglesDeg[0],
    bubbleX: spiderPos.x + 36,
    bubbleY: spiderPos.y - 10,
  };

  // --- Compute Bottom Exit Arrow & Escape Label Placement ---
  const arrowEnd: Point2D = {
    x: exitDoorMid.x + 34,
    y: exitDoorMid.y + 52,
  };
  const exit: ExitPlacement = {
    doorMid: exitDoorMid,
    outwardNormal,
    arrowEnd,
    labelX: arrowEnd.x + 12,
    labelY: arrowEnd.y + 4,
  };

  return {
    seed: safeSeed,
    difficulty,
    rings,
    spokes,
    cx,
    cy,
    hubRadius,
    outerRadius,
    strokeWidth,
    solutionStrokeWidth,
    anchorStrands,
    wallPaths,
    outerRimPaths,
    solutionPathD,
    solutionSteps: solutionCells.length,
    spiderAnchor,
    exit,
  };
}

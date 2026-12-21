// src/scene-canvas/ground-shapes/shared/geometry.ts

import type { ResolvedGroundPoint } from "../types";
import { valueNoise } from "./noise";

export interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Pt {
  x: number;
  y: number;
}

interface Px {
  x: number;
  y: number;
  c: Pt | null;
  round: number;
  distort?: ResolvedGroundPoint["distort"];
}

type Pen = Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">;

function turn(o: Pt, p: Pt, q: Pt) {
  return (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x);
}

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt) {
  return turn(c, d, a) > 0 !== turn(c, d, b) > 0 && turn(a, b, c) > 0 !== turn(a, b, d) > 0;
}

// Cuts the loops out of a polyline: where a later segment crosses an earlier one, the points between are dropped.
// Looks `window` points ahead, farthest crossing first, so one cut removes a whole loop.
export function untangle<T extends Pt>(pts: readonly T[], window = 600): T[] {
  const out: T[] = [];
  let i = 0;
  while (i < pts.length) {
    out.push(pts[i]);
    let next = i + 1;
    if (i + 1 < pts.length) {
      const end = Math.min(pts.length - 1, i + window);
      for (let j = end - 1; j > i + 1; j--) {
        if (segmentsCross(pts[i], pts[i + 1], pts[j], pts[j + 1])) {
          next = j + 1;
          break;
        }
      }
    }
    i = next;
  }
  return out;
}

const DISTORT_STEPS = 48;

// One outline segment, `from` to `to` (a quadratic when `ctrl` is given). With `distort`, it's walked in small steps
// and each step pushed sideways by seeded noise that eases to zero at both ends, so the endpoints never move.
function segment(out: Pen, from: Pt, ctrl: Pt | null, to: Pt, distort: Px["distort"]) {
  if (!distort || distort.amount === 0) {
    if (ctrl) out.quadraticCurveTo(ctrl.x, ctrl.y, to.x, to.y);
    else out.lineTo(to.x, to.y);
    return;
  }
  distortRun(out, from, [{ ctrl, to }], distort);
}

interface Piece {
  ctrl: Pt | null;
  to: Pt;
}

// Several joined pieces walked as one distorted stroke: the noise runs along their combined length and eases to
// zero only at the very start and end. `upto` draws just the first pieces while keeping the whole run's noise.
function distortRun(out: Pen, from: Pt, pieces: readonly Piece[], distort: NonNullable<Px["distort"]>, upto = pieces.length) {
  const samples: { x: number; y: number; dx: number; dy: number; piece: number }[] = [];
  let reach = 0;
  let start = from;
  pieces.forEach((piece, k) => {
    const to = piece.to;
    const c = piece.ctrl ?? { x: (start.x + to.x) / 2, y: (start.y + to.y) / 2 };
    reach += Math.hypot(c.x - start.x, c.y - start.y) + Math.hypot(to.x - c.x, to.y - c.y);
    for (let s = 1; s <= DISTORT_STEPS; s++) {
      const t = s / DISTORT_STEPS;
      const u = 1 - t;
      samples.push({
        x: u * u * start.x + 2 * u * t * c.x + t * t * to.x,
        y: u * u * start.y + 2 * u * t * c.y + t * t * to.y,
        dx: 2 * u * (c.x - start.x) + 2 * t * (to.x - c.x),
        dy: 2 * u * (c.y - start.y) + 2 * t * (to.y - c.y),
        piece: k,
      });
    }
    start = to;
  });
  reach *= distort.amount;
  const along: number[] = [];
  let total = 0;
  let prev = from;
  for (const p of samples) {
    total += Math.hypot(p.x - prev.x, p.y - prev.y);
    along.push(total);
    prev = p;
  }
  if (total < 1e-6) return;
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    if (p.piece >= upto) return;
    if (i === samples.length - 1) {
      out.lineTo(p.x, p.y);
      return;
    }
    const t = along[i] / total;
    const len = Math.hypot(p.dx, p.dy) || 1;
    const w = t * distort.waves;
    const n = (valueNoise(distort.seed, w, 0) * 0.7 + valueNoise(distort.seed + 31, w * 2.3, 0) * 0.3) * 2 - 1;
    const push = n * reach * Math.sin(Math.PI * t);
    out.lineTo(p.x + (-p.dy / len) * push, p.y + (p.dx / len) * push);
  }
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function rowToY(row: number, rowOffsetY: number[], rowHeights: number[]) {
  const last = rowHeights.length - 1;
  const i = Math.max(0, Math.min(last, Math.floor(row)));
  const frac = row - i;
  return (rowOffsetY[i] ?? 0) + frac * (rowHeights[i] ?? 0);
}

export function horizonY(rowOffsetY: number[], rowHeights: number[]) {
  const row = rowHeights.indexOf(Math.min(...rowHeights));
  return rowOffsetY[Math.max(0, row)] ?? 0;
}

// The arc for a rounded corner: it leaves the incoming edge at `a` and joins the outgoing edge at `b`,
// with the corner itself as the control, so both joins stay tangent.
function cornerCut(px: readonly Px[], i: number): { a: Pt; b: Pt } | null {
  const n = px.length;
  const pt = px[i];
  const next = px[(i + 1) % n];
  if (pt.round <= 0 || pt.c || next.c || n < 3) return null;
  const prev = px[(i - 1 + n) % n];
  const inX = prev.x - pt.x;
  const inY = prev.y - pt.y;
  const outX = next.x - pt.x;
  const outY = next.y - pt.y;
  const inLen = Math.hypot(inX, inY);
  const outLen = Math.hypot(outX, outY);
  if (inLen < 1e-6 || outLen < 1e-6) return null;
  // An edge shared with another rounded corner is split between the two, so the arcs never overlap.
  const inShare = prev.round > 0 && !pt.c ? 0.5 : 1;
  const outShare = next.round > 0 && !next.c ? 0.5 : 1;
  const d = clamp01(pt.round) * Math.min(inLen * inShare, outLen * outShare);
  return {
    a: { x: pt.x + (inX / inLen) * d, y: pt.y + (inY / inLen) * d },
    b: { x: pt.x + (outX / outLen) * d, y: pt.y + (outY / outLen) * d },
  };
}

// Tangent continuity at px[i], solved in screen pixels where row heights are uneven.
function smoothJoin(px: Px[], i: number) {
  const n = px.length;
  const pt = px[i];
  const prev = px[(i - 1 + n) % n];
  const next = px[(i + 1) % n];
  const unit = (dx: number, dy: number) => {
    const len = Math.hypot(dx, dy);
    return len < 1e-6 ? null : { x: dx / len, y: dy / len };
  };
  if (next.c) {
    const from = pt.c ?? prev;
    const dir = unit(pt.x - from.x, pt.y - from.y);
    if (!dir) return;
    const along = (next.c.x - pt.x) * dir.x + (next.c.y - pt.y) * dir.y;
    const d = along > 1 ? along : Math.hypot(next.x - pt.x, next.y - pt.y) / 3;
    next.c = { x: pt.x + dir.x * d, y: pt.y + dir.y * d };
  } else if (pt.c) {
    const dir = unit(next.x - pt.x, next.y - pt.y);
    if (!dir) return;
    const back = -((pt.c.x - pt.x) * dir.x + (pt.c.y - pt.y) * dir.y);
    const d = back > 1 ? back : Math.hypot(pt.x - prev.x, pt.y - prev.y) / 3;
    pt.c = { x: pt.x - dir.x * d, y: pt.y - dir.y * d };
  }
}

export interface Outline {
  bounds: Bounds;
  // Replays the outline into a Path2D or a canvas context.
  trace: (out: CanvasPath) => void;
  // Replays only the edge arriving at point `i` as drawn, with the rounded corners at both of its ends.
  traceEdge: (i: number, out: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">) => void;
  // Replays the outline as drawn from point `from` to point `to` (from < to): rounded corners in between follow their
  // arcs, and the run starts after `from`'s arc and stops before `to`'s.
  traceRun: (from: number, to: number, out: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">) => void;
}

// Projects a resolved path into screen pixels, then applies `smooth` joins and `round` corners.
export function buildOutline(path: readonly ResolvedGroundPoint[], y: (row: number) => number): Outline {
  const px: Px[] = path.map((pt) => ({
    x: pt.x,
    y: y(pt.row),
    c: pt.curve ? { x: pt.curve.x, y: y(pt.curve.row) } : null,
    round: pt.round ?? 0,
    distort: pt.distort,
  }));
  path.forEach((pt, i) => {
    if (pt.smooth) smoothJoin(px, i);
  });

  const bounds: Bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const pt of px) {
    // A quadratic stays inside the hull of its end points and control, so the control bounds it too.
    for (const q of pt.c ? [pt, pt.c] : [pt]) {
      bounds.left = Math.min(bounds.left, q.x);
      bounds.right = Math.max(bounds.right, q.x);
      bounds.top = Math.min(bounds.top, q.y);
      bounds.bottom = Math.max(bounds.bottom, q.y);
    }
  }

  const cuts = px.map((_, i) => cornerCut(px, i));
  const first = cuts[0];
  // The edge arriving at point i, from wherever the pen is; returns where it ends. The closing edge (i = 0) is
  // always straight.
  const edgeTo = (i: number, out: Pen, pen: Pt): Pt => {
    const pt = px[i];
    const cut = cuts[i];
    if (pt.c && i !== 0) {
      segment(out, pen, pt.c, pt, pt.distort);
      return pt;
    }
    if (cut) {
      if (pt.distort && pt.distort.amount !== 0) distortRun(out, pen, [{ ctrl: null, to: cut.a }, { ctrl: pt, to: cut.b }], pt.distort);
      else {
        out.lineTo(cut.a.x, cut.a.y);
        out.quadraticCurveTo(pt.x, pt.y, cut.b.x, cut.b.y);
      }
      return cut.b;
    }
    segment(out, pen, null, pt, pt.distort);
    return pt;
  };
  const trace = (out: CanvasPath) => {
    let pen: Pt = first ? first.b : px[0];
    out.moveTo(pen.x, pen.y);
    for (let i = 1; i < px.length; i++) pen = edgeTo(i, out, pen);
    edgeTo(0, out, pen);
    out.closePath();
  };
  const traceEdge = (i: number, out: Pen) => {
    const n = px.length;
    const j = (i - 1 + n) % n;
    const from = px[j];
    const start = cuts[j];
    if (start) {
      out.moveTo(start.a.x, start.a.y);
      out.quadraticCurveTo(from.x, from.y, start.b.x, start.b.y);
    } else out.moveTo(from.x, from.y);
    edgeTo(i, out, start ? start.b : from);
  };
  const traceRun = (from: number, to: number, out: Pen) => {
    const start = cuts[from];
    let pen: Pt = start ? start.b : px[from];
    out.moveTo(pen.x, pen.y);
    for (let i = from + 1; i <= to; i++) {
      const cut = cuts[i];
      if (i === to && cut && !px[i].c) {
        const d = px[i].distort;
        if (d && d.amount !== 0) distortRun(out, pen, [{ ctrl: null, to: cut.a }, { ctrl: px[i], to: cut.b }], d, 1);
        else out.lineTo(cut.a.x, cut.a.y);
        return;
      }
      pen = edgeTo(i, out, pen);
    }
  };
  return { bounds, trace, traceEdge, traceRun };
}

// Traces an open line with `curve` and `smooth` joins. Optional rounding matches the ground outline.
export function traceOpenPath(path: readonly ResolvedGroundPoint[], y: (row: number) => number, out: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">, roundCorners = false) {
  if (path.length < 2) return;
  const px: Px[] = path.map((pt) => ({
    x: pt.x,
    y: y(pt.row),
    c: pt.curve ? { x: pt.curve.x, y: y(pt.curve.row) } : null,
    round: roundCorners ? pt.round ?? 0 : 0,
  }));
  path.forEach((pt, i) => {
    if (pt.smooth && i > 0 && i < path.length - 1) smoothJoin(px, i);
  });
  const cuts = px.map((_, i) => roundCorners && i > 0 && i < px.length - 1 ? cornerCut(px, i) : null);
  out.moveTo(px[0].x, px[0].y);
  for (let i = 1; i < px.length; i++) {
    const pt = px[i];
    const cut = cuts[i];
    if (pt.c) out.quadraticCurveTo(pt.c.x, pt.c.y, pt.x, pt.y);
    else if (cut) {
      out.lineTo(cut.a.x, cut.a.y);
      out.quadraticCurveTo(pt.x, pt.y, cut.b.x, cut.b.y);
    }
    else out.lineTo(pt.x, pt.y);
  }
}

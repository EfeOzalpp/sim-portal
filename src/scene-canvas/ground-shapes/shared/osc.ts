import { seeded01 } from "../../modifiers/index";
import type { GroundOsc, ResolvedGroundPoint } from "../types";

interface Swing { start: number; duration: number; from: number; to: number }
const timelines = new Map<string, Swing[]>();
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

// 0..1 share of the way from min to max at `time`, shared by every point with the same seed and swing range.
function oscShare(osc: GroundOsc, time: number) {
  const [a, b] = osc.sec ?? [2, 4];
  const lo = Math.max(0.05, Math.min(a, b));
  const hi = Math.max(lo, a, b);
  const key = `${osc.seed}|${lo}|${hi}`;
  let swings = timelines.get(key);
  if (!swings) {
    swings = [{ start: 0, duration: lo + (hi - lo) * seeded01(osc.seed, "sec0"), from: seeded01(osc.seed, "at0"), to: seeded01(osc.seed, "at1") }];
    timelines.set(key, swings);
  }
  const t = Math.max(0, time);
  while (swings[swings.length - 1].start + swings[swings.length - 1].duration <= t) {
    const prev = swings[swings.length - 1], i = swings.length;
    swings.push({ start: prev.start + prev.duration, duration: lo + (hi - lo) * seeded01(osc.seed, `sec${i}`), from: prev.to, to: seeded01(osc.seed, `at${i + 1}`) });
  }
  let l = 0, r = swings.length - 1;
  while (l < r) {
    const mid = (l + r + 1) >>> 1;
    if (swings[mid].start <= t) l = mid; else r = mid - 1;
  }
  const s = swings[l];
  return s.from + (s.to - s.from) * ease((t - s.start) / s.duration);
}

function oscAt(osc: GroundOsc, time: number) {
  return osc.min + (osc.max - osc.min) * oscShare(osc, time - (osc.delay ?? 0));
}

export function hasOsc(path: readonly ResolvedGroundPoint[]) {
  return path.some((pt) => pt.oscX || pt.oscY);
}

export function oscillatedPath(path: readonly ResolvedGroundPoint[], time: number, y: (row: number) => number): ResolvedGroundPoint[] {
  return path.map((pt) => {
    if (!pt.oscX && !pt.oscY) return pt;
    const dr = pt.oscY ? oscAt(pt.oscY, time) : 0;
    let dx = pt.oscX ? oscAt(pt.oscX, time) : 0;
    if (pt.oscY?.multiplier) {
      const sign = pt.oscY.direction === "negative" ? -1 : 1;
      dx += sign * pt.oscY.multiplier * (y(pt.row + dr) - y(pt.row));
    }
    return {
      ...pt,
      x: pt.x + dx,
      row: pt.row + dr,
      curve: pt.curve ? { x: pt.curve.x + dx, row: pt.curve.row + dr } : undefined,
    };
  });
}

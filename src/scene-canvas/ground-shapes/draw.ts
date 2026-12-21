// src/scene-canvas/ground-shapes/draw.ts
// uses ctx directly rather than engines own API surface because it is a one-off hand-rolled implementation
// engine isn't fully resolved so it caters to this specific app's needs in an efficient way.

import { rgbaCss, type RGB, type SceneLightContext } from "../modifiers/index";
import { setCanvasMeta } from "../runtime/p/canvasMeta";
import { makeP } from "../runtime/p/makeP";
import type { ShapeCanvas, ShapeDrawOptions } from "../shapes/types";
import { shapeLifecycle, shapeProjection, shapeStyle } from "../shapes/options";
import { applyFade, applyPathFade, blurTowardFades, screenLineFade, type ScreenFade } from "./fade";
import { buildOutline, clamp01, horizonY, rowToY, traceOpenPath, untangle, type Bounds, type Outline } from "./shared/geometry";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import { SOFT_SPREAD, softenEdges } from "./shared/soft-edges";
import { forestBounds, paintForest } from "./forest";
import { paintShadowTexture } from "./shadow-texture";
import { raggedEdge } from "./ragged-edge";
import { castContactShadow, paintOcclusion } from "./outer-shadows";
import { drawBlowingSnow } from "./blowing-snow";
import { drawPuffs } from "./puffs";
import { drawHaze } from "./haze";
import { drawRippleZones } from "./ripple-zones";
import { groundOpacityAt } from "./shared/opacity-cycle";
import { hasOsc, oscillatedPath } from "./shared/osc";
import { paintDrop, paintRim, paintShadowSpot, shadeVolume, shadowStrokeEdge } from "./surface-shading";
import type { GroundFill, GroundLayerPayload, ResolvedDrop, ResolvedGroundPoint, ResolvedLineFade, ResolvedShadowSpot, ResolvedStreak } from "./types";

interface Baked {
  key: string;
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  // Scene size and mode it was baked for, so it can be stretched to a new size during a resize.
  cssW: number;
  cssH: number;
  dark: boolean;
}

// One bitmap per resolved layer. Composition creates new payloads on layout changes, so stale entries drop out.
const baked = new WeakMap<GroundLayerPayload, Baked>();
// The last bitmap per layer id, kept across payloads so a resize can keep showing it.
const lastById = new Map<string, Baked>();
// Reused per layer id for layers with oscillating points, which re-render every frame.
const liveCanvases = new Map<string, HTMLCanvasElement>();

// While the scene size keeps changing, layers show their last bitmap stretched instead of re-baking on every
// step; they bake once the size has held still this long.
const RESIZE_SETTLE_MS = 250;
let lastSize = "";
let lastResizeAt = 0;

function resizing(width: number, height: number) {
  const size = `${width}x${height}`;
  const now = performance.now();
  if (size !== lastSize) {
    if (lastSize) lastResizeAt = now;
    lastSize = size;
  }
  return now - lastResizeAt < RESIZE_SETTLE_MS;
}

// Room around the outline for halos, cast shadows and blur, in CSS pixels. Trees size the bake separately.
function bakeMargin(payload: GroundLayerPayload, canvasH: number) {
  const occReach = payload.occlusion?.reach ?? 0;
  const castReach = payload.castShadow?.reach ?? 0;
  const dropReach = Math.max(0, ...payload.drops.map((d) => Math.max(d.reach, ...(d.profile ?? []).map((s) => s.reach)) + d.blur * 3));
  const soft = Math.max(0, ...payload.path.map((pt) => pt.soft ?? 0));
  return (occReach * 2 + castReach * 3 + dropReach) * canvasH + (payload.blur / 100) * canvasH * 3 + (soft / 100) * canvasH * (3 + SOFT_SPREAD) + 4;
}

// Ground layers are static: each renders once into a bitmap cropped to its visible area, and is only
// re-rendered when the canvas size, light/dark mode, or the light's position changes. Ripples animate,
// so they draw live on top every frame.
export function drawGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions = {}) {
  const fill = shapeStyle(opts).darkMode ? payload.darkFill ?? payload.fill : payload.fill;
  const alpha = Math.max(0, Math.min(1, fill?.alpha ?? 1));
  if (!payload.opacityCycle && alpha === 1) { drawLayer(p, payload, opts); return; }
  if (alpha === 0) return;
  const target = p.drawingContext;
  target.save();
  target.globalAlpha *= alpha;
  if (payload.opacityCycle) {
    const time = (shapeLifecycle(opts).timeMs ?? p.millis()) / 1000;
    target.globalAlpha *= groundOpacityAt(payload.opacityCycle, time);
  }
  try { drawLayer(p, payload, opts); } finally { target.restore(); }
}

function drawLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions) {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length || typeof document === "undefined") return;

  const target = p.drawingContext;
  const t = target.getTransform();
  const light = style.lightCtx;
  const key = [
    p.width, p.height, t.a, t.e, t.f, style.darkMode ? 1 : 0,
    light ? `${Math.round(light.sourceX)},${Math.round(light.sourceY)}` : "-",
    rowOffsetY.length, Math.round(rowOffsetY[rowOffsetY.length - 1] ?? 0),
  ].join("|");

  if (payload.path.length > 0 && hasOsc(payload.path)) {
    const timeSec = (shapeLifecycle(opts).timeMs ?? p.millis()) / 1000;
    const frame = bakeGroundLayer(p, { ...payload, path: oscillatedPath(payload.path, timeSec, (row) => rowToY(row, rowOffsetY, rowHeights)) }, opts, key, liveCanvases.get(payload.id));
    if (frame) {
      liveCanvases.set(payload.id, frame.canvas);
      target.save();
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.drawImage(frame.canvas, frame.x, frame.y);
      target.restore();
    }
  } else if (payload.path.length > 0 || payload.forest?.length) {
    let entry = baked.get(payload);
    const dark = style.darkMode === true;
    const stale = lastById.get(payload.id);
    const isResizing = resizing(p.width, p.height);
    if ((!entry || entry.key !== key) && stale && stale.dark === dark && isResizing) {
      // Mid-resize: stretch the last bitmap to the new size; the real bake waits until resizing stops.
      const sx = p.width / stale.cssW;
      const sy = p.height / stale.cssH;
      target.save();
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.drawImage(stale.canvas, stale.x * sx, stale.y * sy, stale.canvas.width * sx, stale.canvas.height * sy);
      target.restore();
    } else {
      if (!entry || entry.key !== key) {
        entry = bakeGroundLayer(p, payload, opts, key) ?? undefined;
        if (entry) {
          baked.set(payload, entry);
          lastById.set(payload.id, entry);
        }
      }
      if (entry) {
        target.save();
        target.setTransform(1, 0, 0, 1, 0, 0);
        target.drawImage(entry.canvas, entry.x, entry.y);
        target.restore();
      }
    }
  }

  if (payload.rippleZones?.length || payload.puffs?.length || payload.blowingSnow?.length || payload.haze?.length) {
    const timeSec = (shapeLifecycle(opts).timeMs ?? p.millis()) / 1000;
    const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);
    const dark = style.darkMode === true;
    if (payload.haze?.length) drawHaze(p, payload.haze, y, dark, timeSec);
    if (payload.rippleZones?.length) drawRippleZones(p, payload.rippleZones, y, rowHeights, dark, timeSec);
    if (payload.puffs?.length) drawPuffs(p, payload.puffs, y, rowHeights, dark, timeSec);
    if (payload.blowingSnow?.length) drawBlowingSnow(p, payload.blowingSnow, y, dark, timeSec);
  }
}

function bakeGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions, key: string, reuse?: HTMLCanvasElement): Baked | null {
  const projection = shapeProjection(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length) return null;
  const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);
  const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  if (payload.path.length) {
    const outline = buildOutline(payload.path, y).bounds;
    const margin = bakeMargin(payload, p.height);
    Object.assign(bounds, { left: outline.left - margin, right: outline.right + margin, top: outline.top - margin, bottom: outline.bottom + margin });
  }
  // Trees are not confined to the outline: grow the bake to wherever they reach. Only the viewport crops them.
  for (const forest of payload.dropOnly ? [] : payload.forest ?? []) {
    const reach = forestBounds(forest, y, p.height);
    bounds.left = Math.min(bounds.left, reach.left);
    bounds.right = Math.max(bounds.right, reach.right);
    bounds.top = Math.min(bounds.top, reach.top);
    bounds.bottom = Math.max(bounds.bottom, reach.bottom);
  }
  const t = p.drawingContext.getTransform();
  const scale = t.a || 1;
  const x0 = Math.max(0, Math.floor(Math.max(0, bounds.left) * scale + t.e));
  const y0 = Math.max(0, Math.floor(Math.max(0, bounds.top) * scale + t.f));
  const x1 = Math.ceil(Math.min(p.width, bounds.right) * scale + t.e);
  const y1 = Math.ceil(Math.min(p.height, bounds.bottom) * scale + t.f);
  if (x1 <= x0 || y1 <= y0) return null;

  const canvas = reuse ?? document.createElement("canvas");
  if (canvas.width !== x1 - x0) canvas.width = x1 - x0;
  if (canvas.height !== y1 - y0) canvas.height = y1 - y0;
  const bakeCtx = canvas.getContext("2d");
  if (!bakeCtx) return null;
  bakeCtx.setTransform(1, 0, 0, 1, 0, 0);
  bakeCtx.clearRect(0, 0, canvas.width, canvas.height);
  bakeCtx.setTransform(scale, 0, 0, scale, t.e - x0, t.f - y0);
  const bakeSurface = { width: p.width, height: p.height, drawingContext: bakeCtx } as ShapeCanvas;
  renderGroundLayer(bakeSurface, payload, opts);
  if (payload.cutout && payload.cutout.length >= 3) {
    const mask = new Path2D();
    buildOutline(payload.cutout, y).trace(mask);
    bakeCtx.save();
    bakeCtx.globalCompositeOperation = "destination-out";
    bakeCtx.fillStyle = "#000";
    bakeCtx.fill(mask);
    bakeCtx.restore();
  }
  return { key, canvas, x: x0, y: y0, cssW: p.width, cssH: p.height, dark: shapeStyle(opts).darkMode === true };
}

// Back to front: the surface (when the layer has a fill), the far forest, then the fade.
function renderGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions) {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length) return;

  const target = p.drawingContext;
  const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);
  if (!payload.path.length) {
    // No outline: just the trees, nothing to fill, fade or blur.
    if (!payload.dropOnly) for (const forest of payload.forest ?? []) paintForest(surfaceOver(target, p), forest, y, style.darkMode === true);
    return;
  }
  const offscreen = payload.fades.length > 0 || payload.blur > 0;
  const ctx = offscreen ? offscreenContext("layer", target) ?? target : target;
  const fill = style.darkMode ? payload.darkFill ?? payload.fill : payload.fill;
  const light = style.lightCtx;
  const horizon = horizonY(rowOffsetY, rowHeights);

  const groundOutline = buildOutline(payload.path, y);
  const b = groundOutline.bounds;
  const outline = new Path2D();
  groundOutline.trace(outline);

  const exempt = new Map<string, { ctx: CanvasRenderingContext2D; skip: Set<number> }>();
  const exemptLayer = (ignore: readonly number[]) => {
    if (!offscreen || ctx === target || !payload.fades.length) return undefined;
    const key = [...new Set(ignore)].sort((a, c) => a - c).join(",");
    let entry = exempt.get(key);
    if (!entry) {
      const own = offscreenContext(`layer-exempt-${key}`, target);
      if (!own) return undefined;
      own.save();
      own.clip(outline);
      entry = { ctx: own, skip: new Set(ignore) };
      exempt.set(key, entry);
    }
    return entry.ctx;
  };

  if (payload.dropOnly) {
    if (fill) for (const drop of payload.drops) paintDrop(ctx, drop, dropColor(drop, fill, style.darkMode === true), y, p.height);
  } else if (fill) paintSurface(ctx, p, payload, fill, outline, b, y, horizon, light, style.darkMode === true, exemptLayer);
  if (!payload.dropOnly && payload.forest?.length) {
    const surface = surfaceOver(ctx, p);
    for (const forest of payload.forest) {
      paintForest(surface, forest, y, style.darkMode === true);
    }
  }
  softenEdges(ctx, payload.path, y, p.height);

  if (offscreen && ctx !== target) {
    const deviceScale = target.getTransform().a || 1;
    const blurPx = (payload.blur / 100) * p.height * deviceScale;
    const fades: ScreenFade[] = payload.fades.flatMap((f) => ("path" in f ? [] : ["from" in f ? screenLineFade(f, y) : f]));
    // With fades, blur stays inside the fade zones; without, it softens the whole layer.
    if (blurPx > 0.25 && fades.length > 0) blurTowardFades(ctx, b, fades, blurPx, p.width, p.height);
    const topRow = Math.min(...payload.path.map((pt) => pt.row));
    const fadeInto = (c: CanvasRenderingContext2D, skip?: Set<number>) =>
      payload.fades.forEach((f, i) => {
        if (skip?.has(i)) return;
        if ("path" in f) return applyPathFade(c, f, y, p.height);
        const fade = "from" in f ? screenLineFade(f, y) : f;
        const depthPx = !("from" in fade) && fade.depth !== undefined ? y(topRow + fade.depth) - b.top : undefined;
        applyFade(c, b, fade, p.width, p.height, depthPx);
      });
    fadeInto(ctx);
    compositeOnto(target, ctx, "source-over", payload.fades.length > 0 ? 0 : blurPx);
    for (const { ctx: own, skip } of exempt.values()) {
      own.restore();
      fadeInto(own, skip);
      compositeOnto(target, own);
    }
  }
}

function dropColor(drop: ResolvedDrop, fill: GroundFill, dark: boolean): RGB {
  return (dark ? drop.darkColor ?? drop.color : drop.color) ?? fill.shadow;
}

// The engine draw surface over whichever context the layer is rendering into (bake or fade offscreen),
// reporting the scene's CSS size.
function surfaceOver(ctx: CanvasRenderingContext2D, scene: ShapeCanvas): ShapeCanvas {
  setCanvasMeta(ctx.canvas, { cssW: scene.width, cssH: scene.height });
  return makeP(ctx.canvas, ctx);
}

// Outer shadows, fill, light-driven shading and rim, then hand-placed shadows.
function paintSurface(
  ctx: CanvasRenderingContext2D,
  p: ShapeCanvas,
  payload: GroundLayerPayload,
  fill: GroundFill,
  outline: Path2D,
  b: Bounds,
  y: (row: number) => number,
  horizon: number,
  light: SceneLightContext | null | undefined,
  dark: boolean,
  exemptLayer?: (ignore: readonly number[]) => CanvasRenderingContext2D | undefined
) {
  if (payload.occlusion) paintOcclusion(ctx, p, payload.occlusion, fill.shadow, outline, b);
  if (payload.castShadow) castContactShadow(ctx, p, payload.castShadow, fill.shadow, outline, y, b, light, horizon);
  // Drops go down before the fill, which covers any part that falls on the shape itself.
  for (const drop of payload.drops) paintDrop(ctx, drop, dropColor(drop, fill, dark), y, p.height);

  ctx.save();
  if (fill.leftColor) {
    const left = Math.max(0, b.left);
    const right = Math.min(p.width, b.right);
    const g = ctx.createLinearGradient(left, 0, Math.max(left + 1, right), 0);
    g.addColorStop(0, rgbaCss(fill.leftColor, 1));
    g.addColorStop(1, rgbaCss(fill.color, 1));
    ctx.fillStyle = g;
  } else if (fill.topColor) {
    const topRow = Math.min(...payload.path.map((pt) => pt.row));
    const top = Math.max(0, b.top);
    const bottom = fill.topDepth !== undefined ? y(topRow + fill.topDepth) : Math.min(p.height, b.bottom);
    const g = ctx.createLinearGradient(0, top, 0, Math.max(top + 1, bottom));
    g.addColorStop(0, rgbaCss(fill.topColor, 1));
    if (fill.topHold) g.addColorStop(clamp01(fill.topHold), rgbaCss(fill.topColor, 1));
    g.addColorStop(1, rgbaCss(fill.color, 1));
    ctx.fillStyle = g;
  } else if (fill.nearColor) {
    const g = ctx.createLinearGradient(0, horizon, 0, p.height);
    g.addColorStop(0, rgbaCss(fill.color, 1));
    g.addColorStop(1, rgbaCss(fill.nearColor, 1));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = rgbaCss(fill.color, 1);
  }
  ctx.fill(outline);
  ctx.clip(outline);

  if (light && payload.shade) {
    const visible: Bounds = {
      left: Math.max(0, b.left),
      right: Math.min(p.width, b.right),
      top: Math.max(0, b.top),
      bottom: Math.min(p.height, b.bottom),
    };
    if (visible.right > visible.left && visible.bottom > visible.top) {
      // A side cut by the canvas continues off-screen, so push its shadow rim out of view.
      const span = visible.right - visible.left;
      const shading: Bounds = {
        ...visible,
        left: b.left < 0 ? visible.left - span : visible.left,
        right: b.right > p.width ? visible.right + span : visible.right,
      };
      shadeVolume(ctx, shading, light, horizon, fill.shadow, clamp01(fill.shadowStrength ?? 0.55));
      paintRim(ctx, outline, visible, light, fill.color, payload.plump);
    }
  }
  payload.shadows.forEach((spot) => {
    const refs = spot.kind === "stroke" && spot.within
      ? spot.within.map((i) => payload.shadows[i]).filter((s): s is ResolvedShadowSpot => !!s && s !== spot)
      : [];
    const base = (spot.kind === "stroke" ? (dark ? spot.darkColor ?? spot.color : spot.color) : undefined) ?? fill.shadow;
    let color = base;
    if (spot.kind === "stroke" && spot.haze > 0) {
      const target = (dark ? spot.darkHazeColor ?? spot.hazeColor : spot.hazeColor) ?? fill.color;
      color = { r: base.r + (target.r - base.r) * spot.haze, g: base.g + (target.g - base.g) * spot.haze, b: base.b + (target.b - base.b) * spot.haze };
    }
    const excluded = spot.kind === "stroke" && spot.exclude
      ? spot.exclude.map((i) => payload.shadows[i]).filter((s): s is ResolvedShadowSpot => !!s && s !== spot)
      : [];
    const pair = spot.kind === "stroke" && spot.intersection ? spot.intersection.map((i) => payload.shadows[i]) : [];
    const [cutA, keepB] = pair[0] && pair[0] !== spot ? pair : [];
    const layer = (spot.kind === "stroke" && spot.ignoreFade?.length ? exemptLayer?.(spot.ignoreFade) : undefined) ?? ctx;
    const out = excluded.length || cutA ? offscreenContext("shadow-exclude", layer) ?? layer : layer;
    if (refs.length) paintShadowWithin(out, spot, refs, color, y, light, p.width, p.height);
    else if (spot.kind === "stroke" && spot.ragged) {
      const own = offscreenContext("shadow-ragged", out);
      if (own) {
        paintShadowSpot(own, spot, color, y, light, p.width, p.height);
        raggedEdge(own, spot, color, false, y, p.width, p.height);
        compositeOnto(out, own);
      }
    } else paintShadowSpot(out, spot, color, y, light, p.width, p.height);
    if (spot.kind === "stroke" && spot.texture) paintShadowTexture(out, spot, refs, color, dark, y, light, p.width, p.height);
    if (out !== layer) {
      const mask = offscreenContext("shadow-exclude-mask", layer);
      if (mask) {
        for (const other of excluded) paintShadowSpot(mask, shadowCoverage(other), color, y, light, p.width, p.height);
        if (cutA) {
          const part = offscreenContext("shadow-intersection", layer);
          const keep = keepB && keepB !== spot ? offscreenContext("shadow-intersection-keep", layer) : null;
          if (part) {
            paintShadowSpot(part, shadowCoverage(cutA), color, y, light, p.width, p.height);
            if (keep && keepB) {
              paintShadowSpot(keep, shadowCoverage(keepB), color, y, light, p.width, p.height);
              compositeOnto(part, keep, "destination-out");
            }
            compositeOnto(mask, part);
          }
        }
        compositeOnto(out, mask, "destination-out");
      }
      compositeOnto(layer, out);
    }
  });
  if (light) {
    const layerOutline = payload.streaks.some((s) => s.outline) ? buildOutline(payload.path, y) : undefined;
    for (const streak of payload.streaks) {
      const color = (dark ? streak.darkColor ?? streak.color : streak.color) ?? fill.shadow;
      const line = streakLine(streak, payload.shadows, y, p.width, p.height, layerOutline);
      if (line) paintStreak(ctx, streak, line, color, light, payload.shadows, y, p.width, p.height);
    }
  }
  ctx.restore();
}

const STREAK_SAMPLES = 64;
const STREAK_CURVE_STEPS = 12;

// A point on a streak's line. `lift` is how far, in pixels, a followed line was raised above its lowest offset;
// (bx, by) points back toward the followed shadow.
interface StreakPoint {
  x: number;
  y: number;
  lift: number;
  bx: number;
  by: number;
  sx: number;
  sy: number;
  lock: boolean;
  rise: number;
  anchor: boolean;
}

// Linear interpolation through `{ k, value }` stops, holding the end values past them.
function stopValue(stops: readonly { k: number; value: number }[], k: number) {
  if (k <= stops[0].k) return stops[0].value;
  for (let i = 1; i < stops.length; i++) {
    if (k <= stops[i].k) {
      const a = stops[i - 1];
      const b = stops[i];
      return a.value + (b.value - a.value) * ((k - a.k) / Math.max(1e-6, b.k - a.k));
    }
  }
  return stops[stops.length - 1].value;
}

// The streak's line in screen pixels: a followed shadow's outline edge pushed outward by `offset`, or its own path.
function streakLine(
  streak: ResolvedStreak,
  shadows: readonly ResolvedShadowSpot[],
  y: (row: number) => number,
  canvasW: number,
  canvasH: number,
  layerOutline?: Outline
): StreakPoint[] | null {
  if (streak.follow) {
    const spot = shadows[streak.follow.shadow];
    if (!spot) return null;
    const edge = shadowStrokeEdge(spot, streak.follow.edge, y, canvasW, canvasH, streak.follow.from, streak.follow.to);
    if (!edge) return null;
    const offset = streak.follow.offset;
    const offsetAt = (k: number) => Math.max(0, typeof offset === "number" ? offset : stopValue(offset, k));
    const shift = (streak.follow.shift / 100) * canvasH;
    const shiftX = (streak.follow.shiftX / 100) * canvasW;
    const shiftY = (streak.follow.shiftY / 100) * canvasH;
    const width = (streak.width / 100) * canvasH;
    const overlap = (streak.overlap / 100) * canvasH;
    return untangle(edge.map((pt) => {
      const bx = pt.x + pt.nx * shift + shiftX;
      const by = pt.y + pt.ny * shift + shiftY;
      const tall = width + (offsetAt(pt.k) / 100) * canvasH;
      return {
        x: bx + pt.nx * tall,
        y: by + pt.ny * tall,
        lift: 0,
        bx: -pt.nx,
        by: -pt.ny,
        sx: bx - pt.nx * overlap,
        sy: by - pt.ny * overlap,
        lock: true,
        rise: 0,
        anchor: true,
      };
    }));
  }
  if (streak.outline) {
    const o = streak.outline;
    const traced = layerOutline
      ? recordPoints((pen) => layerOutline.traceRun(o.from, o.to, pen))
      : traceStreakPath(o.path, y);
    if (traced.length < 2) return null;
    const dist = [0];
    for (let i = 1; i < traced.length; i++) dist.push(dist[i - 1] + Math.hypot(traced[i].x - traced[i - 1].x, traced[i].y - traced[i - 1].y));
    const total = dist[dist.length - 1] || 1;
    const offsetAt = (k: number) => Math.max(0, typeof o.offset === "number" ? o.offset : stopValue(o.offset, k));
    const shift = (o.shift / 100) * canvasH;
    const shiftX = (o.shiftX / 100) * canvasW;
    const shiftY = (o.shiftY / 100) * canvasH;
    const width = (streak.width / 100) * canvasH;
    const overlap = (streak.overlap / 100) * canvasH;
    return traced.map((pt, i) => {
      const a = traced[Math.max(0, i - 1)];
      const b = traced[Math.min(traced.length - 1, i + 1)];
      const tl = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const ix = (-(b.y - a.y) / tl) * o.inside;
      const iy = ((b.x - a.x) / tl) * o.inside;
      const ex = pt.x + ix * shift + shiftX;
      const ey = pt.y + iy * shift + shiftY;
      return {
        x: ex + ix * width,
        y: ey + iy * width - (offsetAt(dist[i] / total) / 100) * canvasH,
        lift: 0,
        bx: -ix,
        by: -iy,
        sx: ex - ix * overlap,
        sy: ey - iy * overlap,
        lock: true,
        rise: 0,
        anchor: true,
      };
    });
  }
  if (streak.path.length < 2) return null;
  return traceStreakPath(streak.path, y).map((pt) => ({ x: pt.x, y: pt.y, lift: 0, bx: 0, by: 0, sx: pt.x, sy: pt.y, lock: false, rise: 0, anchor: false }));
}

function traceStreakPath(path: readonly ResolvedGroundPoint[], y: (row: number) => number) {
  return recordPoints((pen) => traceOpenPath(path, y, pen));
}

// Flattens whatever `draw` traces into points, stepping along quadratic curves.
function recordPoints(draw: (pen: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">) => void) {
  const raw: { x: number; y: number }[] = [];
  let last = { x: 0, y: 0 };
  const add = (px: number, py: number) => raw.push({ x: px, y: py });
  draw({
    moveTo(px, py) { last = { x: px, y: py }; add(px, py); },
    lineTo(px, py) { last = { x: px, y: py }; add(px, py); },
    quadraticCurveTo(cx, cy, px, py) {
      const from = last;
      for (let s = 1; s <= STREAK_CURVE_STEPS; s++) {
        const t = s / STREAK_CURVE_STEPS;
        const m = 1 - t;
        add(m * m * from.x + 2 * m * t * cx + t * t * px, m * m * from.y + 2 * m * t * cy + t * t * py);
      }
      last = { x: px, y: py };
    },
  });
  return raw;
}

// A band beside the streak's line on the side away from the light. Each piece's opacity is the strength, times how
// squarely the light meets the line there, times the hand taper. Where a followed line was lifted and the band
// hangs back toward the shadow, the band grows by the lift so it stays attached. Pieces are drawn offscreen and
// composited with one blur, inside whatever clip the caller has set.
function paintStreak(
  ctx: CanvasRenderingContext2D,
  streak: ResolvedStreak,
  line: readonly StreakPoint[],
  color: RGB,
  light: SceneLightContext,
  shadows: readonly ResolvedShadowSpot[],
  y: (row: number) => number,
  canvasW: number,
  canvasH: number
) {
  if (line.length < 2 || streak.strength <= 0 || streak.width <= 0) return;
  const pts = resampleLine(line, STREAK_SAMPLES);
  if (pts.length < 2) return;
  const cover = crossCoverage(ctx, streak, pts, shadows, y, light, canvasW, canvasH);

  const width = (streak.width / 100) * canvasH;
  const taper = (k: number) => (streak.opacity?.length ? stopValue(streak.opacity, k) : 1);

  const away = pts.map((pt, i) => {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const tl = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
    const nx = -(next.y - prev.y) / tl;
    const ny = (next.x - prev.x) / tl;
    const lx = light.sourceX - pt.x;
    const ly = light.sourceY - pt.y;
    const ll = Math.hypot(lx, ly) || 1;
    const facing = (nx * lx + ny * ly) / ll;
    const side = pt.lock ? (nx * pt.bx + ny * pt.by >= 0 ? 1 : -1) : facing > 0 ? -1 : 1;
    const ax = nx * side;
    const ay = ny * side;
    const towardShadow = Math.max(0, ax * pt.bx + ay * pt.by);
    const crossed = cover ? 1 - streak.cross + streak.cross * cover[i] : 1;
    return { x: ax, y: ay, k: Math.abs(facing) * crossed, side, width: width + pt.lift * towardShadow };
  });

  const off = offscreenContext("streak", ctx);
  if (!off) return;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const da = away[i];
    const db = away[i + 1];
    if (da.side !== db.side) continue;
    const alpha = Math.min(1, streak.strength * ((da.k + db.k) / 2) * Math.max(0, taper((i + 0.5) / (pts.length - 1))));
    if (alpha <= 0.002) continue;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const ax = (da.x + db.x) / 2;
    const ay = (da.y + db.y) / 2;
    const w = (da.width + db.width) / 2;
    const rise = (a.rise + b.rise) / 2;
    const farA = a.anchor ? { x: a.sx, y: a.sy } : { x: a.x + da.x * da.width, y: a.y + da.y * da.width - a.rise };
    const farB = b.anchor ? { x: b.sx, y: b.sy } : { x: b.x + db.x * db.width, y: b.y + db.y * db.width - b.rise };
    const end = a.anchor ? { x: (farA.x + farB.x) / 2, y: (farA.y + farB.y) / 2 } : { x: mx + ax * w, y: my + ay * w - rise };
    const across = off.createLinearGradient(mx, my, end.x, end.y);
    across.addColorStop(0, rgbaCss(color, streak.lineFade > 0 ? 0 : alpha));
    across.addColorStop(streak.lineFade, rgbaCss(color, alpha));
    across.addColorStop(1 - streak.falloff, rgbaCss(color, alpha));
    across.addColorStop(1, rgbaCss(color, 0));
    off.fillStyle = across;
    off.beginPath();
    off.moveTo(a.x, a.y);
    off.lineTo(b.x, b.y);
    off.lineTo(farB.x, farB.y);
    off.lineTo(farA.x, farA.y);
    off.closePath();
    off.fill();
  }

  const deviceScale = ctx.getTransform().a || 1;
  compositeOnto(ctx, off, "source-over", (streak.blur / 100) * canvasH * deviceScale);
}

const CROSS_PROBES = 6;

// For each point, how much of the chosen shadows (painted at full strength) covers the surface just under the line,
// 0..1: the strongest of a few probes stepping from the line toward the followed shadow, up to `crossDepth` deep.
function crossCoverage(
  ctx: CanvasRenderingContext2D,
  streak: ResolvedStreak,
  pts: readonly StreakPoint[],
  shadows: readonly ResolvedShadowSpot[],
  y: (row: number) => number,
  light: SceneLightContext,
  canvasW: number,
  canvasH: number
): number[] | null {
  if (streak.cross <= 0) return null;
  const followed = streak.follow?.shadow;
  const picked = (streak.crossWith ?? shadows.flatMap((s, i) => (s.kind === "stroke" && followed !== undefined && s.within?.includes(followed) ? [i] : [])))
    .map((i) => shadows[i])
    .filter((s): s is ResolvedShadowSpot => !!s);
  if (!picked.length) return null;
  const mask = offscreenContext("streak-cross", ctx);
  if (!mask) return null;
  const black = { r: 0, g: 0, b: 0 };
  for (const spot of picked) {
    const full: ResolvedShadowSpot =
      spot.kind === "stroke"
        ? { ...spot, within: undefined, strength: { start: 1, end: 1 }, profile: spot.profile?.map((a) => ({ ...a, strength: undefined })) }
        : { ...spot, strength: 1 };
    paintShadowSpot(mask, full, black, y, light, canvasW, canvasH);
  }

  const m = ctx.getTransform();
  const depth = (streak.crossDepth / 100) * canvasH;
  const probes = pts.map((pt) =>
    Array.from({ length: CROSS_PROBES }, (_, j) => {
      const d = (depth * (j + 1)) / CROSS_PROBES;
      const px = pt.sx + pt.bx * d;
      const py = pt.sy + pt.by * d;
      return { x: m.a * px + m.c * py + m.e, y: m.b * px + m.d * py + m.f };
    })
  );
  const all = probes.flat();
  const W = mask.canvas.width;
  const H = mask.canvas.height;
  const x0 = Math.max(0, Math.floor(Math.min(...all.map((p) => p.x))));
  const y0 = Math.max(0, Math.floor(Math.min(...all.map((p) => p.y))));
  const x1 = Math.min(W - 1, Math.ceil(Math.max(...all.map((p) => p.x))));
  const y1 = Math.min(H - 1, Math.ceil(Math.max(...all.map((p) => p.y))));
  if (x1 < x0 || y1 < y0) return pts.map(() => 0);
  const bw = x1 - x0 + 1;
  const data = mask.getImageData(x0, y0, bw, y1 - y0 + 1).data;
  const alphaAt = (p: { x: number; y: number }) => {
    const ix = Math.round(p.x) - x0;
    const iy = Math.round(p.y) - y0;
    if (ix < 0 || iy < 0 || ix >= bw || iy > y1 - y0) return 0;
    return data[(iy * bw + ix) * 4 + 3] / 255;
  };
  return probes.map((row) => Math.min(1, Math.max(...row.map(alphaAt))));
}

// Evenly spaced points along an open polyline, carrying each point's lift and shadow direction along.
function resampleLine(line: readonly StreakPoint[], count: number): StreakPoint[] {
  if (line.length < 2) return [...line];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < line.length; i++) {
    const d = Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
    lengths.push(d);
    total += d;
  }
  if (total <= 0) return [line[0]];
  const out: StreakPoint[] = [];
  let seg = 0;
  let walked = 0;
  for (let k = 0; k <= count; k++) {
    const target = (k / count) * total;
    while (seg < lengths.length - 1 && walked + lengths[seg] < target) {
      walked += lengths[seg];
      seg++;
    }
    const a = line[seg];
    const b = line[seg + 1];
    const t = lengths[seg] > 0 ? Math.min(1, (target - walked) / lengths[seg]) : 0;
    out.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      lift: a.lift + (b.lift - a.lift) * t,
      bx: a.bx + (b.bx - a.bx) * t,
      by: a.by + (b.by - a.by) * t,
      sx: a.sx + (b.sx - a.sx) * t,
      sy: a.sy + (b.sy - a.sy) * t,
      lock: a.lock,
      rise: a.rise + (b.rise - a.rise) * t,
      anchor: a.anchor,
    });
  }
  return out;
}

// A shadow masked by another shadow's shape: both render offscreen, the reference at full strength with no
// per-anchor strength so it is pure coverage, and the shadow keeps only what falls inside it.
function paintShadowWithin(
  ctx: CanvasRenderingContext2D,
  spot: ResolvedShadowSpot,
  refs: readonly ResolvedShadowSpot[],
  shadow: RGB,
  y: (row: number) => number,
  light: SceneLightContext | null | undefined,
  canvasW: number,
  canvasH: number
) {
  const own = offscreenContext("shadow-within", ctx);
  if (!own) return;
  paintShadowSpot(own, spot, shadow, y, light, canvasW, canvasH);
  if (spot.kind === "stroke") raggedEdge(own, spot, shadow, false, y, canvasW, canvasH);
  const mask = offscreenContext("shadow-within-mask", ctx);
  if (!mask) return;
  for (const ref of refs) {
    const coverage: ResolvedShadowSpot =
      ref.kind === "stroke"
        ? { ...ref, within: undefined, strength: { start: 1, end: 1 }, profile: ref.profile?.map((a) => ({ ...a, strength: undefined })) }
        : { ...ref, strength: 1 };
    paintShadowSpot(mask, coverage, shadow, y, light, canvasW, canvasH);
  }
  own.save();
  own.setTransform(1, 0, 0, 1, 0, 0);
  own.globalCompositeOperation = "destination-in";
  own.drawImage(mask.canvas, 0, 0);
  own.restore();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(own.canvas, 0, 0);
  ctx.restore();
}

// A shadow's soft shape at full opacity, for masking.
function shadowCoverage(spot: ResolvedShadowSpot): ResolvedShadowSpot {
  return spot.kind === "stroke"
    ? { ...spot, within: undefined, exclude: undefined, strength: { start: 1, end: 1 }, profile: spot.profile?.map((a) => ({ ...a, strength: undefined })) }
    : { ...spot, strength: 1 };
}

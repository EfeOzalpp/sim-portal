// src/scene-canvas/ground-shapes/outline-shadow.ts
// Stroke shadows drawn by their own closed outline, and the line fade any stroke shadow can carry.

import { rgbaCss, type RGB } from "../modifiers/index";
import { applyFade, screenLineFade } from "./fade";
import { buildOutline, clamp01 } from "./shared/geometry";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import { softenEdges } from "./shared/soft-edges";
import type { ResolvedLineFade, ResolvedShadowStroke } from "./types";

const DEFAULT_BLUR = 0.015;

export function paintOutlineShadow(ctx: CanvasRenderingContext2D, spot: ResolvedShadowStroke, shadow: RGB, y: (row: number) => number, sizeBasisPx: number) {
  if (spot.path.length < 3) return;
  const outline = buildOutline(spot.path, y);
  const strength = clamp01(spot.strength.start);
  if (spot.flat) {
    ctx.save();
    ctx.beginPath();
    outline.trace(ctx);
    ctx.fillStyle = rgbaCss(shadow, strength);
    ctx.fill();
    ctx.restore();
    return;
  }
  const blur = spot.blur ?? DEFAULT_BLUR;
  const soft = spot.path.some((pt) => pt.soft !== undefined) ? offscreenContext("shadow-outline-soft", ctx) : null;
  if (soft) {
    soft.beginPath();
    outline.trace(soft);
    soft.fillStyle = rgbaCss(shadow, strength);
    soft.fill();
    softenEdges(soft, spot.path, y, sizeBasisPx, { fallback: blur * 100, centered: true });
    compositeOnto(ctx, soft);
    return;
  }
  const deviceScale = ctx.getTransform().a || 1;
  const away = 100000;
  ctx.save();
  ctx.translate(-away, 0);
  ctx.beginPath();
  outline.trace(ctx);
  ctx.fillStyle = rgbaCss(shadow, 1);
  ctx.shadowColor = rgbaCss(shadow, strength);
  ctx.shadowBlur = Math.max(0, blur * sizeBasisPx) * deviceScale;
  ctx.shadowOffsetX = away * deviceScale;
  ctx.shadowOffsetY = 0;
  ctx.fill();
  ctx.restore();
}

export function withShadowFade(
  ctx: CanvasRenderingContext2D,
  fade: ResolvedLineFade,
  y: (row: number) => number,
  canvasW: number,
  canvasH: number,
  paint: (target: CanvasRenderingContext2D) => void
) {
  const own = offscreenContext("shadow-fade", ctx);
  if (!own) {
    paint(ctx);
    return;
  }
  paint(own);
  applyFade(own, { left: 0, right: canvasW, top: 0, bottom: canvasH }, screenLineFade(fade, y), canvasW, canvasH);
  compositeOnto(ctx, own);
}

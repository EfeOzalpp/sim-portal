// src/scene-canvas/ground-shapes/shared/soft-edges.ts

import { buildOutline } from "./geometry";
import type { ResolvedGroundPoint } from "../types";

export const SOFT_SPREAD = 1;
const SOFT_SPREAD_STEPS = 12;

const scratchCanvases = new Map<string, HTMLCanvasElement>();

// A cleared canvas of this size reused per name, with its drawing state reset.
function scratch(name: string, width: number, height: number) {
  let canvas = scratchCanvases.get(name);
  if (!canvas) {
    canvas = document.createElement("canvas");
    scratchCanvases.set(name, canvas);
  }
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.clearRect(0, 0, width, height);
  return ctx;
}

// Blurs only the outline edges marked `soft`: the finished layer is spread outward by about the blur radius and then
// blurred, so the shape stays solid up to its edge and the softness falls off outside it. That copy is kept inside a
// feathered band along those edges and added to the crisp layer cut back by the same band, so the two sum to full
// opacity. One pass per distinct softness. `soft` is a percent of `basisPx`; edges without one use `fallback`.
// `centered` blurs across the edge like a canvas shadow blur instead of spreading the shape outward first.
export function softenEdges(
  ctx: CanvasRenderingContext2D,
  path: readonly ResolvedGroundPoint[],
  y: (row: number) => number,
  basisPx: number,
  { fallback = 0, centered = false }: { fallback?: number; centered?: boolean } = {}
) {
  const n = path.length;
  const groups = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const soft = path[i].soft ?? fallback;
    if (soft <= 0) continue;
    const key = Math.round(soft * 100) / 100;
    groups.set(key, [...(groups.get(key) ?? []), i]);
  }
  if (!groups.size || typeof document === "undefined") return;

  const t = ctx.getTransform();
  const scale = t.a || 1;
  const { width, height } = ctx.canvas;
  const outline = buildOutline(path, y);
  const crisp = centered ? scratch("soft-source", width, height) : null;
  crisp?.drawImage(ctx.canvas, 0, 0);
  const source = crisp?.canvas ?? ctx.canvas;

  for (const [soft, indices] of groups) {
    const blurPx = (soft / 100) * basisPx * scale;
    if (blurPx < 0.25) continue;
    const sigma = centered ? blurPx / 2 : blurPx;

    const band = new Path2D();
    for (const i of indices) outline.traceEdge(i, band);

    const bctx = scratch("soft-blurred", width, height);
    const mask = scratch("soft-mask", width, height);
    const sctx = scratch("soft-spread", width, height);
    if (!bctx || !mask || !sctx) return;
    const blurred = bctx.canvas;
    const maskCanvas = mask.canvas;
    const spread = sctx.canvas;
    const reach = centered ? 0 : blurPx * SOFT_SPREAD;
    if (reach > 0) {
      for (let s = 0; s < SOFT_SPREAD_STEPS; s++) {
        const a = (s / SOFT_SPREAD_STEPS) * Math.PI * 2;
        sctx.drawImage(source, Math.cos(a) * reach, Math.sin(a) * reach);
      }
    }
    sctx.drawImage(source, 0, 0);

    bctx.filter = `blur(${sigma.toFixed(2)}px)`;
    bctx.drawImage(spread, 0, 0);

    mask.setTransform(t);
    mask.filter = `blur(${(sigma * 0.6).toFixed(2)}px)`;
    mask.lineWidth = (centered ? sigma * 6 : blurPx * 2.5) / scale;
    mask.lineCap = "round";
    mask.lineJoin = "round";
    mask.strokeStyle = "#000";
    mask.stroke(band);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(maskCanvas, 0, 0);
    ctx.restore();

    bctx.globalCompositeOperation = "destination-in";
    bctx.filter = "none";
    bctx.drawImage(maskCanvas, 0, 0);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(blurred, 0, 0);
    ctx.restore();
  }
}

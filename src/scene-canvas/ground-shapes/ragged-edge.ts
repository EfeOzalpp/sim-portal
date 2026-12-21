// src/scene-canvas/ground-shapes/ragged-edge.ts
// Breaks up a stroke shadow's outline, sides and rounded ends alike: snow fingers bitten in and small satellite
// patches just outside.

import { rgbaCss, type RGB } from "../modifiers/index";
import { shadowSizeBasis } from "../shared/sceneSizing";
import { rng, valueNoise } from "./shared/noise";
import { shadowStrokeOutline } from "./surface-shading";
import type { ResolvedShadowStroke } from "./types";

export function raggedEdge(
  ctx: CanvasRenderingContext2D,
  spot: ResolvedShadowStroke,
  color: RGB,
  asMask: boolean,
  y: (row: number) => number,
  canvasW: number,
  canvasH: number
) {
  const rag = spot.ragged;
  if (!rag || (rag.amount <= 0 && rag.satellites <= 0)) return;
  const scale = Math.max(1, (rag.scale / 100) * canvasH);
  const rand = rng(rag.seed);
  const basis = shadowSizeBasis(spot, canvasW, canvasH);
  const blurs = spot.profile?.map((a) => a.blur ?? 0) ?? [];
  const soft = Math.max(spot.blur ?? 0, ...blurs) * basis;
  const margin = soft + scale * 0.3;

  const edge = shadowStrokeOutline(spot, y, canvasW, canvasH);
  if (!edge || edge.length < 3) return;
  const loop = [...edge, edge[0]];
  const dist = [0];
  for (let i = 1; i < loop.length; i++) dist.push(dist[i - 1] + Math.hypot(loop[i].x - loop[i - 1].x, loop[i].y - loop[i - 1].y));
  const total = dist[dist.length - 1];
  const at = (d: number) => {
    let i = 1;
    while (i < dist.length - 1 && dist[i] < d) i++;
    const a = loop[i - 1];
    const b = loop[i];
    const t = Math.max(0, Math.min(1, (d - dist[i - 1]) / Math.max(1e-6, dist[i] - dist[i - 1])));
    const nx = a.nx + (b.nx - a.nx) * t;
    const ny = a.ny + (b.ny - a.ny) * t;
    const nl = Math.hypot(nx, ny) || 1;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k: a.k + (b.k - a.k) * t, nx: nx / nl, ny: ny / nl };
  };

  const step = scale * 0.6;
  for (let d = step * rand(); d < total; d += step * (0.7 + rand() * 0.6)) {
    const p = at(d);
    const n = valueNoise(rag.seed, d / (scale * 1.8), 0);
    const alpha = asMask ? 1 : spot.strength.start + (spot.strength.end - spot.strength.start) * p.k;
    const angle = Math.atan2(p.ny, p.nx);

    if (rag.amount > 0 && n > 1 - rag.amount) {
      const bite = (n - (1 - rag.amount)) / Math.max(0.05, rag.amount);
      const deep = scale * (0.5 + bite * 1.1) * (0.7 + rand() * 0.6);
      const wide = scale * (0.25 + rand() * 0.35);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const half = (deep + margin) / 2;
      const mid = (margin - deep) / 2;
      ctx.translate(p.x + p.nx * mid, p.y + p.ny * mid);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, half, wide, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,1)";
      ctx.fill();
      ctx.restore();
    } else if (rag.satellites > 0 && rand() < rag.satellites * 0.35) {
      const r = scale * (0.18 + rand() * 0.32);
      const gap = scale * (0.25 + rand() * 0.7);
      const sx = p.x + p.nx * (r + gap);
      const sy = p.y + p.ny * (r + gap);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle + Math.PI / 2 + (rand() - 0.5) * 0.8);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (1.2 + rand() * 0.8), r * (0.6 + rand() * 0.3), 0, 0, Math.PI * 2);
      ctx.fillStyle = rgbaCss(color, alpha);
      ctx.fill();
      ctx.restore();
    }
  }
}

// src/scene-canvas/ground-shapes/shadow-texture.ts
// Seeded grain over a stroke shadow, kept inside the shadow's own shape (and the shadow it sits within).

import { rgbaCss, type RGB, type SceneLightContext } from "../modifiers/index";
import { shadowSizeBasis } from "../shared/sceneSizing";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import { paintShadowSpot } from "./surface-shading";
import { rng, valueNoise } from "./shared/noise";
import { raggedEdge } from "./ragged-edge";
import type { ResolvedShadowSpot, ResolvedShadowStroke } from "./types";

const MAX_SPECKS = 24000;

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

function fullStrength(spot: ResolvedShadowSpot): ResolvedShadowSpot {
  return spot.kind === "stroke"
    ? { ...spot, within: undefined, texture: undefined, strength: { start: 1, end: 1 }, profile: spot.profile?.map((a) => ({ ...a, strength: undefined })) }
    : { ...spot, strength: 1 };
}

function strokeBounds(spot: ResolvedShadowStroke, y: (row: number) => number, canvasW: number, canvasH: number) {
  const basis = shadowSizeBasis(spot, canvasW, canvasH);
  const heights = spot.profile?.map((a) => a.height ?? 0) ?? [];
  const blurs = spot.profile?.map((a) => a.blur ?? 0) ?? [];
  const pad = (Math.max(spot.height, ...heights) / 2 + Math.max(spot.blur ?? 0, ...blurs)) * basis;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const p of spot.path) {
    xs.push(p.x);
    ys.push(y(p.row));
    if (p.curve) {
      xs.push(p.curve.x);
      ys.push(y(p.curve.row));
    }
  }
  return {
    left: Math.min(...xs) - pad,
    right: Math.max(...xs) + pad,
    top: Math.min(...ys) - pad,
    bottom: Math.max(...ys) + pad,
  };
}

export function paintShadowTexture(
  ctx: CanvasRenderingContext2D,
  spot: ResolvedShadowStroke,
  refs: readonly ResolvedShadowSpot[],
  color: RGB,
  dark: boolean,
  y: (row: number) => number,
  light: SceneLightContext | null | undefined,
  canvasW: number,
  canvasH: number
) {
  const raw = spot.texture;
  if (!raw) return;
  const flat = 1 - spot.haze;
  const tex = { ...raw, grain: raw.grain * flat, green: raw.green * flat };
  if (tex.grain <= 0 && tex.green <= 0) return;
  const off = offscreenContext("shadow-texture", ctx);
  const mask = offscreenContext("shadow-texture-mask", ctx);
  if (!off || !mask) return;

  const b = strokeBounds(spot, y, canvasW, canvasH);
  const w = b.right - b.left;
  const h = b.bottom - b.top;
  if (w <= 0 || h <= 0) return;
  const rand = rng(tex.seed);
  const speck = Math.max(0.4, (tex.size / 100) * canvasH);
  const clump = Math.max(1, (tex.greenScale / 100) * canvasH);
  const green = dark ? tex.darkGreenColor : tex.greenColor;
  const light1 = mixRgb(color, { r: 255, g: 255, b: 255 }, dark ? 0.15 : 0.25);
  const dark1 = mixRgb(color, { r: 0, g: 0, b: 0 }, dark ? 0.12 : 0.1);
  const patchAlpha = Math.max(spot.strength.start, spot.strength.end);

  const first = spot.path[0];
  const last = spot.path[spot.path.length - 1];
  const angle = tex.angle !== undefined ? (tex.angle * Math.PI) / 180 : Math.atan2(y(last.row) - y(first.row), last.x - first.x);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const cx = (b.left + b.right) / 2;
  const cy = (b.top + b.bottom) / 2;
  const depth = (py: number) => tex.perspective + (1 - tex.perspective) * Math.max(0, Math.min(1, (py - b.top) / h));
  const surface = (px: number, py: number) => {
    const f = depth(py);
    const ox = px - cx;
    const oy = py - cy;
    return { u: (ox * dx + oy * dy) / (tex.stretch * f), v: (-ox * dy + oy * dx) / f };
  };
  const clumpAt = (seed: number, amount: number, px: number, py: number) => {
    if (amount <= 0) return 0;
    const { u, v } = surface(px, py);
    const n = valueNoise(seed, u / clump, v / clump) * 0.7 + valueNoise(seed + 17, (u / clump) * 2.3, (v / clump) * 2.3) * 0.3;
    const cut = (1 - amount) * 0.85;
    return Math.max(0, Math.min(1, (n - cut) / Math.max(0.05, 1 - cut)));
  };
  const greenAt = (px: number, py: number) => clumpAt(tex.seed, tex.green, px, py);

  const blobs = (tone: RGB, peak: number, at: (px: number, py: number) => number) => {
    const step = clump / 2;
    const lit = mixRgb(tone, { r: 255, g: 255, b: 255 }, dark ? 0.15 : 0.3);
    const shade = mixRgb(tone, { r: 0, g: 0, b: 0 }, dark ? 0.4 : 0.3);
    for (let gy = b.top; gy < b.bottom; gy += step) {
      for (let gx = b.left; gx < b.right; gx += step) {
        const px = gx + (rand() - 0.5) * step;
        const py = gy + (rand() - 0.5) * step;
        const g = at(px, py);
        if (g <= 0.01) continue;
        const f = depth(py);
        const r = clump * f * (0.45 + rand() * 0.4);
        let lx = 0;
        let ly = 0;
        if (light) {
          const tx = light.sourceX - px;
          const ty = light.sourceY - py;
          const tl = Math.hypot(tx, ty) || 1;
          const along = (tx * dx + ty * dy) / tl;
          const across = (-tx * dy + ty * dx) / tl;
          lx = along / tex.stretch;
          ly = across;
          const ll = Math.hypot(lx, ly) || 1;
          lx /= ll;
          ly /= ll;
        }
        off.save();
        off.translate(px, py);
        off.rotate(angle);
        off.scale(tex.stretch, 1);
        const body = off.createRadialGradient(-lx * r * 0.35, -ly * r * 0.35, 0, 0, 0, r);
        body.addColorStop(0, rgbaCss(light ? shade : tone, peak * g));
        body.addColorStop(0.55, rgbaCss(tone, peak * g * 0.85));
        body.addColorStop(1, rgbaCss(tone, 0));
        off.fillStyle = body;
        off.fillRect(-r, -r, r * 2, r * 2);
        if (light) {
          const hr = r * 0.6;
          const hx = lx * r * 0.35;
          const hy = ly * r * 0.35;
          const top = off.createRadialGradient(hx, hy, 0, hx, hy, hr);
          top.addColorStop(0, rgbaCss(lit, peak * g * 0.8));
          top.addColorStop(1, rgbaCss(lit, 0));
          off.fillStyle = top;
          off.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
        }
        off.restore();
      }
    }
  };
  if (tex.green > 0) blobs(green, 0.32, greenAt);

  const count = tex.grain > 0 ? Math.min(MAX_SPECKS, Math.round(((w * h) / (speck * speck)) * tex.density * 0.35)) : 0;
  for (let i = 0; i < count; i++) {
    const px = b.left + rand() * w;
    const py = b.top + rand() * h;
    const g = greenAt(px, py);
    const roll = rand();
    let tone = roll < 0.6 ? light1 : dark1;
    const a = tex.grain * patchAlpha * (0.35 + rand() * 0.65);
    if (g > 0 && rand() < g * 0.7) tone = mixRgb(green, tone, 0.2);
    const s = speck * depth(py) * (0.6 + rand() * 0.9);
    const lx = (dx * s * tex.stretch) / 2;
    const ly = (dy * s * tex.stretch) / 2;
    const wx = (-dy * s) / 2;
    const wy = (dx * s) / 2;
    off.fillStyle = rgbaCss(tone, a);
    off.beginPath();
    off.moveTo(px - lx - wx, py - ly - wy);
    off.lineTo(px + lx - wx, py + ly - wy);
    off.lineTo(px + lx + wx, py + ly + wy);
    off.lineTo(px - lx + wx, py - ly + wy);
    off.closePath();
    off.fill();
  }

  paintShadowSpot(mask, fullStrength(spot), { r: 0, g: 0, b: 0 }, y, light, canvasW, canvasH);
  raggedEdge(mask, spot, { r: 0, g: 0, b: 0 }, true, y, canvasW, canvasH);
  off.save();
  off.setTransform(1, 0, 0, 1, 0, 0);
  off.globalCompositeOperation = "destination-in";
  off.drawImage(mask.canvas, 0, 0);
  off.restore();
  const others = refs.filter((ref) => ref !== spot);
  const refMask = others.length ? offscreenContext("shadow-texture-mask", ctx) : null;
  if (refMask) {
    for (const ref of others) paintShadowSpot(refMask, fullStrength(ref), { r: 0, g: 0, b: 0 }, y, light, canvasW, canvasH);
    off.save();
    off.setTransform(1, 0, 0, 1, 0, 0);
    off.globalCompositeOperation = "destination-in";
    off.drawImage(refMask.canvas, 0, 0);
    off.restore();
  }
  compositeOnto(ctx, off);
}

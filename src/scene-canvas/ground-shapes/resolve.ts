// src/scene-canvas/ground-shapes/resolve.ts

import type { GridMetrics } from "../grid-layout/gridMetrics";
import type { PlacedItem } from "../scene-logic/types";
import type { GroundBlowingSnowSpec, GroundFade, GroundForestSpec, GroundLayerPayload, GroundPuffSpec, ResolvedBlowingSnow, ResolvedPuff, ResolvedRippleZone, LayerSpec, GroundLineFade, GroundPathFade, GroundPoint, GroundShadowRagged, GroundShadowSpot, GroundStreak, ResolvedStreak, ResolvedGroundPoint, ResolvedForest, ResolvedLineFade, ResolvedPathFade, ResolvedShadowSpot } from "./types";

export function horizonRow(rowHeights: number[]) {
  if (rowHeights.length < 1) return 0;
  return rowHeights.indexOf(Math.min(...rowHeights));
}

// Authored points to canvas x and absolute grid rows; `curve: "smooth"` mirrors the previous control.
function resolvePoints(points: readonly GroundPoint[], canvasW: number, h0: number): ResolvedGroundPoint[] {
  const path: ResolvedGroundPoint[] = [];
  points.forEach((pt, i) => {
    const resolved: ResolvedGroundPoint = { x: pt.x * canvasW, row: h0 + pt.y, round: pt.round, smooth: pt.smooth, line: pt.line, soft: pt.soft };
    if (pt.distort !== undefined) {
      const d = typeof pt.distort === "number" ? { amount: pt.distort } : pt.distort;
      resolved.distort = { amount: d.amount ?? 0.02, waves: Math.max(0.5, d.waves ?? 5), seed: d.seed ?? i + 1 };
    }
    if (pt.oscX) resolved.oscX = { ...pt.oscX, min: pt.oscX.min * canvasW, max: pt.oscX.max * canvasW };
    if (pt.oscY) resolved.oscY = pt.oscY;
    if (pt.curve === "smooth") {
      const prev = path[i - 1];
      if (prev) {
        const prevControl = prev.curve ?? path[i - 2] ?? prev;
        resolved.curve = { x: 2 * prev.x - prevControl.x, row: 2 * prev.row - prevControl.row };
      }
    } else if (pt.curve) {
      resolved.curve = { x: pt.curve.x * canvasW, row: h0 + pt.curve.y };
    }
    path.push(resolved);
  });
  return path;
}

function resolveOutlineStreak(
  outline: NonNullable<GroundStreak["outline"]>,
  layerPath: readonly GroundPoint[],
  canvasW: number,
  h0: number
): NonNullable<ResolvedStreak["outline"]> {
  const full = resolvePoints(layerPath, canvasW, h0);
  let area = 0;
  for (let i = 0; i < full.length; i++) {
    const a = full[i];
    const b = full[(i + 1) % full.length];
    area += a.x * b.row - b.x * a.row;
  }
  const from = Math.max(0, Math.min(full.length - 1, Math.round(outline.from)));
  const to = Math.max(from, Math.min(full.length - 1, Math.round(outline.to)));
  const path = full.slice(from, to + 1).map((pt, i) => (i === 0 ? { ...pt, curve: undefined, smooth: undefined } : pt));
  return {
    path,
    from,
    to,
    inside: area >= 0 ? 1 : -1,
    offset: Array.isArray(outline.offset) ? [...outline.offset].sort((a, b) => a.k - b.k) : (outline.offset as number | undefined) ?? 0,
    shift: outline.shift ?? 0,
    shiftX: outline.shiftX ?? 0,
    shiftY: outline.shiftY ?? 0,
  };
}

function resolveRagged(rag: number | GroundShadowRagged, index: number) {
  const r = typeof rag === "number" ? { amount: rag } : rag;
  return {
    amount: Math.max(0, Math.min(1, r.amount ?? 0.5)),
    scale: Math.max(0.05, r.scale ?? 1.2),
    satellites: Math.max(0, Math.min(1, r.satellites ?? 0.5)),
    seed: r.seed ?? index + 7,
  };
}

function resolveShadow(spot: GroundShadowSpot, canvasW: number, h0: number, index: number): ResolvedShadowSpot {
  if ("path" in spot) {
    const pct = (v: number) => v / 100;
    const tex = spot.texture;
    const greenColor = tex?.greenColor ?? { r: 97, g: 122, b: 116 };
    return {
      kind: "stroke",
      grow: spot.grow ?? true,
      path: resolvePoints(spot.path, canvasW, h0),
      height: pct(spot.height ?? 3),
      profile: spot.profile?.length
        ? [...spot.profile]
            .sort((a, b) => a.k - b.k)
            .map((a) => ({ k: a.k, height: a.height !== undefined ? pct(a.height) : undefined, blur: a.blur !== undefined ? pct(a.blur) : undefined, strength: a.strength }))
        : undefined,
      blur: spot.blur !== undefined ? pct(spot.blur) : undefined,
      round: typeof spot.round === "number" ? { start: spot.round, end: spot.round } : spot.round,
      strength:
        typeof spot.strength === "object"
          ? { start: spot.strength.start ?? 0.5, end: spot.strength.end ?? 0.5 }
          : { start: spot.strength ?? 0.5, end: spot.strength ?? 0.5 },
      within: spot.within === undefined ? undefined : typeof spot.within === "number" ? [spot.within] : spot.within,
      exclude: spot.exclude === undefined ? undefined : typeof spot.exclude === "number" ? [spot.exclude] : spot.exclude,
      intersection: spot.intersection,
      flat: spot.flat === true,
      closed: spot.closed === true,
      fade: spot.fade ? (resolveFade(spot.fade, canvasW, h0) as ResolvedLineFade) : undefined,
      ignoreFade: spot.ignoreFade === undefined ? undefined : typeof spot.ignoreFade === "number" ? [spot.ignoreFade] : spot.ignoreFade,
      color: spot.color,
      darkColor: spot.darkColor,
      texture: tex
        ? {
            seed: tex.seed ?? index,
            grain: Math.max(0, Math.min(1, tex.grain ?? 0.25)),
            size: Math.max(0.01, tex.size ?? 0.15),
            density: Math.max(0, Math.min(1, tex.density ?? 0.5)),
            green: Math.max(0, Math.min(1, tex.green ?? 0)),
            greenScale: Math.max(0.1, tex.greenScale ?? 2),
            greenColor,
            darkGreenColor:
              tex.darkGreenColor ??
              (tex.greenColor
                ? { r: Math.round(greenColor.r * 0.45), g: Math.round(greenColor.g * 0.45), b: Math.round(greenColor.b * 0.45) }
                : { r: 47, g: 63, b: 78 }),
            angle: tex.angle,
            stretch: Math.max(0.2, tex.stretch ?? 1),
            perspective: Math.max(0.1, tex.perspective ?? 1),
          }
        : undefined,
      ragged: spot.ragged !== undefined && !spot.closed ? resolveRagged(spot.ragged, index) : undefined,
      haze: Math.max(0, Math.min(1, spot.haze ?? 0)),
      hazeColor: spot.hazeColor,
      darkHazeColor: spot.darkHazeColor,
    };
  }
  return {
    kind: "box",
    left: Math.min(spot.from.x, spot.to.x) * canvasW,
    right: Math.max(spot.from.x, spot.to.x) * canvasW,
    topRow: h0 + Math.min(spot.from.y, spot.to.y),
    bottomRow: h0 + Math.max(spot.from.y, spot.to.y),
    strength: spot.strength ?? 0.5,
    extendPx: (spot.extend ?? 0.2) * canvasW,
    anchor: spot.anchor ?? "bottom",
  };
}

function resolveFade(fade: GroundFade | GroundLineFade | GroundPathFade, canvasW: number, h0: number): GroundFade | ResolvedLineFade | ResolvedPathFade {
  if ("path" in fade) {
    return {
      path: resolvePoints(fade.path, canvasW, h0),
      toward: fade.toward,
      blur: Math.max(0, fade.blur ?? 2) / 100,
      strength: Math.max(0, Math.min(1, fade.strength ?? 1)),
    };
  }
  if (!("from" in fade)) return fade;
  return {
    ...fade,
    from: { x: fade.from.x * canvasW, row: h0 + fade.from.y },
    to: { x: fade.to.x * canvasW, row: h0 + fade.to.y },
  };
}

function resolveForest(forest: GroundForestSpec, canvasW: number, h0: number): ResolvedForest {
  const { from, to, stops = [] } = forest.line;
  const at = (k: number, h: number) => ({
    x: (from.x + (to.x - from.x) * k) * canvasW,
    row: h0 + from.y + (to.y - from.y) * k - h,
  });
  const inner = [...stops].filter((s) => s.k > 0 && s.k < 1).sort((a, b) => a.k - b.k);
  const startHeight = stops.find((s) => s.k === 0)?.h ?? 0;
  const endHeight = stops.find((s) => s.k === 1)?.h ?? 0;
  return {
    line: [at(0, startHeight), ...inner.map((s) => at(s.k, s.h)), at(1, endHeight)],
    count: forest.count,
    seed: forest.seed ?? 0,
    trees: forest.trees ?? "far",
    snowColor: forest.snowColor,
    darkSnowColor: forest.darkSnowColor,
    depth: Math.max(0, Math.min(10, forest.depth ?? 0)),
    size: forest.size,
  };
}

const RIPPLE_DEFAULTS = {
  color: { r: 255, g: 255, b: 255 },
  darkColor: { r: 176, g: 194, b: 236 },
};

function resolvePuff(puff: GroundPuffSpec, canvasW: number, h0: number, zones: Map<string, ResolvedRippleZone>): ResolvedPuff {
  const ripple = puff.zone ? zones.get(puff.zone.id) : undefined;
  if (puff.zone && !ripple) throw new Error(`Unknown ripple zone "${puff.zone.id}" for puff emitter`);
  return {
    zone: puff.zone && ripple ? { ...puff.zone, ripple } : undefined,
    motion: puff.motion,
    bursts: puff.bursts,
    path: resolvePoints(puff.path ?? [], canvasW, h0),
    side: puff.side ?? puff.zone?.side ?? "both",
    count: Math.max(1, Math.round(puff.count ?? 12)),
    life: Math.max(0.3, (puff.life ?? 3) / Math.max(0.05, puff.speed ?? 1)),
    drift: puff.drift ?? 0.4,
    size: puff.size ?? [0.12, 0.3],
    color: puff.color ?? RIPPLE_DEFAULTS.color,
    darkColor: puff.darkColor ?? RIPPLE_DEFAULTS.darkColor,
    alpha: puff.alpha ?? 0.7,
    seed: puff.seed ?? 0,
  };
}

function resolveBlowingSnow(snow: GroundBlowingSnowSpec, canvasW: number, h0: number): ResolvedBlowingSnow {
  const at = (pt: { x: number; y: number }) => ({ x: pt.x * canvasW, row: h0 + pt.y });
  const color = snow.color ?? { r: 255, g: 255, b: 255 };
  const darkColor = snow.darkColor ?? { r: 222, g: 230, b: 250 };
  return {
    from: at(snow.from),
    to: at(snow.to),
    curve: snow.curve ? at(snow.curve) : undefined,
    curveJitter: snow.curveJitter ?? 0.06,
    count: Math.max(1, Math.round(snow.count ?? 24)),
    life: Math.max(0.3, (snow.life ?? 2.2) / Math.max(0.05, snow.speed ?? 1)),
    spread: snow.spread ?? [0.004, 0.08],
    size: snow.size ?? [0.15, 1.4],
    gust: snow.gust,
    bursts: snow.bursts,
    haze: snow.haze ?? 0.35,
    particles: snow.particles !== false,
    hazeSize: snow.hazeSize ?? [0.06, 0.24],
    hazeColor: snow.hazeColor ?? color,
    darkHazeColor: snow.darkHazeColor ?? snow.hazeColor ?? darkColor,
    flakeFrom: snow.flakeFrom ?? 0.55,
    stick: snow.stick ? { ...snow.stick, scatter: snow.stick.scatter ?? 0.15 } : undefined,
    sway: snow.sway ?? 0.04,
    fromColor: snow.fromColor ?? color,
    darkFromColor: snow.darkFromColor ?? snow.fromColor ?? darkColor,
    color,
    darkColor,
    alpha: snow.alpha ?? 0.55,
    seed: snow.seed ?? 0,
  };
}

// Turns authored ground layers into field items whose sort tile is the ridge (highest) row.
export function resolveGroundLayers(
  layers: readonly LayerSpec[] | undefined,
  metrics: GridMetrics | undefined,
  canvasW: number
): PlacedItem[] {
  if (!layers?.length || !metrics || metrics.rowHeights.length < 1) return [];

  const h0 = horizonRow(metrics.rowHeights);
  const lastRow = metrics.rowHeights.length - 1;
  // Resolve zones first so puff layers can refer to them regardless of painter order.
  const zones = new Map<string, ResolvedRippleZone>();
  for (const layer of layers) for (const zone of layer.rippleZones ?? []) {
    if (zones.has(zone.id)) throw new Error(`Duplicate ripple zone "${zone.id}"`);
    zones.set(zone.id, {
      id: zone.id,
      path: resolvePoints(zone.path, canvasW, h0),
      lines: Math.max(2, Math.min(12, Math.round(zone.lines ?? 5))),
      period: Math.max(0.5, zone.period ?? 18),
      splashSec: Math.max(0.05, zone.splashSec ?? 1),
      topAlpha: Math.max(0, Math.min(1, zone.topAlpha ?? 0.12)),
      lengthPeriod: Math.max(0.5, zone.lengthPeriod ?? (zone.period ?? 18) * 1.4),
      width: Math.max(0.01, zone.width ?? 0.18),
      color: zone.color ?? RIPPLE_DEFAULTS.color,
      darkColor: zone.darkColor ?? RIPPLE_DEFAULTS.darkColor,
      alpha: Math.max(0, Math.min(1, zone.alpha ?? 0.35)),
      seed: zone.seed ?? 0,
      debugFill: zone.debugFill,
    });
  }

  return layers.flatMap((layer) => {
    // A layer that only carries trees or animated effects needs no outline.
    const specPath = layer.path ?? [];
    const outlineFree =
      specPath.length === 0 &&
      (layer.forest !== undefined || (layer.rippleZones?.length ?? 0) > 0 || (layer.puffs?.length ?? 0) > 0 || (layer.blowingSnow?.length ?? 0) > 0 || (layer.haze?.length ?? 0) > 0);
    if (specPath.length < 3 && !outlineFree) return [];

    const path = resolvePoints(specPath, canvasW, h0);

    const ridge = path.length > 0 ? path.reduce((top, pt) => (pt.row < top.row ? pt : top), path[0]) : { x: 0, row: h0 };
    // Depth is read from row height, and sky rows grow taller going up, so a ridge above the horizon would
    // sort as near. It sorts at the horizon instead.
    const sortRow = layer.sortY !== undefined ? h0 + layer.sortY : Math.max(h0, ridge.row);
    const ridgeRow = Math.max(0, Math.min(lastRow, Math.floor(sortRow)));
    const payload: GroundLayerPayload = { id: layer.id, path, fill: layer.fill, darkFill: layer.darkFill, opacityCycle: layer.opacityCycle,
      cutout: layer.cutout ? resolvePoints(layer.cutout, canvasW, h0) : undefined,
      forest: layer.forest
        ? ("line" in layer.forest ? [layer.forest] : layer.forest)
            .map((forest) => resolveForest(forest, canvasW, h0))
        : undefined,
      rippleZones: layer.rippleZones?.map(zone => zones.get(zone.id)!),
      puffs: layer.puffs?.map((pf) => resolvePuff(pf, canvasW, h0, zones)),
      blowingSnow: layer.blowingSnow?.map((s) => resolveBlowingSnow(s, canvasW, h0)),
      haze: layer.haze?.map((haze) => ({ ...haze, center: { x: haze.center.x * canvasW, row: h0 + haze.center.y } })),
      shade: layer.shade !== false, fades: (layer.fade === undefined ? [] : Array.isArray(layer.fade) ? layer.fade : [layer.fade]).map((f) => resolveFade(f, canvasW, h0)),
      blur: layer.blur ?? 0,
      plump: layer.plump ?? 0,
      occlusion: layer.occlusion,
      castShadow: layer.castShadow
        ? { ...layer.castShadow, untilRow: layer.castShadow.untilY !== undefined ? h0 + layer.castShadow.untilY : undefined }
        : undefined,
      shadows: (layer.shadows ?? []).map((spot, i) => resolveShadow(spot, canvasW, h0, i)),
      streaks: (layer.streaks ?? []).map((streak) => ({
        path: streak.path ? resolvePoints(streak.path, canvasW, h0) : [],
        follow: streak.follow
          ? {
              ...streak.follow,
              edge: streak.follow.edge ?? "left",
              offset: Array.isArray(streak.follow.offset)
                ? [...streak.follow.offset].sort((a, b) => a.k - b.k)
                : (streak.follow.offset as number | undefined) ?? 0,
              shift: streak.follow.shift ?? 0,
              shiftX: streak.follow.shiftX ?? 0,
              shiftY: streak.follow.shiftY ?? 0,
            }
          : undefined,
        outline: streak.outline ? resolveOutlineStreak(streak.outline, specPath, canvasW, h0) : undefined,
        width: Math.max(0, streak.width ?? 3),
        overlap: Math.max(0, streak.overlap ?? 0.3),
        blur: Math.max(0, streak.blur ?? 0.4),
        falloff: Math.max(0, Math.min(1, streak.falloff ?? 0.8)),
        lineFade: Math.max(0, Math.min(1 - Math.max(0, Math.min(1, streak.falloff ?? 0.8)), streak.lineFade ?? 0)),
        strength: Math.max(0, Math.min(1, streak.strength ?? 0.25)),
        opacity: streak.opacity?.length ? [...streak.opacity].sort((a, b) => a.k - b.k) : undefined,
        cross: Math.max(0, Math.min(1, streak.cross ?? 0)),
        crossWith: streak.crossWith,
        crossDepth: Math.max(0, streak.crossDepth ?? 3),
        color: streak.color,
        darkColor: streak.darkColor,
      })),
      drops: (layer.drops ?? []).map((drop) => ({
        path: resolvePoints(drop.path, canvasW, h0),
        reach: drop.reach ?? 0,
        profile: drop.profile?.length
          ? [...drop.profile]
              .sort((a, b) => a.k - b.k)
              .map((s) => ({ k: s.k, reach: s.reach ?? drop.reach ?? 0, strength: s.strength ?? drop.strength ?? 0.5 }))
          : undefined,
        strength: drop.strength ?? 0.5,
        blur: drop.blur ?? 0.004,
        color: drop.color,
        darkColor: drop.darkColor,
      })),
    };

    const item: PlacedItem = {
      id: `groundLayer|${layer.id}`,
      shape: "groundLayer" as const,
      x: ridge.x,
      y: metrics.rowOffsetY[ridgeRow] ?? 0,
      footprint: { r0: ridgeRow, c0: 0, w: 1, h: 1 },
      payload,
      sortBias: -1 + (layer.order ?? 0) * 0.01,
    };
    if (!layer.dropsPass || !payload.drops.length) return [item];
    const dropRow = Math.max(0, Math.min(lastRow, Math.floor(h0 + layer.dropsPass.sortY)));
    const drops: GroundLayerPayload = {
      ...payload, id: `${payload.id}-drops`, dropOnly: true,
      forest: undefined, rippleZones: undefined, puffs: undefined, blowingSnow: undefined, haze: undefined,
      shadows: [], streaks: [], occlusion: undefined, castShadow: undefined, shade: false, plump: 0,
    };
    payload.drops = [];
    return [{
      ...item,
      id: `groundLayer|${drops.id}`,
      y: metrics.rowOffsetY[dropRow] ?? 0,
      footprint: { ...item.footprint, r0: dropRow },
      payload: drops,
      sortBias: -1 + layer.dropsPass.order * 0.01,
    }, item];
  });
}

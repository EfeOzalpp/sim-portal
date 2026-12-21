# scene-canvas folder tree

```txt
scene-canvas/
├── bg-shapes/
│   ├── clouds.ts
│   ├── flat-cloud.ts
│   ├── index.ts
│   ├── mountains.ts
│   ├── trail.ts
│   └── types.ts
├── grid-layout/
│   ├── buildGrid.ts
│   ├── coords.ts
│   ├── forbidden.ts
│   ├── gridMetrics.ts
│   ├── horizonRowHeights.ts
│   ├── index.ts
│   ├── occupancy.ts
│   ├── resolveCols.ts
│   ├── uiPlacement.ts
│   └── viewportCoords.ts
├── ground-shapes/
│   ├── forest/
│   │   ├── variants/
│   │   │   ├── far.ts
│   │   │   ├── mid-2.ts
│   │   │   ├── mid-3-slim.ts
│   │   │   ├── mid-3-small.ts
│   │   │   ├── mid-3.ts
│   │   │   ├── mid-4.ts
│   │   │   ├── mid-small.ts
│   │   │   └── mid.ts
│   │   ├── buried-canopy.ts
│   │   ├── draw-snow.ts
│   │   ├── draw-tier.ts
│   │   ├── draw-tree.ts
│   │   ├── draw-trunk.ts
│   │   ├── grounding.ts
│   │   ├── index.ts
│   │   ├── jitter.ts
│   │   ├── README.md
│   │   └── variants.ts
│   ├── shared/
│   │   ├── burst-timing.ts
│   │   ├── geometry.ts
│   │   ├── noise.ts
│   │   ├── offscreen.ts
│   │   ├── opacity-cycle.ts
│   │   ├── osc.ts
│   │   └── soft-edges.ts
│   ├── tree/
│   │   ├── variants/
│   │   │   ├── straight-2.ts
│   │   │   └── straight.ts
│   │   ├── draw.ts
│   │   ├── geometry.ts
│   │   ├── index.ts
│   │   ├── lone-tree.ts
│   │   ├── resolve.ts
│   │   ├── skeleton-variants.ts
│   │   ├── skeleton.ts
│   │   ├── snow-caps.ts
│   │   └── types.ts
│   ├── blowing-snow.ts
│   ├── draw.ts
│   ├── fade.ts
│   ├── haze.ts
│   ├── index.ts
│   ├── outer-shadows.ts
│   ├── outline-shadow.ts
│   ├── puff-motion.ts
│   ├── puffs.ts
│   ├── ragged-edge.ts
│   ├── resolve.ts
│   ├── ripple-zone-geometry.ts
│   ├── ripple-zone-timing.ts
│   ├── ripple-zones.ts
│   ├── shadow-texture.ts
│   ├── surface-shading.ts
│   ├── types.ts
│   └── water-path.ts
├── hooks/
│   ├── signals/
│   │   ├── index.ts
│   │   └── types.ts
│   ├── sceneFieldSignature.ts
│   ├── useCanvasEngine.ts
│   ├── useCanvasLogicalSize.ts
│   ├── useCanvasPointerHit.ts
│   ├── useDocumentDarkMode.ts
│   ├── useSceneField.ts
│   └── useViewportKey.ts
├── modifiers/
│   ├── color-modifiers/
│   │   ├── blend.ts
│   │   ├── canvas.ts
│   │   ├── colorspace.ts
│   │   ├── effects.ts
│   │   ├── fog.ts
│   │   ├── gradient.ts
│   │   ├── index.ts
│   │   ├── stops.ts
│   │   ├── style.ts
│   │   └── utils.ts
│   ├── global-event-driven/
│   │   ├── appear.ts
│   │   ├── apply.ts
│   │   ├── hover.ts
│   │   └── select.ts
│   ├── lighting/
│   │   └── index.ts
│   ├── particles/
│   │   ├── perspective/
│   │   │   ├── index.ts
│   │   │   ├── particlePerspective.ts
│   │   │   └── rowHeightBuckets.ts
│   │   ├── index.ts
│   │   ├── particle-1.ts
│   │   ├── particle-2.ts
│   │   ├── store.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── projection/
│   │   └── index.ts
│   ├── shape-modifiers/
│   │   ├── displacement.ts
│   │   ├── fit.ts
│   │   ├── index.ts
│   │   ├── lobes.ts
│   │   ├── path.ts
│   │   ├── random.ts
│   │   ├── ranges.ts
│   │   ├── transformMath.ts
│   │   └── types.ts
│   ├── index.ts
│   └── render-pass.ts
├── multi-canvas-setup/
│   └── hostDefs.ts
├── runtime/
│   ├── debug/
│   │   ├── depthMaskStats.ts
│   │   ├── diagnostics.ts
│   │   ├── farShapeCacheStats.ts
│   │   ├── flags.ts
│   │   ├── gridOverlay.ts
│   │   └── index.ts
│   ├── engine/
│   │   ├── field.ts
│   │   ├── itemLifecycle.ts
│   │   ├── loop.ts
│   │   ├── runtimeSceneVariants.ts
│   │   ├── sceneSurfaceLifecycle.ts
│   │   ├── scheduler.ts
│   │   ├── state.ts
│   │   └── types.ts
│   ├── geometry/
│   │   ├── bounds.ts
│   │   ├── gridCache.ts
│   │   └── padding.ts
│   ├── p/
│   │   ├── canvasMeta.ts
│   │   └── makeP.ts
│   ├── platform/
│   │   ├── mount.ts
│   │   ├── resize.ts
│   │   └── viewport.ts
│   ├── render/
│   │   ├── cache/
│   │   │   └── offscreenCache.ts
│   │   ├── cache-policy/
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   ├── passes/
│   │   │   ├── ambient-particles/
│   │   │   │   ├── ambientParticles.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── lensSnowSpacing.ts
│   │   │   │   └── snowfall.ts
│   │   │   ├── atmosphere/
│   │   │   │   ├── cache.ts
│   │   │   │   ├── fog.ts
│   │   │   │   ├── index.ts
│   │   │   │   └── stars.ts
│   │   │   ├── background/
│   │   │   │   ├── anchors.ts
│   │   │   │   ├── background.ts
│   │   │   │   ├── cache.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── shapesCache.ts
│   │   │   │   └── surface.ts
│   │   │   ├── depth/
│   │   │   │   ├── index.ts
│   │   │   │   ├── shapeDepthOverlay.ts
│   │   │   │   └── shapeDepthStyle.ts
│   │   │   ├── foliage/
│   │   │   │   ├── cache.ts
│   │   │   │   ├── foliage.ts
│   │   │   │   └── index.ts
│   │   │   ├── light/
│   │   │   │   ├── cache.ts
│   │   │   │   ├── environmentLight.ts
│   │   │   │   ├── index.ts
│   │   │   │   └── rowLight.ts
│   │   │   ├── shape/
│   │   │   │   ├── cache/
│   │   │   │   │   ├── bitmapKeys.ts
│   │   │   │   │   ├── farShapeBitmap.ts
│   │   │   │   │   └── policy.ts
│   │   │   │   ├── frameOptions.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── itemOrder.ts
│   │   │   │   ├── items.ts
│   │   │   │   ├── palette.ts
│   │   │   │   └── shapeRenderCache.ts
│   │   │   └── shared/
│   │   │       ├── color.ts
│   │   │       └── horizon.ts
│   │   └── surface.ts
│   ├── shape-adapter/
│   │   ├── draw.ts
│   │   ├── options.ts
│   │   ├── registry.ts
│   │   └── types.ts
│   ├── util/
│   │   ├── easing.ts
│   │   └── transform.ts
│   └── index.ts
├── scene-logic/
│   ├── candidates.ts
│   ├── composeField.ts
│   ├── constraints.ts
│   ├── index.ts
│   ├── math.ts
│   ├── place.ts
│   ├── resolveAuthoredLightSource.ts
│   ├── resolveRuntimePlacements.ts
│   ├── scoring.ts
│   ├── shapeLightSource.ts
│   └── types.ts
├── scene-rules/
│   ├── ambient-particles/
│   │   ├── index.ts
│   │   └── types.ts
│   ├── backgrounds/
│   │   ├── index.ts
│   │   ├── sim.ts
│   │   └── types.ts
│   ├── canvas-padding/
│   │   ├── helpers.ts
│   │   ├── index.ts
│   │   ├── resolve.ts
│   │   ├── sim.ts
│   │   └── types.ts
│   ├── fog/
│   │   ├── index.ts
│   │   └── types.ts
│   ├── foliage/
│   │   ├── index.ts
│   │   └── types.ts
│   ├── placement-rules/
│   │   ├── effects/
│   │   │   └── sim.ts
│   │   ├── ground-shapes/
│   │   │   └── sim.ts
│   │   ├── trees/
│   │   │   └── sim.ts
│   │   ├── helpers.ts
│   │   ├── index.ts
│   │   ├── sim.ts
│   │   └── types.ts
│   ├── spotlight/
│   │   ├── slides/
│   │   │   └── index.ts
│   │   └── types.ts
│   ├── lookup.ts
│   ├── profile.ts
│   ├── registry.ts
│   ├── resolver.ts
│   ├── runtimePreset.ts
│   ├── shapeCatalog.ts
│   └── shapeFootprints.ts
├── shapes/
│   ├── index.ts
│   ├── options.ts
│   ├── sun.ts
│   ├── tree.ts
│   └── types.ts
├── shared/
│   ├── canvas.ts
│   ├── geometry.ts
│   ├── hash32.ts
│   ├── math.ts
│   ├── responsiveness.ts
│   └── sceneSizing.ts
├── validation/
│   ├── defineRuleSet.ts
│   ├── index.ts
│   ├── invariant.ts
│   └── validateSceneProfile.ts
├── EngineHost.tsx
└── README.md
```

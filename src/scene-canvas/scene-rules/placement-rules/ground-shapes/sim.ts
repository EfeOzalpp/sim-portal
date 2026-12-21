import type { LayerSpec } from '../../../ground-shapes/types';

// Two continuous background tiers, each extending beyond both viewport edges.
export const BACKGROUND_VERY_FAR_2: LayerSpec = {
  id: "background-very-far-2",
  sortY: 0,
  order: -3.2,
  plump: 0.2,
  path: [
    { x: -0.15, y: -6.6 },
    { x: 0.14, y: -6.8 },
    { x: 0.18, y: -6.9, round: 1 },
    { x: 0.26, y: -6.6 },
    { x: 0.5, y: -5.9 },
    { x: 0.64, y: -6.25 },
    { x: 0.85, y: -6.9 },
    { x: 0.94, y: -7.15, round: 1 },
    { x: 0.99, y: -7 },
    { x: 1.15, y: -6.8 },
    { x: 1.15, y: -3 },
    { x: -0.15, y: -3 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 94, g: 101, b: 144 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
    { path: [{ x: 0.83, y: -3 }, { x: 1.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

export const BACKGROUND_VERY_FAR: LayerSpec = {
  id: "background-very-far",
  sortY: 0,
  order: -3.1,
  plump: 0.2,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -7.6 },
    { x: 1.15, y: -7 },
    { x: 1.15, y: 0 },
  ],
  fill: { color: { r: 214, g: 224, b: 239 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 104, g: 114, b: 164 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
    { path: [{ x: 0.83, y: -3 }, { x: 1.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

// Fills the gap between the far left and far right; both cover its sides.
export const WATERFALL: LayerSpec = {
  id: "waterfall",
  sortY: 0,
  order: -3.05,
  plump: 0,
  shade: false,
  path: [
    { x: 0.5, y: -6.2 },
    { x: 0.536, y: -6.2 }, // far left tip
    { x: 0.572, y: -6.21 }, // far right tip
    { x: 0.6, y: -6.21 },
    { x: 0.6, y: 0 },
    { x: 0.5, y: 0 },
  ],
  fill: { color: { r: 215, g: 226, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0 },
  darkFill: { color: { r: 94, g: 99, b: 143 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
};

export const WATERFALL_2: LayerSpec = {
  id: "waterfall-2",
  sortY: 3,
  order: 0.5,
  plump: 0,
  shade: false,
  path: [
    // up
    { x: 0.5, y: 9 },
    { x: 0.42, y: 7.5 },
    
    // top 1
    { x: 0.455, y: 6.1, curve: { x: 0.42, y: 6.5 }, soft: 0, oscY: { seed: 1, min: -0.03, max: 0.072, sec: [1.5, 3], multiplier: 0, direction: "negative" }},
    { x: 0.46, y: 6.4, soft: 0 },
    { x: 0.479, y: 6.85, curve: { x: 0.48, y: 6.7 }, soft: 0.4 },

    // down 1
    { x: 0.486, y: 7.4, round: 0.8, oscY: { seed: 1, min: -0.045, max: 0.09, sec: [1.5, 3] }},
    { x: 0.514, y: 7.75, round: 0.8, oscY: { seed: 1, min: -0.075, max: 0.12, sec: [1.5, 3], delay: 0.5 }},

    // base
    { x: 0.536, y: 8.35, round: 0.2, oscY: { seed: 1, min: -0.03, max: 0.075, sec: [1.5, 3], delay: 1 } },
    { x: 0.5615, y: 8.15, round: 0.4, oscY: { seed: 1, min: -0.03, max: 0.12, sec: [1.5, 3], delay: 1.4 } },

    // up 2
    { x: 0.56, y: 7.6, curve: { x: 0.565, y: 8.1 }}, 
    { x: 0.56, y: 7, curve: { x: 0.574, y: 7.4 }},
    
    // top 2
    { x: 0.53, y: 6.3, curve: { x: 0.541, y: 6.4 }},
    { x: 0.52, y: 6.2, curve: { x: 0.526, y: 6.25 }},
    { x: 0.5, y: 6.55, curve: { x: 0.5, y: 6.05 }},

    // down
    { x: 0.496, y: 6.65 },
    { x: 0.49, y: 6.85, curve: { x: 0.491, y: 6.7 }},
    { x: 0.478, y: 6.85, curve: { x: 0.482, y: 6.4 }},

    // left path, bottom to top
    { x: 0.45, y: 5.95, curve: { x: 0.45, y: 6.21 }},
    { x: 0.429, y: 5.5, curve: { x: 0.46, y: 5.3 }},
    { x: 0.424, y: 4.58, curve: { x: 0.422, y: 5 }},

    // left edge upper
    // { x: 0.46, y: 7, curve: { x: 0.448, y: 6.5 }, distort: { amount: 0.1, waves: 3 }},
    { x: 0.55, y: 5.4, soft: 0 },
    
    // left edge for the hill
    { x: 0.561, y: 5.65, soft: 0 },
    { x: 0.55377, y: 6.12, curve: { x: 0.558, y: 5.9 }},
    { x: 0.55, y: 6.32, curve: { x: 0.545, y: 6.3 }, soft: 0.1 },

    // down 2
    { x: 0.57, y: 7.2, curve: { x: 0.56, y: 6.5 }, oscY: { seed: 2, min: -0.045, max: 0.09, sec: [1.5, 3] }},
    { x: 0.6, y: 8.1, curve: { x: 0.595, y: 7.7 }, oscY: { seed: 2, min: -0.075, max: 0.12, sec: [1.5, 3], delay: 0.5 }},
    { x: 0.62, y: 8.7, curve: { x: 0.599, y: 8.55 }, oscY: { seed: 2, min: -0.03, max: 0.075, sec: [1.5, 3], delay: 1 }},

    { x: 0.628, y: 8.8, oscY: { seed: 2, min: -0.03, max: 0.075, sec: [1.5, 3], delay: 1.2 }},
    { x: 0.651, y: 8.85, curve: { x: 0.637, y: 8.9 }, oscY: { seed: 2, min: -0.03, max: 0.075, sec: [1.5, 3], delay: 2 }},
    { x: 0.67, y: 9.1 },
    { x: 0.681, y: 8.74, curve: { x: 0.68, y: 8.82 }},
    { x: 0.705, y: 9 },
  ],
  fill: { color: { r: 214, g: 227, b: 248 }, shadow: { r: 125, g: 152, b: 208 }, shadowStrength: 0, alpha: 0.5 },
  darkFill: { color: { r: 32, g: 54, b: 90 }, topColor: { r: 60, g: 70, b: 110 }, shadow: { r: 3, g: 2, b: 70 }, shadowStrength: 0, alpha: 0.35 },
};

export const MIDDLE_ISLAND: LayerSpec = {
  id: "middle-island",
  sortY: 3,
  plump: { top: 1, bottom: 0 },
  fade: [
    { from: { x: 0.51, y: 7.5 }, to: { x: 0.51, y: 9 }, angle: 40 },
    { from: { x: 0.51, y: 8.3 }, to: { x: 0.51, y: 9.5 }, angle: -20 },
  ],
  path: [
    // start
    { x: 0.58, y: 9.2 },
    { x: 0.577, y: 8.4, distort: { amount: 0.4, waves: 2 }},
    { x: 0.562, y: 8.1, distort: { amount: 0.2, waves: 1 } },

    // up
    { x: 0.56, y: 7.6, curve: { x: 0.565, y: 8.1 }},
    { x: 0.56, y: 7, curve: { x: 0.574, y: 7.4 }},

    // top
    { x: 0.53, y: 6.3, curve: { x: 0.541, y: 6.4 }},
    { x: 0.52, y: 6.2, curve: { x: 0.526, y: 6.25 }},
    { x: 0.5, y: 6.55, curve: { x: 0.5, y: 6.05 }},

    // down
    { x: 0.496, y: 6.65 },
    { x: 0.49, y: 6.85, curve: { x: 0.491, y: 6.7 }},
    { x: 0.478, y: 6.85, curve: { x: 0.482, y: 6.4 }},
    { x: 0.46, y: 7.2, distort: { amount: 0.08, waves: 2 }},
    { x: 0.45, y: 8 },
    { x: 0.47, y: 9.5 },

    // base
    { x: 0.53, y: 9 },
    { x: 0.58, y: 9.2, distort: { amount: 0.2, waves: 2 }},
  ],
  fill: { color: { r: 233, g: 239, b: 249 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 146, g: 162, b: 201 }, topColor: { r: 136, g: 146, b: 191 }, shadow: { r: 3, g: 2, b: 70 }, shadowStrength: 0.2 },
  shadows: [

    { path: [{ x: 0.492, y: 6.45 }, { x: 0.6, y: 8.5, curve: { x: 0.53, y: 8.8 }}],
      profile: [{ k: 0.1, height: 3, blur: 0.2 }, { k: 0.2, height: 0.5, blur: 0.2 }, { k: 0.4, height: 8, blur: 0.2 }, { k: 1, height: 31, blur: 0.2 }],
      round: { start: 0.5, end: 1 }, strength: { start: 0.15, end: 0.3 }, exclude: 2 },
    
     // mask
    { path: [{ x: 0.48, y: 7.15 }, { x: 0.57, y: 7.95, curve: { x: 0.54, y: 8.75 } }], within: 0,
      profile: [{ k: 0, height: 3, blur: 0.2 }, { k: 0.4, height: 4, blur: 0.2 }, { k: 1, height: 5, blur: 3 }],
      round: 1, strength: 0 },

     // shadow underwater 
    { path: [{ x: 0.468, y: 6.7 }, { x: 0.5, y: 7.9, curve: { x: 0.465, y: 7.5 }}, { x: 0.65, y: 7.2, curve: { x: 0.55, y: 9.5 }}], 
      profile: [{ k: 0, height: 6, blur: 0.2 }, { k: 0.4, height: 8, blur: 0.2 }, { k: 0.6, height: 10, blur: 0.2 }, { k: 0.8, height: 10, blur: 0.2 }, { k: 1, height: 3, blur: 0.2 }],
      round: 1, strength: { start: 0.25, end: 0.4 } },
    
    { path: [{ x: 0.45, y: 8.5 }, { x: 0.6, y: 7.8, curve: { x: 0.55, y: 9 }}], within: 2,
      profile: [{ k: 0, height: 8, blur: 3 }, { k: 1, height: 4, blur: 0.2 }],
      round: 1, strength: 0.2 },

    // shadow underwater 2
    { path: [{ x: 0.44, y: 7 }, { x: 0.6, y: 11, curve: { x: 0.5, y: 9 }}], 
      profile: [{ k: 0, height: 6, blur: 0.2 }, { k: 1, height: 8, blur: 0.2 }],
      round: 1, strength: 0.4, exclude: 2 },

  ],
  drops: [
    {
      path: [
        { x: 0.5, y: 6.55 },
        { x: 0.496, y: 6.65 },
        { x: 0.49, y: 6.85, curve: { x: 0.491, y: 6.7 } },
        { x: 0.486, y: 7.45, curve: { x: 0.47, y: 6.6 } },
        { x: 0.51, y: 7.75, curve: { x: 0.5, y: 7.7 } },
        { x: 0.52, y: 8, curve: { x: 0.52, y: 7.9 } },
        { x: 0.562, y: 8.1, curve: { x: 0.535, y: 8.5 } },
      ],
      profile: [{ k: 0, reach: 0.06, strength: 0.4 }, { k: 0.6, reach: 0.09, strength: 0.4 }, { k: 1, reach: 0.12, strength: 0.4 }],
      blur: 0.004,
      color: { r: 125, g: 152, b: 208 }, darkColor: { r: 3, g: 2, b: 70 },
    },
  ],
  streaks: [
    { follow: { shadow: 0, edge: "left", offset: [{ k: 0, value: 0.5 }, { k: 1, value: 3 }] },
      width: 1, blur: 1, strength: 0.6, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.2, value: 1 }, { k: 0.85, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
};

// left side
export const BACK_FAR_LEFT_MID: LayerSpec = {
  id: "back-far-left-mid",
  sortY: 0,
  order: -3.1,
  plump: 0.1,
  path: [
    { x: -1, y: 0 },
    { x: 0, y: -8.2 },
    { x: 0.6, y: -7.4 },
    { x: 0.65, y: -7.6, round: 1 },
    { x: 0.7, y: -6 },
    { x: 0.7, y: 0 },
  ],
  fill: { color: { r: 219, g: 228, b: 242 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 109, g: 120, b: 168 }, topColor: { r: 99, g: 110, b: 159 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.4, y: -6.5 }, { x: -1, y: -6 }],
      profile: [{ k: 0, height: 14, blur: 0 }, { k: 1, height: 14, blur: 0 }], strength: 0 },
  ],
};

export const LEFT_HILL_2: LayerSpec = {
  id: "left-hill-2",
  sortY: 0,
  order: -3.05,
  plump: 0.1,
  path: [
    { x: -0.15, y: -8 },
    // { x: 0.15, y: -8.2 },
    { x: 0.22, y: -8, curve: { x: 0.18, y: -8.5 }},
    { x: 0.78, y: -6, curve: { x: 0.4, y: -7 }},
    { x: 1.05, y: -6 },
    { x: 1.05, y: 0 },
    { x: -0.15, y: 0 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 138, b: 184 }, topColor: { r: 115, g: 127, b: 172 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
};

export const LEFT_HILL_SECOND: LayerSpec = {
  id: "left-hill-second",
  sortY: 0,
  order: -2.9,
  plump: 0.1,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -7.8 },
    { x: 0.225, y: -7.6, curve: { x: 0.24, y: -8.6 }},
    { x: 0.227, y: -7.2 },
    { x: 0.23, y: -6.85 },
    { x: 0.22, y: 0 },
  ],
  shadows: [
    { path: [{ x: 0.26, y: -7 }, { x: 0.1, y: -6, curve: { x: 0.08, y: -6 } }],
      profile: [{ k: 0, height: 10, blur: 0.2 }, { k: 0.4, height: 16, blur: 0.2 }, { k: 0.6, height: 14, blur: 0.2 }, { k: 1, height: 18, blur: 0.2 }], strength: 0.07 },

    { path: [{ x: 0.22, y: -10 }, { x: 0.13, y: -4 }], within: 0, grow: false,
      profile: [{ k: 0, height: 16, blur: 1 }, { k: 0.9, height: 16, blur: 1 }], strength: 0.05 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 135, b: 182 }, topColor: { r: 114, g: 125, b: 172 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
};

export const BACK_FAR_LEFT: LayerSpec = {
  id: "back-far-left",
  fade: { from: { x: 0.36, y: -4 }, to: { x: 0.32, y: -4 }, strength: 1 },
  sortY: 0,
  order: -3,
  plump: 0.05,
  path: [
    { x: -0.3, y: -8 },
    { x: 0.1, y: -6.5 },
    { x: 0.2, y: -7 },
    { x: 0.42, y: -6.4 },
    { x: 0.536, y: -6.2 },
    { x: 0.539, y: -5.4, round: 0.2 },
    { x: 0.54, y: -4.2 },
    { x: 0.537, y: 0 },
    { x: -0.3, y: 0 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.6, y: -5.4 }, { x: -0.4, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 3}, { k: 1, height: 14, blur: 3 }], strength: 0.08 },

    { path: [{ x: 0.5, y: 4 }, { x: 0.5, y: -8 }], within: 0, grow: false, 
      profile: [{ k: 0, height: 20, blur: 4 }, { k: 1, height: 16, blur: 4 }], strength: 0 },
  ],
};

export const BACK_FAR_LEFT_SHORE_PATCH: LayerSpec = {
  id: "back-far-left-shore-patch",
  sortY: 0,
  order: -2.875,
  plump: 0,
  path: [
    { x: -0.15, y: -5 },
    { x: 0.18, y: -6.2 },
    { x: 0.2, y: -6.4 },
    { x: 0.23, y: -6.85, curve: { x: 0.21, y: -7 }},
    { x: 0.35, y: -6.55 },
    { x: 0.35, y: 0 },
    { x: -0.15, y: 0 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, topDepth: 15, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 148, g: 165, b: 218 }, topColor: { r: 119, g: 129, b: 177 }, topDepth: 15, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  drops: [
    {
      path: [
        { x: 0.346, y: 2.4 },
        { x: -0.054, y: 2.4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.22,
      blur: 0.005,
    },
  ],
};

export const BACK_FAR_LEFT_HILL: LayerSpec = {
  id: "back-far-left-hill",
  sortY: 0,
  order: -2.85,
  plump: 0.05,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -9.2 },
    { x: 0.13, y: -8.2 },
    { x: 0.15, y: -7.8, curve: { x: 0.165, y: -8.1 }},
    { x: 0.14, y: -6.7 },
    { x: 0.152, y: -6, round: 0.4 },
    { x: 0.146, y: -5.2, round: 0.6 },
    { x: 0.15, y: 0 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 135, b: 182 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.2, y: -6.15 }, { x: -0.2, y: -7, curve: { x: 0, y: -6 }}],
      profile: [{ k: 0, height: 25, blur: 0.2 }, { k: 0.3, height: 18, blur: 0.2 }, { k: 0.4, height: 28, blur: 0.2 }, { k: 1, height: 16, blur: 0.2 }], strength: 0.13 },
    
    { path: [{ x: 0.09, y: -8.5 }, { x: 0.04, y: -6.4, curve: { x: -0.05, y: -5 }}], within: 0, grow: false,
    profile: [{ k: 0, height: 9, blur: 2 }, { k: 1, height: 16, blur: 4 }], strength: 0.12 },

    { path: [{ x: 0.2, y: -6 }, { x: 0.1, y: -3 }], within: 0, grow: false,
    profile: [{ k: 0, height: 10, blur: 0.6 }, { k: 1, height: 12, blur: 1 }], strength: 0.02 },
    
    { path: [{ x: 0.17, y: -8.5 }, { x: 0, y: 2, curve: { x: 0.008, y: -2 } }], within: 0, grow: false,
    profile: [{ k: 0, height: 8, blur: 1 }, { k: 1, height: 14, blur: 4 }], strength: 0.08 },

    // Dirt patches
    { path: [{ x: 0, y: -2 }, { x: 0.03, y: -7 }], within: 0,
      profile: [{ k: 0, height: 16, blur: 0.2 }, { k: 0.5, height: 20, blur: 0.2 }, { k: 1, height: 14, blur: 0.2 } ], round: { start: 0.3, end: 0.4 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.25,
      ragged: { amount: 1, scale: 4, satellites: 1 },
      texture: { seed: 53, grain: 36, size: 0.6, density: 12, green: 0.1, angle: -25, stretch: 2.5, perspective: 0.6 } },

    { path: [{ x: 0.1, y: -9 }, { x: 0.05, y: -6 }], within: 0,
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 16, blur: 0.2 }, { k: 1, height: 12, blur: 0.2 } ], round: { start: 0.25, end: 0.4 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.25,
      ragged: { amount: 1, scale: 3, satellites: 1 },
      texture: { seed: 61, grain: 36, size: 0.6, density: 12, green: 0.1, angle: -35, stretch: 2.5, perspective: 0.6 } },
  ],
};

export const BACK_FAR_LEFT_SHORE: LayerSpec = {
  id: "back-far-left-shore",
  // fade: { to: { x: 0, y: -6 }, from: { x: 0, y: -5 }, angle: -8 },
  sortY: 0,
  order: -2.8,
  plump: { top: 0, bottom: 0.25 }, 
  path: [
    { x: -0.15, y: -4.5 }, 
    { x: 0.05, y: -5.2, round: 0.2, distort: { amount: 0.2, waves: 4 }, soft: 0.15 },
    { x: 0.1, y: -5, soft: 0.15 },
    { x: 0.23, y: -6.85, curve: { x: 0.17, y: -5 }, soft: 0.15 },
    { x: 0.35, y: -6.55 },
    { x: 0.52, y: -4.2, curve: { x: 0.46, y: -4.6 }},
    { x: 0.55, y: -3.6, curve: { x: 0.558, y: -3.92 }},
    { x: 0.545, y: 2.4, curve: { x: 0.545, y: 0 }, distort: { amount: 0.1, waves: 2 }},
    { x: 0.4, y: 4, distort: { amount: 0.2, waves: 7 }},
    { x: -0.015, y: 5 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 144, g: 155, b: 200 }, topColor: { r: 119, g: 130, b: 178 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.57, y: -2 }, { x: 0, y: 3, curve: { x: 0.6, y: 1 } }],
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 3, blur: 0.2 }, { k: 1, height: 8, blur: 2 }], strength: 0.18 },

    // Dirt patch
    { path: [{ x: 0.65, y: 1 }, { x: 0.45, y: -1 }], within: 0,
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 6, blur: 0.2 }, { k: 1, height: 12, blur: 0.2 } ], round: { start: 0.7, end: 0.7 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.55,
      ragged: { amount: 1, scale: 1.2, satellites: 1 },
      texture: { seed: 103, grain: 36, size: 0.2, density: 12, green: 0.4, angle: -25, stretch: 3, perspective: 0.6 } },
    ],
  drops: [
    {
      path: [
        { x: 0.545, y: 2.4 },
        { x: -0.015, y: 2.4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.22,
      blur: 0.005,
    },
  ],
};

export const BACK_MID_LEFT: LayerSpec = {
  id: "back-mid-left",
  fade: { side: "top", width: 0.35, angle: 0 },
  sortY: 0,
  order: -2,
  plump: { top: 0.05, bottom: 0.3 },
  path: [
    { x: -0.15, y: 2 },
    { x: -0.15, y: -5 },
    { x: 0.4, y: -5 },
    { x: 0.52, y: -4.2, curve: { x: 0.46, y: -4.6 }},
    { x: 0.55, y: -3.6, curve: { x: 0.558, y: -3.92 }},
    { x: 0.5, y: -0.5, curve: { x: 0.35, y: 1}},
    { x: 0.52, y: -1 },
    { x: 0.5264, y: 1, curve: { x: 0.5264, y: -1 }},
    { x: 0.525, y: 1.5, curve: { x: 0.5264, y: 1.5 }},
    { x: 0.529, y: 3.4, curve: { x: 0.524, y: 3 }},
    { x: 0.512, y: 4.05, curve: { x: 0.545, y: 3.8 }},
    { x: 0.5, y: 4, curve: { x: 0.494, y: 4.2 }},
    { x: 0.48, y: 4, distort: { amount: 0.1, waves: 1 } },
    { x: 0.45, y: 4.1, curve: { x: 0.4, y: 4.2 }},
    { x: 0, y: 2 },
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 142, g: 154, b: 198 }, topColor: { r: 139, g: 149, b: 194 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.2 },
  drops: [
    {
      path: [
        { x: 0.34, y: 4 },
        { x: 0.48, y: 4 },
        { x: 0.534, y: 3.6 },
      ],
      profile: [{ k: 0, reach: 0.1 }, { k: 0.5, reach: 0.04 }, { k: 1, reach: 0.1 }],
      strength: 0.2,
      blur: 0.007,
    },
  ],
  shadows: [
    { path: [{ x: 0.54, y: 1.8 }, { x: 0.43, y: 4.2, curve: { x: 0.5, y: 4.15 }}], 
      profile: [{ k: 0, height: 4.6, blur: 0.2 }, { k: 1, height: 0, blur: 0.2 }], strength: { start: 0.2, end: 0.3 }},
    
    { path: [{ x: 0.38, y: -1.3 }, { x: 0.25, y: 1.3 } ], 
      profile: [{ k: 0, height: 0, blur: 0.4 }, { k: 1, height: 3, blur: 0.2 }], strength: { start: 0.15, end: 0.25 }},

    // Dirt patch
    { path: [{ x: 0.52, y: 3.15 }, { x: 0.46, y: 4 }], within: 0,
      profile: [{ k: 0, height: 6, blur: 0.2 }, { k: 0.5, height: 8, blur: 0.2 }, { k: 1, height: 6, blur: 0.2 } ], round: { start: 0.7, end: 0.7 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.35,
      ragged: { amount: 1, scale: 2, satellites: 1 },
      texture: { seed: 71, grain: 36, size: 0.6, density: 12, green: 0.1, angle: -25, stretch: 2, perspective: 0.6 } },
    ],
};

export const BACK_MID_LEFT_PATCH: LayerSpec = {
  id: "back-mid-left-patch",
  sortY: 0,
  order: -1.9,
  plump: 0.1,
  fade: [{ from: { x: 0.16, y: 2.7 }, to: { x: 0.16, y: 0 }, angle: -2 },
  { from: { x: 0.37, y: 2.8 }, to: { x: 0.37, y: 0 }, angle: 9 },
  { side: "left", width: 0.2 }],
    path: [
    { x: 0.2, y: 5 },
    { x: 0.2, y: -2 },
    { x: 0.4, y: -2.4 },
    { x: 0.44, y: 1.25 },
    { x: 0.46, y: 1 },
    { x: 0.47, y: 2.2 },
    { x: 0.478, y: 3.7, curve: {x: 0.53, y: 2.5} },
    { x: 0.464, y: 4, soft: 0.1 },
    { x: 0.44, y: 4.6, curve: { x: 0.5, y: 4.7 }},
    { x: 0.3, y: 5, curve: { x: 0.3, y: 4.4 }},
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 139, g: 149, b: 197 }, topColor: { r: 130, g: 145, b: 188 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
  drops: [
    {
      path: [
        { x: 0.42, y: 3.6 },
        { x: 0.476, y: 4.5, curve: { x: 0.42, y: 3.6 } },
        { x: 0.3, y: 4.2, curve: { x: 0.4, y: 4.6 } },
      ],
      profile: [{ k: 0, reach: 0.04 }, { k: 0.6, reach: 0.06 }, { k: 1, reach: 0.08 }],
      strength: 0.1,
      blur: 0.004,
    },
  ],
};

export const LEFT_HILL_WATER_PATCH: LayerSpec = {
  id: "left-hill-water-patch",
  sortY: 0,
  order: -0.1,
  plump: 0,
  fade: [
    // river side, into the river
    { from: { x: 0.44, y: 5 }, to: { x: 0.475, y: 5 }, angle: 60 },
  ],
  path: [
    // bottom left
    { x: 0.4, y: 7 },
    // up
    { x: 0.4, y: 4.7 },

    // right top edge
    { x: 0.49, y: 5.6, distort: { amount: 0.05, waves: 2 }},

    // bottom edge - right
    { x: 0.54, y: 7, curve: { x: 0.54, y: 6.5 }},
  ],
  fill: { color: { r: 209, g: 219, b: 239 }, topColor: { r: 203, g: 214, b: 236 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 90, g: 101, b: 150 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
};

export const LEFT_HILL_FAR: LayerSpec = {
  id: "left-hill-far",
  fade: [  
  { from: { x: 0.16, y: -2 }, to: { x: 0.16, y: -6 } },
  { from: { x: 0.45, y: 3 }, to: { x: 0.45, y: -4 }, angle: 12 },
  { from: { x: 0.5, y: 4 }, to: { x: 0.5, y: 2 }, angle: 12 },
  // tip into the river, along the river side shadow
  { from: { x: 0.42, y: 6.9 }, to: { x: 0.455, y: 6.9 }, angle: 50 },
   // { from: { x: 0, y: 2 }, to: { x: 0, y: -3 }, angle: -3 },
  ],
  plump: { top: 0.3, bottom: 0.4 },
  path: [
    // start
    { x: -0.14, y: 14 },

    // up
    { x: -0.14, y: -6 },

    // top
    { x: 0.4, y: -6 },
    { x: 0.4, y: -1 },

    // down
    { x: 0.3, y: 2.2, curve: { x: 0.17, y: -1.6 }, soft: 0.1, distort: { amount: 0.015, waves: 4 }},
    { x: 0.415, y: 2.4, curve: { x: 0.35, y: 3 } },
    { x: 0.428, y: 3.7, curve: { x: 0.43, y: 2.6 }},
    { x: 0.426, y: 3.8, curve: { x: 0.428, y: 3.85 }},
    { x: 0.429, y: 5.5, curve: { x: 0.42, y: 5 }},

    // tip
    { x: 0.45, y: 5.95, curve: { x: 0.46, y: 5.3 }},
    { x: 0.49, y: 7, curve: { x: 0.448, y: 6.5 }, distort: { amount: 0.1, waves: 3 }},

    // base
    { x: -0.14, y: 9, round: 1 },
  ],
  drops: [
    {
      path: [
        { x: 0.429, y: 5 },
        { x: 0.3, y: 5.4, curve: { x: 0.36, y: 5.6 } },
        { x: 0.377, y: 6 }, 
      ],
      profile: [{ k: 0, reach: 0.07, strength: 0.26 }, { k: 0.5, reach: 0.18, strength: 0.32 }, { k: 1, reach: 0.1, strength: 0.4 }],
      blur: 0.004,
      color: { r: 125, g: 152, b: 208 }, darkColor: { r: 3, g: 2, b: 70 },
    },
  ],
  shadows: [
    // 1st shadow
    { path: [{ x: 0.45, y: 4.5 }, { x: 0.38, y: 5.4, curve: { x: 0.43, y: 4.6 } }, { x: 0.3, y: 5, curve: { x: 0.35, y: 6.2 }}, { x: 0.15, y: 7, curve:  { x: 0.17, y: 5.2 }}], 
      profile: [{ k: 0.15, height: 8, blur: 0.2 }, { k: 0.2, height: 12, blur: 0.2 }, { k: 0.5, height: 14, blur: 0.2 }, { k: 1, height: 8, blur: 0.2 }],
      strength: { start: 0.15, end: 0.3 } },

    { path: [{ x: 0.34, y: 3 }, { x: 0.34, y: 6 }], within: 0, grow: false,
      profile: [{ k: 0.2, height: 20, blur: 2 }, { k: 0.8, height: 18, blur: 0.2 }, { k: 1, height: 24, blur: 0.4 }], strength: 0 },

    // river side shadow  
    { path: [{ x: 0.47, y: 6.1 }, { x: 0.4, y: 8 }],
      profile: [{ k: 0, height: 6, blur: 0.2 }, { k: 0.3, height: 10, blur: 0.2 }, { k: 1, height: 6, blur: 0.4 }], strength: 0.2 },

    { path: [{ x: 0.47, y: 6.9 }, { x: 0.44, y: 6.9, curve: { x: 0.45, y: 6.4 }}], within: 2, grow: false,
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.3, height: 8, blur: 0.2 }, { k: 1, height: 6, blur: 0.2 }], strength: 0.12 },
 
    // Dirt patches
   /* { path: [{ x: 0.33, y: 5.1 }, { x: 0.2, y: 6.1, curve: { x: 0.3, y: 6 } }], within: 0,
      profile: [{ k: 0, height: 12, blur: 0.2 }, { k: 0.5, height: 14, blur: 0.2 }, { k: 1, height: 12, blur: 0.2 } ], round: { start: 0.3, end: 0.4 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.15,
      ragged: { amount: 1, scale: 3, satellites: 1 },
      texture: { seed: 23, grain: 36, size: 0.8, density: 12, green: 0.2, angle: -25, stretch: 2.2, perspective: 0.6 } }, */
    ],
  streaks: [
    { follow: { shadow: 0, edge: "right", offset: [{ k: 0, value: 2 }, { k: 0.5, value: 4 }, { k: 1, value: 8 }], shiftY: 0.5 },
      width: 1, blur: 0.8, strength: 0.22, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.1, value: 1 }, { k: 0.9, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 146, g: 158, b: 204 }, topColor: { r: 139, g: 149, b: 197 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.5 },
};

export const LEFT_HILL_PATCH: LayerSpec = {
  id: "left-hill-patch",
  fade: [
    { from: { x: 0.25, y: 4 }, to: { x: 0.25, y: 3.1 }, angle: 8 },
    { from: { x: 0.25, y: 3.4 }, to: { x: 0.25, y: 2.7 }, angle: -6 },
  ],
  sortY: 3,
  order: 0.7,
  plump: { top: 0.2, bottom: 0.8 },
  path: [
    // start, bottom left
    { x: 0, y: 7 },
    { x: 0, y: 2 },
    { x: 0.27, y: 3 },

    // up to the peak
    { x: 0.27, y: 3.55, soft: 0 },

    // down
    { x: 0.238, y: 4.5, curve: { x: 0.239, y: 3.7 }},
    { x: 0.28, y: 5.4, curve: { x: 0.24, y: 5.2 }},
    { x: 0.35, y: 5.5 },
    { x: 0.37, y: 5.7, curve: { x: 0.365, y: 5.5 }},

    // river side
    { x: 0.43, y: 6.4, curve: { x: 0.41, y: 6.4 }, distort: { amount: 0.1, waves: 1 }},
    { x: 0.47, y: 7.4, curve: { x: 0.47, y: 6.2 }},
    { x: 0.465, y: 7.6, curve: { x: 0.47, y: 7.5 }},

    // base, bottom right; closes back to the start
    { x: 0.7, y: 10, curve: { x: 0.45, y: 9 }},
  ],
  shadows: [
  { path: [{ x: 0.5, y: 7.7 }, { x: 0.45, y: 10, curve: { x: 0.45, y: 7.5 }}], 
    profile: [{ k: 0.15, height: 6, blur: 0.2 }, { k: 0.5, height: 5, blur: 0.2 }, { k: 1, height: 6, blur: 0.2 }],
    strength: { start: 0.15, end: 0.3 } },
  ],
  streaks: [
    // along the river side (path points 7 to 10)
    { outline: { from: 5, to: 12, offset: [{ k: 0, value: 4 }, { k: 1, value: 5 }], shiftY: 3, shiftX: -0.5 },
      width: 3, blur: 1, strength: 0.3, lineFade: 1, falloff: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.15, value: 1 }, { k: 0.85, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 156, g: 168, b: 216 }, topColor: { r: 150, g: 162, b: 204 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.2 },
};

export const LEFT_HILL_CLOSE: LayerSpec = {
  id: "left-hill-close",
  sortY: 3,
  order: 1,
  plump: 1,
  fade: [
    { from: { x: 0.25, y: 3 }, to: { x: 0.25, y: 0 }, angle: 2 },
    // notch edge only, just inside the outline
    { path: [{ x: 0.25, y: 3.5 }, { x: 0.35, y: 5 }], toward: "right", blur: 5 },
  ],
  blur: 0,
  path: [
    // start
    { x: -0.14, y: 14 },
    // up
    { x: -0.14, y: 2, soft: 1 },
    // top
    { x: 0.16, y: 2, soft: 1 },

    // notch, cut back into the hill
    { x: 0.305, y: 3.4, curve: { x: 0.24, y: 2.4 }, soft: 1 },
    { x: 0.245, y: 3.91, curve: { x: 0.26, y: 3.45 }},
    { x: 0.25, y: 5, curve: { x: 0.23, y: 4.6 }},

    // water edge, down toward the viewer; closes back to the start along the bottom
    { x: 0.33, y: 5.6, curve: {x: 0.27, y: 5.4 }, distort: { amount: 0.05, waves: 2 } },
    { x: 0.42, y: 6.6, round: 0.4 },
    { x: 0.48, y: 8.3, round: 0.8 },
    { x: 0.58, y: 9 },     
    { x: 0.66, y: 10 },
  ],
  // Wind-shaped ripples: long shallow creases, tapering at both ends, larger toward the viewer.
  shadows: [
    // { path: [{ x: 0, y: 7.65 }, { x: 0.38, y: 9.0, curve: { x: 0.4, y: 6 } }],
    //  profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.15 },
    // { path: [{ x: 0, y: 8.65 }, { x: 0.2, y: 10.0, curve: { x: 0.3, y: 8 } }],
    //  profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.25 },
    ],
  streaks: [
    // along the water edge (path points 5 to 10)
    { outline: { from: 3, to: 10, offset: [{ k: 0, value: 4 }, { k: 1, value: 0 }], shiftY: 6, shiftX: -3 },
      width: 4, blur: 2, strength: 0.4, lineFade: 1, falloff: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.5, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
  // Match the far hill's surface across this layer's top fade, keeping the cooler foreground base.
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 160, g: 177, b: 218 }, topColor: { r: 145, g: 155, b: 205 }, shadow: { r: 3, g: 2, b: 78 }, shadowStrength: 0.2  },
};


// right side
export const BACK_FAR_RIGHT: LayerSpec = {
  id: "back-far-right",
  sortY: 0,
  order: -3,
  plump: 0.05,
  path: [
    { x: 1.155, y: 0 },
    { x: 1.05, y: -6.5},
    { x: 0.8, y: -6 },
    { x: 0.61, y: -6.22 },
    { x: 0.572, y: -6.21 },  // tip
    { x: 0.58, y: -5, round: 0.4 },  // cliff
    { x: 0.583, y: -4 },
    { x: 0.585, y: 0 }, // base
    { x: 0.619, y: 1.5, curve: { x: 0.62, y: 0.8 }},
  ],
  drops: [
    {
      path: [
        { x: 0.585, y: 0 },
        { x: 1.15, y: 0 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.1,
      blur: 0.005,
    },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.565, y: -5 }, { x: 1.155, y: -2.8 }],
      profile: [{ k: 0, height: 20, blur: 0.2 }, { k: 1, height: 20, blur: 0.2 }], strength: 0.15 },
  ],
};

export const BACK_FAR_RIGHT_PATCH: LayerSpec = {
  id: "back-far-right-patch",
  sortY: 0,
  // fade: { to: { x: 0.64, y: 3 }, from: { x: 0.64, y: -2 }, angle: 65, strength: 1 },
  order: -2.9,
  plump: { top: 0.05, bottom: 0 },
  // fade: { side: "top", width: 0.25 },
  path: [
    { x: 0.62, y: -6.2 },
    { x: 0.583, y: -6.2 }, // tip
    { x: 0.604, y: -5.2, distort: { amount: 0.04, waves: 3 } },
    { x: 0.606, y: -4, distort: { amount: 0.04, waves: 3 } },
    { x: 0.62, y: -2, distort: { amount: 0.04, waves: 3 } },
    { x: 0.62, y: 1.5, distort: { amount: 0.03, waves: 4 } },
    { x: 0.75, y: 1.5 },
    { x: 0.8, y: 4 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.6, y: -6.5 }, { x: 0.68, y: 3 }],
    profile: [{ k: 0, height: 10, blur: 0.8 }, { k: 0.3, height: 14, blur: 0.8 }, { k: 0.7, height: 12, blur: 0.8 }, { k: 1, height: 14, blur: 1 } ], strength: { start: 0.15, end: 0.2 }},
  ],
  drops: [
    {
      path: [
        { x: 0.62, y: 1 },
        { x: 1.15, y: 4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.12,
      blur: 0.005,
    },
  ],
};

export const BACK_FAR_RIGHT_BANK: LayerSpec = {
  id: "back-far-right-bank",
  sortY: 0,
  order: -2.89,
  plump: 0.05,
  path: [
    { x: 1.15, y: 4 },
    { x: 0.68, y: -6.2 },
    { x: 0.61, y: -6.2 }, // tip
    { x: 0.625, y: -5.1, distort: { amount: 0.05, waves: 3 }},
    { x: 0.627, y: -3.5, distort: { amount: 0.05, waves: 3 }}, // clif stop
    { x: 0.65, y: 2.3, distort: { amount: 0.04, waves: 4 }},
    { x: 0.7, y: 2.3 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 125, g: 136, b: 184 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.4 },
  shadows: [
    { path: [{ x: 0.6, y: -7.5 }, { x: 1.05, y: 5 }],
    profile: [{ k: 0, height: 40, blur: 0.5 }, { k: 1, height: 40, blur: 0.5 } ], strength: 0.08 },

    // Dirt patch
    { path: [{ x: 0.643, y: -4.5 }, { x: 0.65, y: -3 }], within: 0,
      profile: [{ k: 0, height: 10, blur: 0.2 }, { k: 0.5, height: 12, blur: 0.2 }, { k: 1, height: 8, blur: 0.2 } ], round: { start: 0.7, end: 0.7 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.55,
      ragged: { amount: 1, scale: 1.2, satellites: 1 },
      texture: { seed: 109, grain: 36, size: 0.6, density: 12, green: 0.1, angle: 30, stretch: 2, perspective: 0.6 } },
  ],
};

export const BACK_FAR_RIGHT_PATCH_2: LayerSpec = {
  id: "back-far-right-patch-2",
  sortY: 0,
  order: -2.85,
  plump: 0.1,
  path: [
    { x: 1.15, y: 3.5 },
    { x: 1.15, y: 2 },
    { x: 0.668, y: -4.8 },
    { x: 0.674, y: -3.8, round: 0.2 },
    { x: 0.672, y: 1 },
    { x: 0.664, y: 3 },  
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 153, g: 164, b: 211 }, topColor: { r: 139, g: 149, b: 194 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.665, y: -5.05 }, { x: 0.8, y: 3.5 }],
    profile: [{ k: 0.12, height: 32, blur: 0.1 }, { k: 0.3, height: 20, blur: 0.1 }, { k: 0.32, height: 20, blur: 0.1 }, { k: 0.6, height: 6, blur: 0.1 }, { k: 1, height: 2, blur: 0.1 }], strength: 0.25 },
    
    { path: [{ x: 0.735, y: -3.3 }, { x: 0.726, y: 3.5 }], within: 0, grow: false,
    profile: [{ k: 0.1, height: 16, blur: 0.1 }, { k: 0.3, height: 16.5, blur: 0.1 },  { k: 1, height: 16, blur: 0.1 }], strength: 0.05 },
    
    { path: [{ x: 0.795, y: -4.6 }, { x: 0.78, y: 3.5 }], within: 0, grow: false,
    profile: [{ k: 0.6, height: 16, blur: 0.1 }, { k: 1, height: 16, blur: 0.1 }], strength: 0.04 },
      
    //water hill
    /* { path: [{ x: 0.6, y: 2.3 }, { x: 0.7, y: 5 }],
    profile: [{ k: 0.25, height: 6, blur: 0.2 }, { k: 0.4, height: 3, blur: 0.2 }], strength: 0.25 }, */

    // Dirt patch
    { path: [{ x: 0.66, y: -2.4 }, { x: 0.69, y: 1 }], within: 0,
      profile: [{ k: 0, height: 12, blur: 0.2 }, { k: 0.5, height: 16, blur: 0.2 }, { k: 1, height: 14, blur: 0.2 } ], round: { start: 0.7, end: 0.7 }, strength: 0.4,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.4,
      ragged: { amount: 0.4, scale: 2, satellites: 1 },
      texture: { seed: 83, grain: 36, size: 4, density: 12, green: 0.3, angle: 15, stretch: 2, perspective: 0.6 } },

    // Dirt patch on the water hill
    { path: [{ x: 0.6, y: 1.25 }, { x: 0.62, y: 4 }], within: 3,
      profile: [{ k: 0, height: 12, blur: 0.2 }, { k: 0.5, height: 15, blur: 0.2 }, { k: 1, height: 2, blur: 0.2 } ], round: { start: 0.7, end: 0.7 }, strength: 0.3,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.7,
      ragged: { amount: 1, scale: 2, satellites: 1 },
      texture: { seed: 97, grain: 36, size: 0.4, density: 12, green: 0.1, angle: 30, stretch: 2, perspective: 0.6 } },
  ],
  streaks: [
    { follow: { shadow: 0, edge: "right", offset: [{ k: 0, value: 3 }, { k: 0.3, value: 2.5 }, { k: 0.7, value: 1.5 }, { k: 1, value: 0.5 }], shiftY: 0.3, shiftX: 0.3 },
      width: 2, blur: 2, strength: 0.4, lineFade: 1, falloff: 0, cross: 0.2,
      opacity: [{ k: 0, value: 1 }, { k: 0.85, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },

    // water hill
    { follow: { shadow: 3, edge: "left", offset: [{ k: 0.1, value: 0.5 }, { k: 0.4, value: 2 }, { k: 1, value: 4 }], shiftY: -0.3 },
      width: 1, blur: 0.4, strength: 0.2, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.1, value: 1 }, { k: 0.85, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
};

export const BACK_FAR_RIGHT_SHORE: LayerSpec = {
  id: "back-far-right-shore",
  fade: { to: { x: 0.8, y: -9 }, from: { x: 0.8, y: -5 }, angle: 9 },
  sortY: 0,
  order: -2.8,
  plump: { top: 0, bottom: 0.5 }, 
  path: [
    { x: 1.15, y: 6 },
    { x: 1.15, y: -6 },
    { x: 0.92, y: -5.2, curve: { x: 1.1, y: -3 }},
    { x: 0.8, y: -6 }, 
    { x: 0.55, y: -6.69 },
    { x: 0.59, y: -6.23 }, //hill tip
    { x: 0.7, y: -5.85, curve: { x: 0.7, y: -5.8 }},
    { x: 0.67, y: -5.2, curve: { x: 0.85, y: -5.2 }}, // first dip
    { x: 0.7, y: -4, curve: { x: 0.66, y: -4.65 }},
    { x: 0.72, y: -3.2, curve: { x: 0.69, y: -3.6 }},
    { x: 0.75, y: -2.7, curve: { x: 0.75, y: -2.8 }},
    { x: 0.767, y: -0.5, curve: { x: 0.75, y: -1 } },
    { x: 0.6, y: 2.6, curve: { x: 0.7, y: 3 }},
    { x: 0.58, y: 4, curve: { x: 0.56, y: 3 }},
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 160, g: 171, b: 219 }, topColor: { r: 129, g: 140, b: 188 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  /* shadows: [
    { path: [{ x: 0.65, y: 1.8 }, { x: 1, y: 3.4 }],
    profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 3, blur: 0.2 }, { k: 1, height: 8, blur: 3 }], strength: 0.25 },
  ], */
  streaks: [
    { outline: { from: 6, to: 12, offset: [{ k: 0, value: 0 }, { k: 0.3, value: 0.5 }, { k: 0.85, value: 1 }, { k: 1, value: 3 }] },
      width: 0.8, blur: 1, strength: 1, lineFade: 1, falloff: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.1, value: 0.25 }, { k: 0.5, value: 0.4 }, { k: 0.8, value: 1 }, { k: 0.92, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
};

// Simple curling strip over the far right shore; edit the two sides independently.
export const BACK_FAR_RIGHT_SHORE_PATH: LayerSpec = {
  id: "back-far-right-shore-path",
  sortY: 0,
  order: -2.75,
  plump: 0.04,
  path: [
    { x: 0.65, y: -6.22 }, // narrow starting tip
    { x: 0.76, y: -5.6, round: 0.9 },
    { x: 0.72, y: -4.08, round: 0.95 }, // a longer, looser outside bend
    { x: 0.835, y: -3.22, round: 0.85 },
    { x: 0.99, y: -3.25, round: 0.9 }, // shallow hollow before the wider drift
    { x: 1.15, y: -2.83, round: 0.8 },
    { x: 1.5, y: -2.15 },
    { x: 1.5, y: -2.9 },
    { x: 1.18, y: -3.3, round: 0.9 },
    { x: 1.03, y: -3.75, round: 0.75 },
    { x: 0.94, y: -3.69, round: 0.95 }, // inside edge follows its own softer contour
    { x: 0.86, y: -4.33, round: 0.85 },
    { x: 0.78, y: -4.8, round: 1 },
    { x: 0.8, y: -5.75, round: 1 },
    { x: 0.7, y: -6.1, round: 0.7 },
  ],
  fill: { color: { r: 226, g: 234, b: 245 }, topColor: { r: 219, g: 229, b: 242 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.2 },
  darkFill: { color: { r: 141, g: 151, b: 192 }, topColor: { r: 126, g: 138, b: 183 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.1 },
};

export const RIGHT_HILL_FAR: LayerSpec = {
  id: "right-hill-far",
  fade: [
    { from: { x: 0.75, y: 2 }, to: { x: 0.75, y: -3 }, angle: 4 },
    // water side
    { path: [
      // left top to right bottom 
      { x: 0.53, y: 6.2 }, 
      { x: 0.53, y: 6.5 }, 
      { x: 0.572, y: 7.8, curve: { x: 0.56, y: 6.8 }}, 
      { x: 0.59, y: 8.8, curve: { x: 0.59, y: 8.2 }}, 
      { x: 0.63, y: 10.5 },
      { x: 0.68, y: 10.5, curve: { x: 0.64, y: 9 }}, 
      { x: 1, y: 12 }], 
      toward: "left", blur: 4.5 },
  ],
  plump: { top: 0.5, bottom: 1 },
  path: [
    // start
    { x: 1.05, y: 14 },
    { x: 1.05, y: -3 },

    // top
    { x: 0.8, y: -3 },

    { x: 0.75, y: 1.3 },
    { x: 0.67, y: 2.2, curve: { x: 0.72, y: 2.2 } },

    { x: 0.63, y: 2.5, curve: { x: 0.65, y: 2.2 } },
    
    { x: 0.59, y: 2.6, curve: { x: 0.6, y: 2.75 }},

    // down
    { x: 0.554, y: 3.84, curve: { x: 0.5485, y: 2.2 }},
    { x: 0.5552, y: 3.9 },

    { x: 0.554, y: 4.5 },
    { x: 0.55, y: 5.4, curve: { x: 0.555, y: 5.2 }},
    { x: 0.55, y: 5.5 },

    { x: 0.46, y: 6.4, distort: { amount: 0.1, waves: 2 } },

    // tongue
    { x: 0.53, y: 7.2, distort: { amount: 0.2, waves: 3 }},
    { x: 0.5633, y: 8, curve: { x: 0.56, y: 7.6 }},
    { x: 0.5625, y: 8.15 },
    { x: 0.6, y: 12 },
    { x: 0.7, y: 10 },

    // base
    { x: 0.72, y: 9.5 },
    { x: 1.2, y: 12 },
  ],
  fill: { color: { r: 230, g: 236, b: 247 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 150, g: 167, b: 208 }, topColor: { r: 145, g: 152, b: 204 }, shadow: { r: 3, g: 2, b: 70 }, shadowStrength: 0.3 },
  drops: [
    {
      path: [
        { x: 0.5495, y: 5.4 },
        { x: 0.565, y: 6.2, curve: { x: 0.565, y: 5.6 } },
        { x: 0.56, y: 6.5, curve: { x: 0.55, y: 6.2 } },
        { x: 0.58, y: 7.3 },
        { x: 0.673, y: 8.5, curve: { x: 0.65, y: 9 } },
        { x: 0.69, y: 8.6 },
        { x: 0.72, y: 9.5 },
      ],
      profile: [{ k: 0, reach: 0.07, strength: 0.24 }, { k: 0.2, reach: 0.01, strength: 0.26 }, { k: 0.3, reach: 0.02, strength: 0.3 }, { k: 1, reach: 0.3, strength: 0.4 }],
      blur: 0.004,
      color: { r: 125, g: 152, b: 208 }, darkColor: { r: 3, g: 2, b: 70 },
    },
  ],
  shadows: [
    // main shadow
    { path: [{ x: 0.5, y: 5.3 }, { x: 0.55, y: 12, curve: { x: 1.2, y: 9 }}],
      profile: [{ k: 0.1, height: 18, blur: 0.2 }, { k: 0.17, height: 9, blur: 0.2 }, { k: 0.25, height: 12, blur: 0.2 }, { k: 0.4, height: 20, blur: 0.2 }, { k: 0.6, height: 40, blur: 0.175 }, { k: 0.7, height: 52, blur: 0.15 }, { k: 1, height: 64, blur: 0.1 } ], 
      round: { start: 0.1}, strength: { start: 0.2, end: 0.3 }, exclude: [5, 2, 4]},

    // secondary hill shadow    
    { path: [{ x: 0.53, y: 4 }, { x: 0.62, y: 6.8, curve: { x: 0.57, y: 6.5 }}],
      profile: [{ k: 0, height: 9, blur: 2 }, { k: 1, height: 1, blur: 5 } ], round: { end: 1 }, strength: 0.2 },

    // underwater shadow
    { closed: true,
      path: [
        // top, right to left
        { x: 0.68, y: 8.75 },
        { x: 0.67, y: 8.95 },
        { x: 0.653, y: 8.76 },
        { x: 0.651, y: 8.78},

        { x: 0.628, y: 8.72, curve: { x: 0.641, y: 8.85 }},
        { x: 0.62, y: 8.62, curve: { x: 0.624, y: 8.7 }},

        { x: 0.605, y: 8.2, curve: { x: 0.605, y: 8.5 }},
        { x: 0.602, y: 7.95, curve: { x: 0.606, y: 8.05 }},
        { x: 0.575, y: 7.15, curve: { x: 0.59, y: 7.25 }, soft: 0.2 },
        
        // left
        { x: 0.554, y: 6.12, curve: { x: 0.57, y: 6.55 }, soft: 0.2 },
        { x: 0.562, y: 5.42, curve: { x: 0.563, y: 5.54 }, soft: 0.2 },
        { x: 0.551, y: 5.22, soft: 0 },
        
        { x: 0.3, y: 7, soft: 0 },

        // bottom
        { x: 0.52, y: 6.3 },
        { x: 0.58, y: 9.4 },
        { x: 0.8, y: 9.7 },
      ],
      blur: 0.3, strength: 0.3, exclude: 3 },

    // underwater shadow 2
    { closed: true,
      path: [
        // top, right to left
        { x: 0.68, y: 8.75 },
        { x: 0.67, y: 8.95 },
        { x: 0.653, y: 8.76 },
        { x: 0.651, y: 8.78},

        { x: 0.628, y: 8.72, curve: { x: 0.641, y: 8.85 }},
        { x: 0.62, y: 8.62, curve: { x: 0.624, y: 8.7 }},

        { x: 0.605, y: 8.2, curve: { x: 0.605, y: 8.5 }},
        { x: 0.602, y: 7.95, curve: { x: 0.606, y: 8.05 }},
        { x: 0.575, y: 7.15, curve: { x: 0.59, y: 7.25 }, soft: 0.2 },

        // left
        { x: 0.552, y: 6.12, curve: { x: 0.57, y: 6.55 }, soft: 0.2 },

        // bottom
        { x: 0.52, y: 6.7, distort: { amount: 0.2, waves: 2 }},
        { x: 0.58, y: 9.4 },
        { x: 0.8, y: 9.7 },
      ],
      blur: 0.3, strength: 0.3 },

    // detail mask shadow
    { closed: true, // its an outline path not a line path like others. 
      path: [
        // secondary hill extension 
        { x: 0.55, y: 6.2 },
        { x: 0.562, y: 5.55, soft: 0 },
        { x: 0.565, y: 4.8, distort: { amount: 0.1, waves: 2 }, soft: 0 },

        // left hill
        { x: 0.62, y: 5.5, curve: { x: 0.59, y: 5.5 }, soft: 0 },
        { x: 0.67, y: 6.6, curve: { x: 0.65, y: 6 }},
        { x: 0.73, y: 6.5 },

        // connection
        { x: 0.9, y: 12, curve: { x: 0.85, y: 6 }},
        { x: 0.681, y: 8.75 },
        { x: 0.683, y: 8.5 },

        // second hill top side
        { x: 0.662, y: 7.7, curve: { x: 0.69, y: 7.8 }},
        
        { x: 0.63, y: 7, curve: { x: 0.65, y: 7.6 }},

        { x: 0.6, y: 6, curve: { x: 0.65, y: 6.2 }},

        { x: 0.603, y: 7.5 },
        { x: 0.61, y: 8 },

        // bottom of secondary hill
        { x: 0.64, y: 8.6, curve: { x: 0.62, y: 8.4 }},
        { x: 0.688, y: 8.36, curve: { x: 0.67, y: 9 } },
      
        // down 
        { x: 0.68, y: 8.8 },
        { x: 0.67, y: 9 },
        { x: 0.653, y: 8.76 },
        { x: 0.651, y: 8.78},

        { x: 0.628, y: 8.72, curve: { x: 0.641, y: 8.85 }},
        { x: 0.62, y: 8.62, curve: { x: 0.624, y: 8.7 }},

        { x: 0.605, y: 8.2, curve: { x: 0.605, y: 8.5 }},
        { x: 0.602, y: 8, curve: { x: 0.606, y: 8.1 }},
        { x: 0.575, y: 7.2, curve: { x: 0.59, y: 7.4 }},
      ],
      blur: 0, strength: 0.2, exclude: 2 },

    // Snow mask for small hill
    { closed: true,
      path: [
        // bottom left
        { x: 0.5, y: 9 },

        // secondary hill extension
        { x: 0.562, y: 5.55, soft: 0 },
        { x: 0.565, y: 4.8, distort: { amount: 0.1, waves: 2 }, soft: 0 },
                
        // top curve
        { x: 0.563, y: 4.3, curve: { x: 0.563, y: 4.7 }, soft: 0 },
        { x: 0.58, y: 3.5, curve: { x: 0.565, y: 3.6 }, soft: 0 },

        { x: 1, y: 5 },
        { x: 1, y: 9 },
      ],
      blur: 0.2, strength: 0 },
    
    // small hill shadow
    { path: [{ x: 0.55, y: 3.2 }, { x: 0.686, y: 5.75, curve: { x: 0.65, y: 7.6 }}], intersection: [0, 5],
      profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.33, height: 4, blur: 2 }, { k: 0.66, height: 6, blur: 3 }, { k: 1, height: 0, blur: 1 }], round: 1, strength: 0,
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },

    // Streaks on the slab's face, kept inside the face shadow above (index 0).
    { path: [{ x: 0.75, y: 4  }, { x: 0.75, y: 10, curve: {x: 0.65, y: 7 }}], within: 0,
      profile: [{ k: 0.1, height: 24, blur: 2 }, { k: 0.3, height: 12, blur: 2 }, { k: 0.6, height: 16, blur: 2.5 }, { k: 1, height: 15, blur: 0.4 } ], round: { start: 0.15}, strength: 0, exclude: 5 },
    
    { path: [{ x: 0.92, y: 5.4 }, { x: 0.945, y: 12.5 }], within: 0,
      profile: [{ k: 0.2, height: 17, blur: 3 }, { k: 0.4, height: 21, blur: 1.5 }, { k: 0.6, height: 18, blur: 0.25 }, { k: 1, height: 27, blur: 3 } ], strength: 0, exclude: 5 },

    // Dirt patches
    { path: [{ x: 0.54, y: 4.5 }, { x: 0.61, y: 6.4, curve: { x: 0.58, y: 6.2 }}], within: 0,
      profile: [{ k: 0, height: 14, blur: 0.2 }, { k: 0.8, height: 10, blur: 0.2 }, { k: 1, height: 0, blur: 0.2 } ], round: { start: 0.3, end: 0.8 }, strength: 0, exclude: [5, 2],
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 48, b: 66 },
      haze: 0.15,
      ragged: { amount: 0.6, scale: 2.6, satellites: 1 },
      texture: { seed: 3, grain: 40, size: 1.2, density: 24, green: 0.1, angle: 35, stretch: 1.5, perspective: 0.6 } },
    
    { path: [{ x: 0.93, y: 5 }, { x: 0.98, y: 10 }], within: 0,
      profile: [{ k: 0, height: 16, blur: 0.2 }, { k: 0.3, height: 26, blur: 0.2 }, { k: 1, height: 12, blur: 0.2 } ], round: { start: 0.1, end: 0.4 }, strength: 0,
      color: { r: 150, g: 118, b: 96 }, darkColor: { r: 50, g: 52, b: 76 },
      haze: 0.3,
      ragged: { amount: 0.5, scale: 3.6, satellites: 2 },
      /* texture: { seed: 24, grain: 36, size: 1.4, density: 12, green: 0.2, angle: 15, stretch: 1.5, perspective: 0.6  } */},

    // underwater shadow 3
    { path: [{ x: 0.5, y: 5.5 }, { x: 0.565, y: 8 }],
      profile: [{ k: 0, height: 10, blur: 4 }, { k: 1, height: 10, blur: 4 }], round: 1, strength: 0.2, exclude: [3, 4] },
    ],

  streaks: [
    { follow: { shadow: 0, edge: "left", offset: [{ k: 0, value: 1 }, { k: 0.33, value: 3 }, { k: 0.66, value: 24 }] },
      width: 2, blur: 1, strength: 0, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 1 }, { k: 0.1, value: 1 }, { k: 0.15, value: 0 }, { k: 0.2, value: 0 }, { k: 0.3, value: 1 }, { k: 0.9, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },

    // along the detailed shadow's wave (index 4, points 0 to 4)
    { follow: { shadow: 4, from: 1, to: 6, offset: [{ k: 0, value: 0.5 }, { k: 1, value: 3 }] },
      width: 1.2, blur: 1, strength: 0.4, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.15, value: 1 }, { k: 0.9, value: 1 }, { k: 1, value: 1 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },

    // along the bottom of the secondary hill (index 4, points 8 to 11)
    { follow: { shadow: 4, from: 11, to: 14, offset: [{ k: 0, value: 1 }, { k: 1, value: 1 }] },
      width: 1.2, blur: 1.2, strength: 0.4, lineFade: 1, falloff: 0, cross: 0.3,
      opacity: [{ k: 0, value: 0 }, { k: 0.1, value: 1 }, { k: 0.9, value: 1 }, { k: 1, value: 0 }],
      color: { r: 90, g: 100, b: 140 }, darkColor: { r: 30, g: 41, b: 85 } },
  ],
};

export const RIGHT_HILL_CLOSE: LayerSpec = {
  // Close wedge on the right, in front of right-hill-far, pointing left onto its top.
  id: "right-hill-close",
  sortY: 4,
  plump: 0.2,
  fade: { from: { x: 0.905, y: 5.2 }, to: { x: 0.895, y: 6.3 } },
  path: [
    { x: 0.76, y: 4.7 },
    { x: 0.94, y: 1.2, curve: { x: 0.84, y: 4.3 }, distort: { amount: 0.04, waves: 4 }},
    { x: 1.09, y: 1, curve: { x: 1.01, y: 3.8 } },
    { x: 1.09, y: 9.5 },
    { x: 0.99, y: 7.6, curve: { x: 1.04, y: 8.6 } },
    { x: 0.76, y: 4.7, curve: { x: 0.88, y: 5.6 } },
  ],
  shadows: [
    { path: [{ x: 0.91, y: 5.5 }, { x: 1.26, y: 7, curve: { x: 1.04, y: 5} }],
    profile: [{ k: 0, height: 0, blur: 0.3 }, { k: 0.2, height: 12, blur: 0.3 }, { k: 1, height: 8, blur: 0.2 } ], strength: 0.2 },
  ],
  fill: { color: { r: 241, g: 250, b: 255 }, topColor: { r: 229, g: 237, b: 248 }, shadow: { r: 125, g: 152, b: 208 }, shadowStrength: 0.55 },
  darkFill: { color: { r: 150, g: 162, b: 208 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.3 },
};

export const RIGHT_HILL_CLOSE_2: LayerSpec = {
  id: "right-hill-close-2",
  fade: [
    { from: { x: 0.7, y: 5 }, to: { x: 0.7, y: 8 }},
    // right side, long horizontal fade
    { from: { x: 0.62, y: 4 }, to: { x: 0.76, y: 4 } },
  ],
  plump: 0.1,
  sortY: 3,
  path: [
    // start, bottom right
    { x: 1, y: 6.5 },

    // bottom
    { x: 0.67, y: 6.6 },

    // wave, up to the left tip
    { x: 0.62, y: 5.5, soft: 0 },
    { x: 0.565, y: 4.8, curve: { x: 0.59, y: 5.5 }, soft: 0 },

    // up
    { x: 0.563, y: 4.2, curve: { x: 0.562, y: 4.8 }, soft: 0 },
    { x: 0.586, y: 3.4, curve: { x: 0.565, y: 3.3 }, soft: 0 },

    // top, ending top right 
    { x: 0.7, y: 2.4, curve: { x: 0.6, y: 3.6 }},
    { x: 1, y: 2, curve: { x: 0.85, y: 4 }},
  ],
  fill: { color: { r: 241, g: 250, b: 255 }, topColor: { r: 229, g: 237, b: 248 }, shadow: { r: 125, g: 152, b: 208 }, shadowStrength: 0.55 },
  darkFill: { color: { r: 154, g: 165, b: 215 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
};

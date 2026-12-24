import { DEFAULT_LAMP_APPEARANCE, HOMEPAGE_LAMP_APPEARANCE } from "@/lib/lamp-settings";

// Switching materials leaves framing and motion untouched.
const obsidian = {
  ...DEFAULT_LAMP_APPEARANCE,
  MODEL_EMISSION: 0,
  REFRACTION_AMOUNT: 0.1,
  REFRACTION_DISPERSION: 0.005,
  REFRACTION_MIX: 0.7,
  REFRACTION_LAYER_GAP: 0.0066,
  BLOOM_SIZE: 3,
};

export const materials = {
  Mercury: HOMEPAGE_LAMP_APPEARANCE,
  Obsidian: obsidian,
  Prism: {
    ...obsidian,
    MODEL_BAND_STRENGTH: 0.4,
    MODEL_FRESNEL_STRENGTH: 1.7,
    REFRACTION_IOR: 1.17,
    REFRACTION_AMOUNT: 0.17,
    REFRACTION_DISPERSION: 0.19,
    REFRACTION_MIX: 0.95,
    REFRACTION_LAYER_GAP: 0.002,
    BLOOM_SIZE: 9,
  },
  Amber: {
    ...DEFAULT_LAMP_APPEARANCE,
    MODEL_EMISSION: 1.7,
    MODEL_LIGHT_HUE: 32,
    MODEL_LIGHT_DEPTH: 0.8,
    MODEL_LIGHT_REACH: 1.2,
    MODEL_LIGHT_STRENGTH: 1.4,
    MODEL_BAND_STRENGTH: 0.08,
    REFRACTION_IOR: 1.28,
    REFRACTION_AMOUNT: 0.065,
    REFRACTION_DISPERSION: 0.02,
    REFRACTION_MIX: 0.8,
    BLOOM_AMOUNT: 1.1,
    BLOOM_THRESHOLD: 0.52,
    BLOOM_SIZE: 16,
  },
};

export const framing = {
  SIZE: 135, POSITION_X: -3, POSITION_Y: 0,
  ROTATION_X: 0, ROTATION_Y: -24, ROTATION_Z: -27,
};
export const compositions = {
  Upright: { ...framing, SIZE: 100, POSITION_X: -7, ROTATION_Z: 0 },
  Diagonal: framing,
  Wide: { ...framing, ROTATION_Y: 0, ROTATION_Z: 90, POSITION_X: 0, SIZE: 115 },
};

export const motion = { IDLE_FPS: 15, POINTER_STRENGTH: 3, POINTER_DRAG: 1 };
export const defaults = { ...materials.Mercury, ...framing, ...motion };
export type Settings = typeof defaults;
type NumberKey = { [K in keyof Settings]: Settings[K] extends number ? K : never }[keyof Settings];
export type Slider = { key: NumberKey; label: string; min: number; max: number; step: number; unit?: string };

export const sliders = {
  Material: [
    { key: "REFRACTION_IOR", label: "Index of refraction", min: 1, max: 2.4, step: 0.01 },
    { key: "REFRACTION_AMOUNT", label: "Bend", min: 0, max: 0.3, step: 0.005 },
    { key: "REFRACTION_DISPERSION", label: "Dispersion", min: 0, max: 0.25, step: 0.005 },
    { key: "REFRACTION_MIX", label: "Glass mix", min: 0, max: 1, step: 0.01 },
    { key: "MODEL_REFLECTION_STRENGTH", label: "Reflection", min: 0, max: 3, step: 0.05 },
    { key: "BLOOM_AMOUNT", label: "Bloom", min: 0, max: 3, step: 0.05 },
  ],
  Frame: [
    { key: "SIZE", label: "Zoom", min: 10, max: 600, step: 1, unit: "%" },
    { key: "POSITION_X", label: "Position X", min: -100, max: 100, step: 1, unit: "%" },
    { key: "POSITION_Y", label: "Position Y", min: -100, max: 100, step: 1, unit: "%" },
    { key: "ROTATION_Z", label: "Rotation", min: -180, max: 180, step: 1, unit: "°" },
    { key: "ROTATION_X", label: "Tilt X", min: -180, max: 180, step: 1, unit: "°" },
    { key: "ROTATION_Y", label: "Tilt Y", min: -180, max: 180, step: 1, unit: "°" },
  ],
  Motion: [
    { key: "IDLE_FPS", label: "Idle speed", min: 0, max: 60, step: 1 },
    { key: "POINTER_STRENGTH", label: "Swipe strength", min: 0, max: 3, step: 0.05 },
    { key: "POINTER_DRAG", label: "Spin drag", min: 0.5, max: 8, step: 0.1 },
  ],
} satisfies Record<string, Slider[]>;

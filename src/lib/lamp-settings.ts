// Shared starting look for the homepage and the recording page.
export const DEFAULT_LAMP_APPEARANCE = {
  MODEL_EMISSION: 5,
  MODEL_LIGHT_STRENGTH: 2.1,
  MODEL_LIGHT_REACH: 0.3,
  MODEL_LIGHT_DEPTH: 1.5,
  MODEL_LIGHT_HUE: 238,
  MODEL_LIGHT_SATURATION: 1,
  MODEL_REFLECTION_STRENGTH: 0.1,
  MODEL_HIGHLIGHT_SHARPNESS: 11,
  MODEL_BAND_STRENGTH: 0.2,
  MODEL_FRESNEL_STRENGTH: 0.8,
  REFRACTION_ENABLED: true,
  REFRACTION_INTERMESH: true,
  REFRACTION_IOR: 1.04,
  REFRACTION_AMOUNT: 0.07,
  REFRACTION_DISPERSION: 0.045,
  REFRACTION_MIX: 0.65,
  REFRACTION_QUALITY: 1,
  REFRACTION_LAYER_GAP: 0.0037,
  BLOOM_AMOUNT: 2.65,
  BLOOM_THRESHOLD: 0.07,
  BLOOM_SIZE: 29,
};

export const HOMEPAGE_LAMP_APPEARANCE = {
  ...DEFAULT_LAMP_APPEARANCE,
};

export function lampMaterialProps(settings: typeof DEFAULT_LAMP_APPEARANCE) {
  return {
    bloomAmount: settings.BLOOM_AMOUNT,
    bloomThreshold: settings.BLOOM_THRESHOLD,
    refraction: {
      enabled: settings.REFRACTION_ENABLED, intermesh: settings.REFRACTION_INTERMESH,
      ior: settings.REFRACTION_IOR, amount: settings.REFRACTION_AMOUNT,
      dispersion: settings.REFRACTION_DISPERSION, mix: settings.REFRACTION_MIX,
      quality: settings.REFRACTION_QUALITY, layerGap: settings.REFRACTION_LAYER_GAP,
    },
    modelShader: {
      emission: settings.MODEL_EMISSION, lightStrength: settings.MODEL_LIGHT_STRENGTH,
      lightReach: settings.MODEL_LIGHT_REACH, lightDepth: settings.MODEL_LIGHT_DEPTH,
      lightHue: settings.MODEL_LIGHT_HUE, lightSaturation: settings.MODEL_LIGHT_SATURATION,
      reflectionStrength: settings.MODEL_REFLECTION_STRENGTH,
      highlightSharpness: settings.MODEL_HIGHLIGHT_SHARPNESS,
      bandStrength: settings.MODEL_BAND_STRENGTH, fresnelStrength: settings.MODEL_FRESNEL_STRENGTH,
    },
  };
}

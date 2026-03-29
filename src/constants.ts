import type {
  EffectParamsMap,
  EffectConfig,
  EffectParamSettings,
} from "@types";

export const EFFECT_PARAMS: Record<
  keyof EffectParamsMap,
  Record<keyof EffectConfig["params"], EffectParamSettings>
> = {
  brightness: { brightness: { min: -100, max: 100, step: 1 } },
  contrast: { contrast: { min: 0, max: 3, step: 0.1 } },
  monochrome: { threshold: { min: 0, max: 255, step: 1 } },
  blur_gaussian: {
    ksize: { min: 1, max: 31, step: 2 },
    sigmaX: { min: 0, max: 100, step: 1 },
    sigmaY: { min: 0, max: 100, step: 1 },
  },
  blur_bilateral: {
    ksize: { min: 1, max: 31, step: 2 },
    sigmaColor: { min: 0, max: 200, step: 1 },
    sigmaSpace: { min: 0, max: 200, step: 1 },
  },
} as const;

export const EFFECT_PARAM_DEFAULTS: Record<
  keyof EffectParamsMap,
  Record<keyof EffectConfig["params"], number>
> = {
  brightness: { brightness: 0 },
  contrast: { contrast: 1 },
  monochrome: { threshold: 128 },
  blur_gaussian: { ksize: 5, sigmaX: 0, sigmaY: 0 },
  blur_bilateral: { ksize: 9, sigmaColor: 75, sigmaSpace: 75 },
};

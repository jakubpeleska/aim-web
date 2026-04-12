import type { EffectParamsMap, EffectType, EffectParamSettings } from "@types";

export const EFFECT_PARAMS: Record<
  EffectType,
  Record<string, EffectParamSettings>
> = {
  brightness: { brightness: { type: "range", min: -100, max: 100, step: 1 } },
  contrast: { contrast: { type: "range", min: 0, max: 3, step: 0.1 } },
  monochrome: { threshold: { type: "range", min: 0, max: 255, step: 1 } },
  blur_gaussian: {
    ksize: { type: "range", min: 1, max: 101, step: 2 },
    sigmaX: { type: "range", min: 0, max: 100, step: 1 },
    sigmaY: { type: "range", min: 0, max: 100, step: 1 },
  },
  blur_bilateral: {
    ksize: { type: "range", min: 1, max: 101, step: 2 },
    sigmaColor: { type: "range", min: 0, max: 200, step: 1 },
    sigmaSpace: { type: "range", min: 0, max: 200, step: 1 },
  },
  sobel_grad: {
    ksize: { type: "range", min: 1, max: 7, step: 2 },
  },
  canny_edges: {
    threshold1: { type: "range", min: 0, max: 255, step: 1 },
    threshold2: { type: "range", min: 0, max: 255, step: 1 },
  },
  color_quantization: {
    colors: { type: "range", min: 2, max: 128, step: 1 },
  },
  color_invert: { empty: { type: "empty" } },
  dithering: {
    method: {
      type: "select",
      options: [
        { label: "Ordered (Bayer)", value: "ordered" },
        { label: "Floyd-Steinberg", value: "floyd_steinberg" },
        { label: "Random noise", value: "random" },
      ],
    },
  },
  dot_dithering: {
    cellSize: { type: "range", min: 2, max: 32, step: 1 },
    dotRadius: { type: "range", min: 1, max: 32, step: 1 },
    placement: {
      type: "select",
      options: [
        { label: "Center", value: "center" },
        { label: "Uniform scatter", value: "uniform" },
        { label: "Gaussian scatter", value: "normal" },
      ],
    },
  },
  comic_color: {
    show_points: {
      type: "select",
      options: [
        { label: "No", value: "no" },
        { label: "Yes", value: "yes" },
      ],
    },
    point_size: { type: "range", min: 1, max: 20, step: 1 },
    points: { type: "point_picker" },
  },
  thicken_lines: {
    diameter: { type: "range", min: 1, max: 20, step: 1 },
  },
  color_segmentation: {
    thresholds: { type: "threshold_array" },
    colors: { type: "color_array" },
  },
} as const;

export const EFFECT_PARAMS_DEFAULTS: EffectParamsMap = {
  brightness: { brightness: 0 },
  contrast: { contrast: 1 },
  monochrome: { threshold: 128 },
  blur_gaussian: { ksize: 5, sigmaX: 0, sigmaY: 0 },
  blur_bilateral: { ksize: 5, sigmaColor: 75, sigmaSpace: 75 },
  sobel_grad: { ksize: 3 },
  canny_edges: { threshold1: 100, threshold2: 200 },
  color_quantization: { colors: 8 },
  color_invert: { empty: undefined },
  dithering: { method: "ordered" },
  dot_dithering: { cellSize: 8, dotRadius: 3, placement: "center" },
  comic_color: { show_points: "no", point_size: 2, points: [] },
  thicken_lines: { diameter: 3 },
  color_segmentation: {
    thresholds: [85, 170], // 2 thresholds = 3 segments by default
    colors: [
      [0, 0, 255], // Blue (darkest)
      [0, 255, 0], // Green (mid)
      [255, 255, 255],
    ],
  },
} as const;

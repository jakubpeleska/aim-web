// Effect configuration types
export type EffectParamSettingsType =
  | "empty"
  | "select"
  | "range"
  | "point_picker"
  | "color"
  | "threshold_array"
  | "color_array";

export interface EffectParamEmptySettings {
  type: "empty";
}

export interface EffectParamRangeSettings {
  type: "range";
  min: number;
  max: number;
  step: number;
}

export interface EffectParamSelectSettings {
  type: "select";
  options: { label: string; value: string | number }[];
}

export interface EffectParamPointPickerSettings {
  type: "point_picker";
}

export interface EffectParamColorSettings {
  type: "color";
}

export interface EffectParamThresholdArraySettings {
  type: "threshold_array";
}

export interface EffectParamColorArraySettings {
  type: "color_array";
}

export type EffectParamSettings =
  | EffectParamEmptySettings
  | EffectParamRangeSettings
  | EffectParamSelectSettings
  | EffectParamPointPickerSettings
  | EffectParamColorSettings
  | EffectParamThresholdArraySettings
  | EffectParamColorArraySettings;

export interface BrightnessParams {
  brightness: number;
}

export interface ContrastParams {
  contrast: number;
}

export interface MonochromeParams {
  threshold: number;
}

export interface BlurGaussianParams {
  ksize: number;
  sigmaX: number;
  sigmaY: number;
}

export interface BlurBilateralParams {
  ksize: number;
  sigmaColor: number;
  sigmaSpace: number;
}

export interface SobelGradsParams {
  ksize: number;
}

export interface CannyEdgesParams {
  threshold1: number;
  threshold2: number;
}

export interface ColorQuantizationParams {
  colors: number;
}

export type ColorInvertParams = {
  empty: unknown;
};

export interface DitheringParams {
  method: string;
}

export interface DotDitheringParams {
  cellSize: number;
  dotRadius: number;
  placement: string;
}

export interface ComicColorPoint {
  x: number;
  y: number;
  color: [number, number, number]; // RGB
}

export interface ComicColorParams {
  show_points: string;
  point_size: number;
  points: ComicColorPoint[];
}

export interface ThickenLinesParams {
  diameter: number;
}

export interface ColorSegmentationParams {
  thresholds: number[]; // Array of threshold values (0-255)
  colors: [number, number, number][]; // Array of RGB colors (colors.length === thresholds.length + 1)
}

export type EffectParamsMap = {
  brightness: BrightnessParams;
  contrast: ContrastParams;
  monochrome: MonochromeParams;
  blur_gaussian: BlurGaussianParams;
  blur_bilateral: BlurBilateralParams;
  sobel_grad: SobelGradsParams;
  canny_edges: CannyEdgesParams;
  color_quantization: ColorQuantizationParams;
  color_invert: ColorInvertParams;
  dithering: DitheringParams;
  dot_dithering: DotDitheringParams;
  comic_color: ComicColorParams;
  thicken_lines: ThickenLinesParams;
  color_segmentation: ColorSegmentationParams;
};

export type EffectParamKey = keyof EffectParamsMap[EffectType];

export type EffectParamValue =
  EffectParamsMap[keyof EffectType][keyof EffectParamsMap[keyof EffectType]];

export type EffectType = keyof EffectParamsMap;

export interface EffectConfig<T extends EffectType = EffectType> {
  type: T;
  id: string;
  disabled: boolean;
  params: EffectParamsMap[T];
}

// Worker message types

export interface InitCanvasPayload {
  canvas: OffscreenCanvas;
}

export interface NewImagePayload {
  imageBitmap: ImageBitmap;
  encodedEffects: string;
}

export interface UpdateEffectsPayload {
  encodedEffects: string;
}

export interface SetBackendPayload {
  backend: "cpu" | "gpu";
}

export interface WorkerMessageMap {
  INIT_CANVAS: InitCanvasPayload;
  NEW_IMAGE: NewImagePayload;
  UPDATE_EFFECTS: UpdateEffectsPayload;
  SET_BACKEND: SetBackendPayload;
  EXPORT_IMAGE: undefined;
}

export type WorkerMessageType = keyof WorkerMessageMap;

export type WorkerMessage = {
  [K in keyof WorkerMessageMap]: {
    type: K;
    payload: WorkerMessageMap[K];
  };
}[keyof WorkerMessageMap];

// Worker response types

export type ReadyResponsePayload = undefined;

export type RenderedResponsePayload = undefined;

export interface ErrorResponsePayload {
  error: string;
}

export interface ImageExportedPayload {
  blob: Blob;
}

export type WorkerResponsePayloadMap = {
  READY: ReadyResponsePayload;
  RENDERED: RenderedResponsePayload;
  ERROR: ErrorResponsePayload;
  IMAGE_EXPORTED: ImageExportedPayload;
};

export type WorkerResponseType = keyof WorkerResponsePayloadMap;

export type WorkerResponse = {
  [K in keyof WorkerResponsePayloadMap]: {
    type: K;
    payload: WorkerResponsePayloadMap[K];
  };
}[keyof WorkerResponsePayloadMap];

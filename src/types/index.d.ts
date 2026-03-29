// Effect configuration types
export type EffectParamSettingsType = "empty" | "select" | "range";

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

export type EffectParamSettings =
  | EffectParamEmptySettings
  | EffectParamRangeSettings
  | EffectParamSelectSettings;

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
};

export type EffectType = keyof EffectParamsMap;

export type EffectConfig = {
  [T in EffectType]: {
    id: string;
    disabled?: boolean;
    type: T;
    params: EffectParamsMap[T];
  };
}[EffectType];

export type EffectConfig = {
  [T in EffectType]: {
    [P in keyof EffectParamsMap[T]]: EffectParamsMap[T][P];
  };
};

// Worker message types

export interface InitCanvasPayload {
  canvas: OffscreenCanvas;
}

export interface NewImagePayload {
  imageBitmap: ImageBitmap;
  effects: EffectConfig[];
}

export interface UpdateEffectsPayload {
  effects: EffectConfig[];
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

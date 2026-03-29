// Effect configuration types
export interface EffectParamSettings {
  min: number;
  max: number;
  step: number;
}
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

export type EffectParamsMap = {
  brightness: BrightnessParams;
  contrast: ContrastParams;
  monochrome: MonochromeParams;
  blur_gaussian: BlurGaussianParams;
  blur_bilateral: BlurBilateralParams;
};

export type EffectType = keyof EffectParamsMap;

export type EffectConfig = {
  [K in keyof EffectParamsMap]: {
    id: string;
    disabled?: boolean;
    type: K;
    params: EffectParamsMap[K];
  };
}[keyof EffectParamsMap];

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

export type WorkerResponsePayloadMap = {
  READY: ReadyResponsePayload;
  RENDERED: RenderedResponsePayload;
  ERROR: ErrorResponsePayload;
};

export type WorkerResponseType = keyof WorkerResponsePayloadMap;

export type WorkerResponse = {
  [K in keyof WorkerResponsePayloadMap]: {
    type: K;
    payload: WorkerResponsePayloadMap[K];
  };
}[keyof WorkerResponsePayloadMap];

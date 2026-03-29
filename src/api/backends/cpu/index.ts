import cv from "@techstark/opencv-js";
import { ImageProcessor } from "../interface";
import type { EffectConfig } from "@types";
import {
  applyBilateralBlur,
  applyBrightness,
  applyCannyEdges,
  applyContrast,
  applyGaussianBlur,
  applyMonochrome,
  applySobelGrad,
  applyColorQuantization,
  applyColorInvert,
  applyDithering,
  applyDotDithering,
} from "./effects";

function isDeepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;
  if (typeof obj1 !== "object" || typeof obj2 !== "object" || obj1 == null || obj2 == null) {
    return false;
  }
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;
  for (const key of keys1) {
    if (!keys2.includes(key) || !isDeepEqual(obj1[key], obj2[key])) return false;
  }
  return true;
}

export class CpuProcessor extends ImageProcessor {
  private cachedMats: cv.Mat[] = [];
  private cachedEffects: EffectConfig[] = [];

  constructor(onReady: () => void) {
    super();
    if (cv.Mat) {
      // If already initialized
      this.isReady = true;
      onReady();
    } else {
      cv.onRuntimeInitialized = () => {
        this.isReady = true;
        onReady();
      };
    }
  }

  async init(canvas: OffscreenCanvas): Promise<void> {
    super.init(canvas);
    console.log("CPU Processor Initialized");
  }

  setImage(image: ImageBitmap): void {
    super.setImage(image);
    this.clearCache();
  }

  cleanUp(): void {
    super.cleanUp();
    this.clearCache();
  }

  private clearCache(): void {
    for (const mat of this.cachedMats) {
      if (mat) mat.delete();
    }
    this.cachedMats = [];
    this.cachedEffects = [];
  }

  protected async _renderEffects(
    effects: EffectConfig[],
    imageData: ImageData,
  ): Promise<ImageData> {
    const activeEffects = effects.filter((e) => !e.disabled);

    // Evaluate how many effects match from the beginning
    let matchCount = 0;
    for (let i = 0; i < activeEffects.length; i++) {
      if (i >= this.cachedEffects.length) break;
      const current = activeEffects[i];
      const cached = this.cachedEffects[i];
      if (
        current.id === cached.id &&
        current.type === cached.type &&
        isDeepEqual(current.params, cached.params)
      ) {
        matchCount++;
      } else {
        break;
      }
    }

    // Free invalidated cache tails
    for (let i = matchCount; i < this.cachedMats.length; i++) {
      this.cachedMats[i].delete();
    }
    this.cachedMats.splice(matchCount);
    this.cachedEffects = this.cachedEffects.slice(0, matchCount);

    let _currentMat: cv.Mat;

    if (matchCount === 0) {
      _currentMat = cv.matFromImageData(imageData);
    } else {
      _currentMat = this.cachedMats[matchCount - 1].clone();
    }

    let _nextMat = new cv.Mat();

    if (activeEffects.length === 0) {
      _currentMat.copyTo(_nextMat);
      const temp = _currentMat;
      _currentMat = _nextMat;
      _nextMat = temp;
    } else {
      for (let i = matchCount; i < activeEffects.length; i++) {
        const effect = activeEffects[i];
        const { type: effectType, params } = effect;

        switch (effectType) {
          case "brightness":
            applyBrightness(_currentMat, _nextMat, params);
            break;
          case "contrast":
            applyContrast(_currentMat, _nextMat, params);
            break;
          case "monochrome":
            applyMonochrome(_currentMat, _nextMat, params);
            break;
          case "blur_gaussian":
            applyGaussianBlur(_currentMat, _nextMat, params);
            break;
          case "blur_bilateral":
            applyBilateralBlur(_currentMat, _nextMat, params);
            break;
          case "sobel_grad":
            applySobelGrad(_currentMat, _nextMat, params);
            break;
          case "canny_edges":
            applyCannyEdges(_currentMat, _nextMat, params);
            break;
          case "color_quantization":
            applyColorQuantization(_currentMat, _nextMat, params);
            break;
          case "color_invert":
            applyColorInvert(_currentMat, _nextMat);
            break;
          case "dithering":
            applyDithering(_currentMat, _nextMat, params);
            break;
          case "dot_dithering":
            applyDotDithering(_currentMat, _nextMat, params);
            break;
          default:
            _currentMat.copyTo(_nextMat);
            break;
        }

        const temp = _currentMat;
        _currentMat = _nextMat;
        _nextMat = temp;

        this.cachedMats.push(_currentMat.clone());
        this.cachedEffects.push(JSON.parse(JSON.stringify(effect)));
      }
    }

    const processedImageData = new ImageData(
      new Uint8ClampedArray(_currentMat.data),
      _currentMat.cols,
      _currentMat.rows,
    );

    _currentMat.delete();
    _nextMat.delete();
    return processedImageData;
  }

  protected _afterRender(): Promise<void> {
    return Promise.resolve();
  }
}

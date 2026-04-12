import cv from "@techstark/opencv-js";

import { EffectNode, EffectPipeline } from "../../../common";

import { ImageProcessor } from "../interface";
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
  applyComicColorization,
  applyThickenLines,
  applyColorSegmentation,
} from "./effects";

export class CpuProcessor extends ImageProcessor {
  private cachedMats: cv.Mat[] = [];
  private cachedEffects: EffectNode[] = [];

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
    pipeline: EffectPipeline,
    imageData: ImageData,
  ): Promise<ImageData> {
    const activeEffects = pipeline.effects.filter((e) => !e.disabled);

    let _currentMat = cv.matFromImageData(imageData);
    let _nextMat = new cv.Mat();

    if (activeEffects.length === 0) {
      _currentMat.copyTo(_nextMat);
      const temp = _currentMat;
      _currentMat = _nextMat;
      _nextMat = temp;
    } else {
      for (let i = 0; i < activeEffects.length; i++) {
        const effect = activeEffects[i];

        switch (effect.type) {
          case "brightness":
            applyBrightness(_currentMat, _nextMat, effect.params);
            break;
          case "contrast":
            applyContrast(_currentMat, _nextMat, effect.params);
            break;
          case "monochrome":
            applyMonochrome(_currentMat, _nextMat, effect.params);
            break;
          case "blur_gaussian":
            applyGaussianBlur(_currentMat, _nextMat, effect.params);
            break;
          case "blur_bilateral":
            applyBilateralBlur(_currentMat, _nextMat, effect.params);
            break;
          case "sobel_grad":
            applySobelGrad(_currentMat, _nextMat, effect.params);
            break;
          case "canny_edges":
            applyCannyEdges(_currentMat, _nextMat, effect.params);
            break;
          case "color_quantization":
            applyColorQuantization(_currentMat, _nextMat, effect.params);
            break;
          case "color_invert":
            applyColorInvert(_currentMat, _nextMat);
            break;
          case "dithering":
            applyDithering(_currentMat, _nextMat, effect.params);
            break;
          case "dot_dithering":
            applyDotDithering(_currentMat, _nextMat, effect.params);
            break;
          case "comic_color":
            applyComicColorization(_currentMat, _nextMat, effect.params);
            break;
          case "thicken_lines":
            applyThickenLines(_currentMat, _nextMat, effect.params);
            break;
          case "color_segmentation":
            applyColorSegmentation(_currentMat, _nextMat, effect.params);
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

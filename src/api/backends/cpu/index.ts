import cv from "@techstark/opencv-js";
import type { EffectConfig } from "@types";
import type { ImageProcessor } from "../interface";

export class CpuProcessor implements ImageProcessor {
  private offscreenCanvas: OffscreenCanvas | null = null;
  private ctx: OffscreenCanvasRenderingContext2D | null = null;
  private storedBitmap: ImageBitmap | null = null;
  private isReady: boolean = false;

  constructor(onReady: () => void) {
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
    this.offscreenCanvas = canvas;
    this.ctx = this.offscreenCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as OffscreenCanvasRenderingContext2D;
  }

  setImage(image: ImageBitmap): void {
    this.storedBitmap = image;
  }

  async render(effects: EffectConfig[]): Promise<void> {
    if (
      !this.offscreenCanvas ||
      !this.ctx ||
      !this.storedBitmap ||
      !this.isReady
    ) {
      return;
    }

    // Resize canvas to match the bitmap
    if (
      this.offscreenCanvas.width !== this.storedBitmap.width ||
      this.offscreenCanvas.height !== this.storedBitmap.height
    ) {
      this.offscreenCanvas.width = this.storedBitmap.width;
      this.offscreenCanvas.height = this.storedBitmap.height;
    }

    // Draw the original image onto the canvas to get ImageData
    this.ctx.drawImage(this.storedBitmap, 0, 0);

    const imageData = this.ctx.getImageData(
      0,
      0,
      this.offscreenCanvas.width,
      this.offscreenCanvas.height,
    );

    let currentMat = cv.matFromImageData(imageData);
    let nextMat = new cv.Mat();

    const activeEffects = effects.filter((e) => !e.disabled);

    if (activeEffects.length === 0) {
      currentMat.copyTo(nextMat);
      const temp = currentMat;
      currentMat = nextMat;
      nextMat = temp;
    } else {
      for (const effect of activeEffects) {
        const { type: effectType, params } = effect;

        if (effectType === "brightness") {
          currentMat.convertTo(nextMat, -1, 1, params.brightness);
        } else if (effectType === "contrast") {
          currentMat.convertTo(nextMat, -1, params.contrast, 0);
        } else if (effectType === "monochrome") {
          cv.cvtColor(currentMat, nextMat, cv.COLOR_RGBA2GRAY);
          cv.threshold(
            nextMat,
            nextMat,
            params.threshold,
            255,
            cv.THRESH_BINARY,
          );
          cv.cvtColor(nextMat, nextMat, cv.COLOR_GRAY2RGBA);
        } else if (effectType === "blur_gaussian") {
          let size = Math.floor(params.ksize);
          if (size % 2 === 0) size += 1;
          const ksize = new cv.Size(size, size);
          cv.GaussianBlur(
            currentMat,
            nextMat,
            ksize,
            params.sigmaX,
            params.sigmaY,
            cv.BORDER_DEFAULT,
          );
        } else if (effectType === "blur_bilateral") {
          const rgb = new cv.Mat();
          cv.cvtColor(currentMat, rgb, cv.COLOR_RGBA2RGB);
          const rgbResult = new cv.Mat();
          cv.bilateralFilter(
            rgb,
            rgbResult,
            params.ksize,
            params.sigmaColor,
            params.sigmaSpace,
          );
          cv.cvtColor(rgbResult, nextMat, cv.COLOR_RGB2RGBA);
          rgb.delete();
          rgbResult.delete();
        } else {
          currentMat.copyTo(nextMat);
        }

        const temp = currentMat;
        currentMat = nextMat;
        nextMat = temp;
      }
    }

    const processedImageData = new ImageData(
      new Uint8ClampedArray(currentMat.data),
      currentMat.cols,
      currentMat.rows,
    );

    this.ctx.putImageData(processedImageData, 0, 0);

    currentMat.delete();
    nextMat.delete();
  }

  cleanUp(): void {
    this.offscreenCanvas = null;
    this.ctx = null;
    this.storedBitmap = null;
  }
}

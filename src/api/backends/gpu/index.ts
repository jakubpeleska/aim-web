import type { EffectConfig } from "@types";
import type { ImageProcessor } from "../interface";

export class GpuProcessor implements ImageProcessor {
  private offscreenCanvas: OffscreenCanvas | null = null;
  private ctx: OffscreenCanvasRenderingContext2D | null = null;
  private storedBitmap: ImageBitmap | null = null;

  constructor(onReady: () => void) {
    // GPU processor is instantly ready for now
    setTimeout(onReady, 0);
  }

  async init(canvas: OffscreenCanvas): Promise<void> {
    this.offscreenCanvas = canvas;
    this.ctx = this.offscreenCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as OffscreenCanvasRenderingContext2D;
    console.log("GPU Processor Initialized (Mock)");
  }

  setImage(image: ImageBitmap): void {
    this.storedBitmap = image;
  }

  async render(effects: EffectConfig[]): Promise<void> {
    if (!this.offscreenCanvas || !this.ctx || !this.storedBitmap) {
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

    // Mock processing: Just draw the image untouched for the GPU mock
    this.ctx.drawImage(this.storedBitmap, 0, 0);

    // Apply a simple visual indicator that it's using the "GPU" (e.g. slight color tint)
    if (effects.some((e) => !e.disabled)) {
      this.ctx.fillStyle = "rgba(255, 0, 0, 0.1)"; // Red tint
      this.ctx.fillRect(
        0,
        0,
        this.offscreenCanvas.width,
        this.offscreenCanvas.height,
      );
    }
  }

  cleanUp(): void {
    this.offscreenCanvas = null;
    this.ctx = null;
    this.storedBitmap = null;
  }
}

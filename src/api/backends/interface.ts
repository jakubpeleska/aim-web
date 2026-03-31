import { EffectPipeline } from "../../common";

export abstract class ImageProcessor {
  protected offscreenCanvas: OffscreenCanvas | null = null;
  protected ctx: OffscreenCanvasRenderingContext2D | null = null;
  protected storedBitmap: ImageBitmap | null = null;
  protected isReady: boolean = false;

  async init(canvas: OffscreenCanvas): Promise<void> {
    this.offscreenCanvas = canvas;
    this.ctx = this.offscreenCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as OffscreenCanvasRenderingContext2D;
  }

  setImage(image: ImageBitmap): void {
    this.storedBitmap = image;
  }

  async render(pipeline: EffectPipeline): Promise<void> {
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

    const processedImageData = await this._renderEffects(pipeline, imageData);

    this.ctx!.putImageData(processedImageData, 0, 0);

    await this._afterRender();
  }

  cleanUp(): void {
    this.offscreenCanvas = null;
    this.ctx = null;
    this.storedBitmap = null;
  }

  protected abstract _renderEffects(
    pipeline: EffectPipeline,
    imageData: ImageData,
  ): Promise<ImageData>;

  protected abstract _afterRender(): Promise<void>;
}

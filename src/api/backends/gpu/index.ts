import { EffectPipeline } from "../../../common";
import { ImageProcessor } from "../interface";

export class GpuProcessor extends ImageProcessor {
  constructor(onReady: () => void) {
    super();
    // GPU processor is instantly ready for now
    setTimeout(onReady, 0);
  }

  async init(canvas: OffscreenCanvas): Promise<void> {
    super.init(canvas);
    console.log("GPU Processor Initialized (Mock)");
  }

  protected _renderEffects(
    _pipeline: EffectPipeline,
    _imageData: ImageData,
  ): Promise<ImageData> {
    throw new Error("Method not implemented.");
  }
  protected _afterRender(): Promise<void> {
    throw new Error("Method not implemented.");
  }
}

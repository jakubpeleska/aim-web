import type { EffectConfig } from "@types";

export interface ImageProcessor {
  init(canvas: OffscreenCanvas): Promise<void>;
  setImage(image: ImageBitmap): void;
  render(effects: EffectConfig[]): Promise<void>;
  cleanUp(): void;
}

import cv from "@techstark/opencv-js";

import type { BrightnessParams } from "@types";

export function applyBrightness(
  src: cv.Mat,
  dst: cv.Mat,
  params: BrightnessParams,
) {
  src.convertTo(dst, -1, 1, params.brightness);
}

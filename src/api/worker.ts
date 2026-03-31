import type { WorkerMessage, WorkerResponse } from "@types";

import { EffectPipeline } from "../common";

import type { ImageProcessor } from "./backends/interface";
import { CpuProcessor } from "./backends/cpu";
import { GpuProcessor } from "./backends/gpu";

let activeBackend: "cpu" | "gpu" = "cpu";
let processor: ImageProcessor | null = null;

let sharedCanvas: OffscreenCanvas | null = null;
let currentImage: ImageBitmap | null = null;
let currentPipeline: EffectPipeline | null = null;

// Initialize the default backend
function initBackend() {
  if (processor) {
    processor.cleanUp();
  }

  const onReady = () => {
    self.postMessage({ type: "READY" } as WorkerResponse);
    if (sharedCanvas) {
      processor?.init(sharedCanvas).then(() => {
        if (currentImage && currentPipeline) {
          processor?.setImage(currentImage);
          processor?.render(currentPipeline).then(() => {
            self.postMessage({ type: "RENDERED" } as WorkerResponse);
          });
        }
      });
    }
  };

  if (activeBackend === "gpu") {
    processor = new GpuProcessor(onReady);
  } else {
    if (activeBackend !== "cpu") {
      self.postMessage({
        type: "ERROR",
        payload: {
          error: `Unsupported backend: ${activeBackend}, defaulting to CPU`,
        },
      } as WorkerResponse);
    }
    activeBackend = "cpu";
    processor = new CpuProcessor(onReady);
  }
}

initBackend();

self.onmessage = async (e: MessageEvent<WorkerMessage>) => {
  const { type, payload } = e.data;

  try {
    if (type === "INIT_CANVAS") {
      sharedCanvas = payload.canvas;
      if (processor) {
        await processor.init(sharedCanvas!);
        if (currentImage && currentPipeline) {
          await processor.render(currentPipeline);
          self.postMessage({ type: "RENDERED" } as WorkerResponse);
        }
      }
    } else if (type === "NEW_IMAGE") {
      currentImage = payload.imageBitmap;
      currentPipeline = EffectPipeline.parse(payload.encodedEffects);
      if (processor) {
        processor.setImage(currentImage!);
        await processor.render(currentPipeline);
        self.postMessage({ type: "RENDERED" } as WorkerResponse);
      }
    } else if (type === "UPDATE_EFFECTS") {
      currentPipeline = EffectPipeline.parse(payload.encodedEffects);
      if (processor) {
        await processor.render(currentPipeline);
        self.postMessage({ type: "RENDERED" } as WorkerResponse);
      }
    } else if (type === "SET_BACKEND") {
      const newBackend = payload.backend;
      if (newBackend !== activeBackend) {
        activeBackend = newBackend;
        initBackend();
      }
    } else if (type === "EXPORT_IMAGE") {
      if (sharedCanvas) {
        try {
          const blob = await sharedCanvas.convertToBlob({ type: "image/png" });
          self.postMessage({
            type: "IMAGE_EXPORTED",
            payload: { blob },
          } as WorkerResponse);
        } catch (err: unknown) {
          self.postMessage({
            type: "ERROR",
            payload: { error: `Export failed: ${(err as Error).toString()}` },
          } as WorkerResponse);
        }
      }
    }
  } catch (err: unknown) {
    console.error(err);
    self.postMessage({
      type: "ERROR",
      payload: { error: (err as Error).toString() },
    } as WorkerResponse);
  }
};

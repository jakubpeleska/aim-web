import type { WorkerMessage, WorkerResponse, EffectConfig } from "@types";
import type { ImageProcessor } from "./backends/interface";
import { CpuProcessor } from "./backends/cpu";
import { GpuProcessor } from "./backends/gpu";

let activeBackend: "cpu" | "gpu" = "cpu";
let processor: ImageProcessor | null = null;

let sharedCanvas: OffscreenCanvas | null = null;
let currentImage: ImageBitmap | null = null;
let currentEffects: EffectConfig[] = [];

// Initialize the default backend
function initBackend() {
  if (processor) {
    processor.cleanUp();
  }

  const onReady = () => {
    self.postMessage({ type: "READY" } as WorkerResponse);
    if (sharedCanvas) {
      processor?.init(sharedCanvas).then(() => {
        if (currentImage) {
          processor?.setImage(currentImage);
          processor?.render(currentEffects).then(() => {
            self.postMessage({ type: "RENDERED" } as WorkerResponse);
          });
        }
      });
    }
  };

  if (activeBackend === "cpu") {
    processor = new CpuProcessor(onReady);
  } else {
    processor = new GpuProcessor(onReady);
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
        if (currentImage) {
          await processor.render(currentEffects);
          self.postMessage({ type: "RENDERED" } as WorkerResponse);
        }
      }
    } else if (type === "NEW_IMAGE") {
      currentImage = payload.imageBitmap;
      currentEffects = payload.effects || [];
      if (processor) {
        processor.setImage(currentImage!);
        await processor.render(currentEffects);
        self.postMessage({ type: "RENDERED" } as WorkerResponse);
      }
    } else if (type === "UPDATE_EFFECTS") {
      currentEffects = payload.effects || [];
      if (processor) {
        await processor.render(currentEffects);
        self.postMessage({ type: "RENDERED" } as WorkerResponse);
      }
    } else if (type === "SET_BACKEND") {
      const newBackend = payload.backend;
      if (newBackend !== activeBackend) {
        activeBackend = newBackend;
        initBackend();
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

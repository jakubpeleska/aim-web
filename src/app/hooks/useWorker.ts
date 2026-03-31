import { useEffect, useState, useRef } from "react";
import type { RefObject } from "react";
import type { WorkerResponse } from "@types";
import WorkerTemplate from "../../api/worker?worker";

import { EffectPipeline } from "../../common";

export function useWorker(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  pipeline: EffectPipeline,
) {
  const [workerReady, setWorkerReady] = useState(false);
  const [showLoading, setShowLoading] = useState(false);

  const loadingTimeoutRef = useRef<number | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const canvasInitializedRef = useRef<boolean>(false);
  const pendingBitmapRef = useRef<ImageBitmap | null>(null);
  const initializedImageOnceRef = useRef<boolean>(false);

  useEffect(() => {
    const worker = new WorkerTemplate();
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const { type, payload } = e.data;
      if (type === "READY") {
        setWorkerReady(true);
        // Once ready, initialize canvas
        if (canvasRef.current && !canvasInitializedRef.current) {
          try {
            const offscreen = canvasRef.current.transferControlToOffscreen();
            worker.postMessage(
              { type: "INIT_CANVAS", payload: { canvas: offscreen } },
              [offscreen],
            );
            canvasInitializedRef.current = true;
          } catch (e) {
            console.error(
              "OffscreenCanvas not supported or already transferred",
              e,
            );
          }
        }
      } else if (type === "RENDERED") {
        if (loadingTimeoutRef.current) {
          window.clearTimeout(loadingTimeoutRef.current);
        }
        setShowLoading(false);
      } else if (type === "IMAGE_EXPORTED") {
        const url = URL.createObjectURL(payload.blob as Blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `aim_${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setShowLoading(false);
      } else if (type === "ERROR") {
        console.error("Worker error:", payload?.error);
        if (loadingTimeoutRef.current) {
          window.clearTimeout(loadingTimeoutRef.current);
        }
        setShowLoading(false);
      }
    };

    return () => {
      worker.terminate();
      canvasInitializedRef.current = false;
    };
  }, [canvasRef]);

  const sendNewImageBitmap = (bitmap: ImageBitmap) => {
    initializedImageOnceRef.current = true;
    if (!workerReady || !canvasInitializedRef.current || !workerRef.current) {
      pendingBitmapRef.current = bitmap;
      return;
    }

    if (loadingTimeoutRef.current) {
      window.clearTimeout(loadingTimeoutRef.current);
    }
    setShowLoading(false);
    loadingTimeoutRef.current = window.setTimeout(
      () => setShowLoading(true),
      100,
    );

    workerRef.current.postMessage(
      {
        type: "NEW_IMAGE",
        payload: {
          imageBitmap: bitmap,
          encodedEffects: pipeline.stringify(),
        },
      },
      [bitmap],
    );
    pendingBitmapRef.current = null;
  };

  const setBackend = (backend: "cpu" | "gpu") => {
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: "SET_BACKEND",
        payload: { backend },
      });
    }
  };

  const exportImage = () => {
    if (workerRef.current && workerReady) {
      setShowLoading(true);
      workerRef.current.postMessage({ type: "EXPORT_IMAGE" });
    }
  };

  useEffect(() => {
    if (
      workerReady &&
      pendingBitmapRef.current &&
      canvasInitializedRef.current
    ) {
      sendNewImageBitmap(pendingBitmapRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerReady]);

  // When pipeline updates
  useEffect(() => {
    if (
      initializedImageOnceRef.current &&
      workerReady &&
      canvasInitializedRef.current &&
      !pendingBitmapRef.current &&
      workerRef.current
    ) {
      const handler = window.setTimeout(() => {
        if (loadingTimeoutRef.current) {
          window.clearTimeout(loadingTimeoutRef.current);
        }
        setShowLoading(false);
        loadingTimeoutRef.current = window.setTimeout(() => {
          setShowLoading(true);
        }, 100);

        workerRef.current!.postMessage({
          type: "UPDATE_EFFECTS",
          payload: { encodedEffects: pipeline.stringify() },
        });
      }, 500);
      return () => window.clearTimeout(handler);
    }
  }, [pipeline, workerReady]);

  return {
    workerReady,
    showLoading,
    sendNewImageBitmap,
    setBackend,
    exportImage,
  };
}

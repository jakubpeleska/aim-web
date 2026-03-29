import { useEffect, useState, useRef } from "react";
import type { RefObject } from "react";
import type { WorkerResponse, EffectConfig } from "@types";
import WorkerTemplate from "../../api/worker?worker";

export function useWorker(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  pipeline: EffectConfig[],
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
          effects: pipeline.filter((e) => !e.disabled),
        },
      },
      [bitmap],
    );
    pendingBitmapRef.current = null;
  };

  const setBackend = (backend: "cpu" | "gpu") => {
    if (workerRef.current) {
      // Revert ready state visually maybe, but the backend swaps instantly
      workerRef.current.postMessage({
        type: "SET_BACKEND",
        payload: { backend },
      });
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
          payload: { effects: pipeline.filter((e) => !e.disabled) },
        });
      }, 200);
      return () => window.clearTimeout(handler);
    }
  }, [pipeline, workerReady]);

  return {
    workerReady,
    showLoading,
    sendNewImageBitmap,
    setBackend,
  };
}

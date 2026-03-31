import React, { useEffect, useRef, useState } from "react";

import { useWorker } from "./hooks/useWorker";
import { usePipeline } from "./hooks/usePipeline";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Viewport } from "./components/Viewport";

import DefaultImage from "../assets/default_image.jpg";
import "../App.css";

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pickingTarget, setPickingTarget] = useState<string | null>(null);
  const [brushColor, setBrushColor] = useState<string>("#ff0000");

  const {
    pipeline,
    addEffect,
    removeEffect,
    moveEffect,
    updateEffectParam,
    toggleEffectActive,
  } = usePipeline();

  const {
    workerReady,
    showLoading,
    sendNewImageBitmap,
    setBackend,
    exportImage,
  } = useWorker(canvasRef, pipeline);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const bitmap = await createImageBitmap(file);
      sendNewImageBitmap(bitmap);
    }
  };

  const loadImageUrl = async (url: string) => {
    try {
      const blob = await fetch(url).then((res) => res.blob());
      const bitmap = await createImageBitmap(blob);
      sendNewImageBitmap(bitmap);
    } catch (e) {
      console.error("Failed loading image url", e);
    }
  };

  useEffect(() => {
    loadImageUrl(DefaultImage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCanvasClick = (x: number, y: number) => {
    if (!pickingTarget) return;

    const effect = pipeline.effects.find((e) => e.id === pickingTarget);
    if (effect && effect.type === "comic_color") {
      const currentPoints = (effect.params as any).points || [];
      
      const hexToRgb = (hex: string): [number, number, number] => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
          ? [
              parseInt(result[1], 16),
              parseInt(result[2], 16),
              parseInt(result[3], 16),
            ]
          : [0, 0, 0];
      };

      updateEffectParam(pickingTarget, "points", [
        ...currentPoints,
        { x, y, color: hexToRgb(brushColor) },
      ]);
    }
  };

  return (
    <div className="app-container">
      <Header onBackendChange={setBackend} />

      <div className="main-content">
        <Sidebar
          workerReady={workerReady}
          pipeline={pipeline}
          onUploadImage={handleImageUpload}
          onAddEffect={addEffect}
          onRemoveEffect={removeEffect}
          onMoveEffect={moveEffect}
          onUpdateParam={updateEffectParam}
          onToggleActive={toggleEffectActive}
          onExportImage={exportImage}
          pickingTarget={pickingTarget}
          setPickingTarget={setPickingTarget}
          brushColor={brushColor}
          setBrushColor={setBrushColor}
        />

        <Viewport 
          canvasRef={canvasRef} 
          showLoading={showLoading} 
          onCanvasClick={handleCanvasClick}
          isPicking={!!pickingTarget} 
        />
      </div>
    </div>
  );
};

export default App;

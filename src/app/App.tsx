import React, { useEffect, useRef } from "react";

import { useWorker } from "./hooks/useWorker";
import { usePipeline } from "./hooks/usePipeline";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Viewport } from "./components/Viewport";

import DefaultImage from "../assets/default_image2.jpg";
import "../App.css";

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
        />

        <Viewport canvasRef={canvasRef} showLoading={showLoading} />
      </div>
    </div>
  );
};

export default App;

import React from "react";
import type { RefObject } from "react";

interface ViewportProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  showLoading: boolean;
  onCanvasClick?: (x: number, y: number) => void;
  isPicking?: boolean;
}

export const Viewport: React.FC<ViewportProps> = ({
  canvasRef,
  showLoading,
  onCanvasClick,
  isPicking,
}) => {
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onCanvasClick || !isPicking || !canvasRef.current) return;
    const canvas = canvasRef.current;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    
    onCanvasClick(x, y);
  };

  return (
    <div className="viewport">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{
          opacity: showLoading ? 0.5 : 1,
          transition: "opacity 0.2s",
          cursor: isPicking ? "crosshair" : "default",
        }}
      ></canvas>
      {showLoading && (
        <div
          style={{
            position: "absolute",
            fontSize: "1.2rem",
            color: "#58a6ff",
            background: "rgba(0,0,0,0.5)",
            padding: "0.5rem 1rem",
            borderRadius: "8px",
          }}
        >
          Processing Effects...
        </div>
      )}
    </div>
  );
};

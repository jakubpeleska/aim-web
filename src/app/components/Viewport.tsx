import React from "react";
import type { RefObject } from "react";

interface ViewportProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  showLoading: boolean;
}

export const Viewport: React.FC<ViewportProps> = ({
  canvasRef,
  showLoading,
}) => {
  return (
    <div className="viewport">
      <canvas
        ref={canvasRef}
        style={{
          opacity: showLoading ? 0.5 : 1,
          transition: "opacity 0.2s",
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
          Processing Array of Effects...
        </div>
      )}
    </div>
  );
};

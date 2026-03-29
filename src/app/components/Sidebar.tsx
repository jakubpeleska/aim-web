import React from "react";
import type { EffectConfig } from "@types";
import { EffectItem } from "./EffectItem";

interface SidebarProps {
  workerReady: boolean;
  pipeline: EffectConfig[];
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddEffect: (type: EffectConfig["type"]) => void;
  onRemoveEffect: (id: string) => void;
  onMoveEffect: (index: number, direction: "up" | "down") => void;
  onUpdateParam: (id: string, key: string, value: number) => void;
  onToggleActive: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  workerReady,
  pipeline,
  onUploadImage,
  onAddEffect,
  onRemoveEffect,
  onMoveEffect,
  onUpdateParam,
  onToggleActive,
}) => {
  return (
    <div className="sidebar" style={{ overflowY: "auto" }}>
      {!workerReady && (
        <div
          style={{
            color: "orange",
            fontSize: "0.9rem",
            textAlign: "center",
          }}
        >
          Hardware Init...
        </div>
      )}

      <div className="control-group file-upload-wrapper">
        <button style={{ width: "100%" }}>Upload Image</button>
        <input type="file" accept="image/*" onChange={onUploadImage} />
      </div>

      <hr
        style={{
          borderColor: "rgba(255,255,255,0.1)",
          width: "100%",
          margin: "0",
        }}
      />

      <div className="control-group">
        <label style={{ marginBottom: "0.5rem" }}>Add Effect to Pipeline</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
          <button
            className="btn-toggle"
            style={{ fontSize: "0.75rem", padding: "0.4rem" }}
            onClick={() => onAddEffect("brightness")}
          >
            + Brightness
          </button>
          <button
            className="btn-toggle"
            style={{ fontSize: "0.75rem", padding: "0.4rem" }}
            onClick={() => onAddEffect("contrast")}
          >
            + Contrast
          </button>
          <button
            className="btn-toggle"
            style={{ fontSize: "0.75rem", padding: "0.4rem" }}
            onClick={() => onAddEffect("monochrome")}
          >
            + Mono
          </button>
          <button
            className="btn-toggle"
            style={{ fontSize: "0.75rem", padding: "0.4rem" }}
            onClick={() => onAddEffect("blur_gaussian")}
          >
            + G. Blur
          </button>
          <button
            className="btn-toggle"
            style={{ fontSize: "0.75rem", padding: "0.4rem" }}
            onClick={() => onAddEffect("blur_bilateral")}
          >
            + B. Blur
          </button>
        </div>
      </div>

      <hr
        style={{
          borderColor: "rgba(255,255,255,0.1)",
          width: "100%",
          margin: "0",
        }}
      />

      <h3 style={{ margin: "0", fontSize: "1rem" }}>Active Pipeline</h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {pipeline.length === 0 && (
          <div
            style={{
              fontSize: "0.85rem",
              color: "#888",
              fontStyle: "italic",
            }}
          >
            No effects added. Original image shown.
          </div>
        )}

        {pipeline.map((effect, index) => (
          <EffectItem
            key={effect.id}
            effect={effect}
            index={index}
            totalEffects={pipeline.length}
            onToggleActive={onToggleActive}
            onMoveUp={(idx) => onMoveEffect(idx, "up")}
            onMoveDown={(idx) => onMoveEffect(idx, "down")}
            onRemove={onRemoveEffect}
            onUpdateParam={onUpdateParam}
          />
        ))}
      </div>
    </div>
  );
};

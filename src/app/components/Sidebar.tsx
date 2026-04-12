import React from "react";
import type { EffectType } from "@types";
import { EffectItem } from "./EffectItem";
import { EFFECT_PARAMS_DEFAULTS } from "../../constants";

import { EffectPipeline } from "../../common";

interface SidebarProps {
  workerReady: boolean;
  pipeline: EffectPipeline;
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddEffect: (type: EffectType) => void;
  onRemoveEffect: (id: string) => void;
  onMoveEffect: (index: number, direction: "up" | "down") => void;
  onUpdateParam: (id: string, key: string, value: unknown) => void;
  onToggleActive: (id: string) => void;
  onExportImage: () => void;
  pickingTarget?: string | null;
  setPickingTarget?: (id: string | null) => void;
  brushColor?: string;
  setBrushColor?: (color: string) => void;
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
  onExportImage,
  pickingTarget,
  setPickingTarget,
  brushColor,
  setBrushColor,
}) => {
  return (
    <div className="sidebar">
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

      <div className="control-group flex flex-col gap-4">
        <button style={{ width: "100%" }} className="file-upload-wrapper">
          Upload Image
          <input type="file" accept="image/*" onChange={onUploadImage} />
        </button>
        <button style={{ width: "100%" }} onClick={onExportImage}>
          Download Image
        </button>
      </div>

      <hr
        style={{
          borderColor: "rgba(255,255,255,0.1)",
          width: "100%",
          margin: "0",
        }}
      />

      <div className="control-group">
        <label className="mt-2">Add Effect to Pipeline</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
          {Object.keys(EFFECT_PARAMS_DEFAULTS).map((effectType) => {
            return (
              <button
                key={`add-effect-btn-${effectType}`}
                className="btn-toggle"
                style={{ fontSize: "0.75rem", padding: "0.4rem" }}
                onClick={() => onAddEffect(effectType as EffectType)}
              >
                + {effectType.replace("_", " ").toUpperCase()}
              </button>
            );
          })}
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

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          overflowY: "auto",
        }}
      >
        {pipeline.effects.length === 0 && (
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

        {pipeline.effects.map((effect, index) => (
          <EffectItem
            key={effect.id}
            effect={effect}
            index={index}
            totalEffects={pipeline.effects.length}
            onToggleActive={onToggleActive}
            onMoveUp={(idx) => onMoveEffect(idx, "up")}
            onMoveDown={(idx) => onMoveEffect(idx, "down")}
            onRemove={onRemoveEffect}
            onUpdateParam={onUpdateParam}
            pickingTarget={pickingTarget}
            setPickingTarget={setPickingTarget}
            brushColor={brushColor}
            setBrushColor={setBrushColor}
          />
        ))}
      </div>
    </div>
  );
};

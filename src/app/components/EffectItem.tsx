import React from "react";
import { EFFECT_PARAMS } from "../../constants";

import { EffectNode } from "../../common";

interface EffectItemProps {
  effect: EffectNode;
  index: number;
  totalEffects: number;
  onToggleActive: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (id: string) => void;
  onUpdateParam: (id: string, key: string, value: unknown) => void;
  pickingTarget?: string | null;
  setPickingTarget?: (id: string | null) => void;
  brushColor?: string;
  setBrushColor?: (color: string) => void;
}

export const EffectItem: React.FC<EffectItemProps> = ({
  effect,
  index,
  totalEffects,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  onRemove,
  onUpdateParam,
  pickingTarget,
  setPickingTarget,
  brushColor,
  setBrushColor,
}) => {
  return (
    <div
      style={{
        background: "rgba(88, 166, 255, 0.1)",
        padding: "0.75rem",
        borderRadius: "8px",
        borderLeft: "3px solid var(--accent)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <strong
          style={{
            fontSize: "0.9rem",
            opacity: effect.disabled ? 0.5 : 1,
          }}
        >
          {effect.type.replace("_", " ").toUpperCase()}
        </strong>
        <div style={{ display: "flex", gap: "0.25rem" }}>
          <button
            style={{
              background: effect.disabled
                ? "rgba(255, 255, 255, 0.1)"
                : "var(--accent)",
              color: "#fff",
              border: "1px solid #555",
              padding: "0.2rem 0.4rem",
            }}
            onClick={() => onToggleActive(effect.id!)}
            title={effect.disabled ? "Enable effect" : "Disable effect"}
          >
            {effect.disabled ? "○" : "⬤"}
          </button>
          <button
            style={{
              background: "transparent",
              color: "#fff",
              border: "1px solid #555",
              padding: "0.2rem 0.4rem",
            }}
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
          >
            ↑
          </button>
          <button
            style={{
              background: "transparent",
              color: "#fff",
              border: "1px solid #555",
              padding: "0.2rem 0.4rem",
            }}
            onClick={() => onMoveDown(index)}
            disabled={index === totalEffects - 1}
          >
            ↓
          </button>
          <button
            style={{
              background: "rgba(255, 50, 50, 0.2)",
              color: "#ff7777",
              border: "1px solid #ff7777",
              padding: "0.2rem 0.4rem",
            }}
            onClick={() => onRemove(effect.id!)}
          >
            ✕
          </button>
        </div>
      </div>

      {Object.entries(effect.params).map((param) => {
        const [key, paramValue] = param;

        const settings = EFFECT_PARAMS[effect.type]?.[key];

        if (!settings) return null;

        if (settings.type === "select") {
          const selectedLabel =
            settings.options.find((o) => o.value === paramValue)?.label ||
            paramValue;

          return (
            <div key={key}>
              <label
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.2rem",
                }}
              >
                {key}: <span>{selectedLabel}</span>
              </label>
              <select
                value={paramValue as string | number}
                onChange={(e) => onUpdateParam(effect.id!, key, e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.2rem",
                  background: "rgba(0,0,0,0.3)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "4px",
                }}
              >
                {settings.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        } else if (settings.type === "range") {
          const { min, max, step } = settings;
          return (
            <div key={key}>
              <label
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                {key}: <span>{paramValue}</span>
              </label>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={paramValue as number}
                onChange={(e) =>
                  onUpdateParam(effect.id!, key, Number(e.target.value))
                }
              />
            </div>
          );
        } else if (settings.type === "point_picker") {
          const pointsList = (paramValue as unknown[]) || [];
          const isPicking = pickingTarget === effect.id;

          return (
            <div key={key} style={{ marginTop: "0.5rem" }}>
              <label
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.2rem",
                }}
              >
                {key}: <span>{pointsList.length} points</span>
              </label>

              <div
                style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                <button
                  style={{
                    flex: 1,
                    background: isPicking
                      ? "rgba(50, 255, 50, 0.2)"
                      : "rgba(255, 255, 255, 0.1)",
                    color: isPicking ? "#77ff77" : "#fff",
                    border: `1px solid ${isPicking ? "#77ff77" : "#555"}`,
                    padding: "0.3rem",
                  }}
                  onClick={() => {
                    if (setPickingTarget) {
                      setPickingTarget(isPicking ? null : effect.id!);
                    }
                  }}
                >
                  {isPicking ? "🟢 Picking (Click Canvas)" : "Pick Points"}
                </button>
                <input
                  type="color"
                  value={brushColor || "#ff0000"}
                  onChange={(e) => {
                    if (setBrushColor) setBrushColor(e.target.value);
                  }}
                  style={{
                    width: "30px",
                    height: "30px",
                    padding: 0,
                    border: "1px solid #555",
                    cursor: "pointer",
                  }}
                  title="Brush Color"
                />
                <button
                  style={{
                    background: "rgba(255, 50, 50, 0.2)",
                    color: "#ff7777",
                    border: "1px solid #ff7777",
                    padding: "0.3rem",
                  }}
                  onClick={() => onUpdateParam(effect.id!, key, [])}
                  title="Clear Points"
                >
                  Clear
                </button>
              </div>
            </div>
          );
        } else if (settings.type === "threshold_array") {
          const thresholds = (paramValue as number[]) || [];
          const colors =
            (effect.params as { colors?: [number, number, number][] }).colors ||
            [];
          const numSegments = thresholds.length + 1;

          const addThreshold = () => {
            if (thresholds.length < 7) {
              // Max 7 thresholds = 8 segments
              const maxThreshold = Math.max(...thresholds);
              const newThreshold =
                maxThreshold < 255
                  ? maxThreshold + (255 - maxThreshold) / 2
                  : 255;
              const newThresholds = [...thresholds, newThreshold];
              // Add a new color for the new segment
              const newColor: [number, number, number] = [255, 255, 255];
              onUpdateParam(effect.id!, "thresholds", newThresholds);
              onUpdateParam(effect.id!, "colors", [...colors, newColor]);
            }
          };

          const removeThreshold = (index: number) => {
            if (thresholds.length > 1) {
              // Min 1 threshold = 2 segments
              const newThresholds = thresholds.filter((_, i) => i !== index);
              // Remove the corresponding color (the color at the same index)
              const newColors = colors.filter((_, i) => i !== index);
              onUpdateParam(effect.id!, "thresholds", newThresholds);
              onUpdateParam(effect.id!, "colors", newColors);
            }
          };

          const updateThreshold = (index: number, value: number) => {
            const newThresholds = [...thresholds];
            newThresholds[index] = value;
            onUpdateParam(effect.id!, "thresholds", newThresholds);
          };

          return (
            <div key={key} style={{ marginTop: "0.5rem" }}>
              <label
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.2rem",
                }}
              >
                <span>Thresholds ({numSegments} segments)</span>
                <button
                  onClick={addThreshold}
                  disabled={thresholds.length >= 7}
                  style={{
                    fontSize: "0.7rem",
                    padding: "0.1rem 0.4rem",
                    background:
                      thresholds.length >= 7 ? "#444" : "var(--accent)",
                    border: "none",
                    borderRadius: "4px",
                    cursor: thresholds.length >= 7 ? "not-allowed" : "pointer",
                  }}
                >
                  + Add
                </button>
              </label>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                {thresholds.map((threshold, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <span style={{ fontSize: "0.7rem", minWidth: "20px" }}>
                      T{index + 1}:
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      step={1}
                      value={threshold}
                      onChange={(e) =>
                        updateThreshold(index, Number(e.target.value))
                      }
                      style={{ flex: 1 }}
                    />
                    <span style={{ fontSize: "0.7rem", minWidth: "30px" }}>
                      {threshold}
                    </span>
                    <button
                      onClick={() => removeThreshold(index)}
                      disabled={thresholds.length <= 1}
                      style={{
                        fontSize: "0.7rem",
                        padding: "0.1rem 0.3rem",
                        background:
                          thresholds.length <= 1
                            ? "#444"
                            : "rgba(255, 50, 50, 0.3)",
                        color: thresholds.length <= 1 ? "#888" : "#ff7777",
                        border: "none",
                        borderRadius: "4px",
                        cursor:
                          thresholds.length <= 1 ? "not-allowed" : "pointer",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        } else if (settings.type === "color_array") {
          const colors = (paramValue as [number, number, number][]) || [];
          const thresholds =
            (effect.params as { thresholds?: number[] }).thresholds || [];

          const rgbToHex = (rgb: [number, number, number]) => {
            return `#${rgb[0].toString(16).padStart(2, "0")}${rgb[1].toString(16).padStart(2, "0")}${rgb[2].toString(16).padStart(2, "0")}`;
          };

          const hexToRgb = (hex: string): [number, number, number] => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return [r, g, b];
          };

          const updateColor = (index: number, hex: string) => {
            const newColors = [...colors];
            newColors[index] = hexToRgb(hex);
            onUpdateParam(effect.id!, "colors", newColors);
          };

          return (
            <div key={key} style={{ marginTop: "0.5rem" }}>
              <label
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.2rem",
                }}
              >
                <span>Colors ({colors.length} colors)</span>
              </label>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                {colors.map((color, index) => {
                  const isFirst = index === 0;
                  const isLast = index === colors.length - 1;
                  let label = "";
                  if (isFirst) label = `< ${thresholds[0] || 255}`;
                  else if (isLast)
                    label = `> ${thresholds[thresholds.length - 1] || 0}`;
                  else
                    label = `${thresholds[index - 1] || 0} - ${thresholds[index] || 255}`;

                  return (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <span style={{ fontSize: "0.7rem", minWidth: "60px" }}>
                        {index + 1 !== colors.length
                          ? `Seg ${index + 1}:`
                          : `Background:`}
                      </span>
                      <span
                        style={{ fontSize: "0.7rem", color: "#888", flex: 1 }}
                      >
                        {label}
                      </span>
                      <input
                        type="color"
                        value={rgbToHex(color)}
                        onChange={(e) => updateColor(index, e.target.value)}
                        style={{
                          width: "40px",
                          height: "24px",
                          padding: 0,
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "4px",
                          cursor: "pointer",
                          background: "transparent",
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }
      })}
    </div>
  );
};

import React from "react";
import type { EffectConfig } from "@types";
import { EFFECT_PARAMS } from "../../constants";

interface EffectItemProps {
  effect: EffectConfig;
  index: number;
  totalEffects: number;
  onToggleActive: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (id: string) => void;
  onUpdateParam: (id: string, key: string, value: number) => void;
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
        const displayKey = key === "ksize" ? "Kernel Size" : key;
        const displayValue =
          key === "ksize"
            ? paramValue % 2 === 0
              ? paramValue + 1
              : paramValue
            : paramValue;

        // @ts-expect-error: TS doesn't know that key belongs to the proper param map
        const { min, max, step } = EFFECT_PARAMS[effect.type][key];
        return (
          <div key={key}>
            <label
              style={{
                fontSize: "0.8rem",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              {displayKey}: <span>{displayValue}</span>
            </label>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={paramValue}
              onChange={(e) =>
                onUpdateParam(effect.id!, key, Number(e.target.value))
              }
            />
          </div>
        );
      })}
    </div>
  );
};

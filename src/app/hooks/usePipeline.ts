import { useState, useEffect } from "react";
import type { EffectConfig, EffectType } from "@types";
import { EFFECT_PARAM_DEFAULTS } from "../../constants";

function generateId() {
  const id = Math.random().toString(36).substring(2, 9);
  return id;
}

function getEffectConfig(type: EffectType): EffectConfig {
  return {
    id: generateId(),
    type: type,
    params: EFFECT_PARAM_DEFAULTS[type],
  } as EffectConfig;
}

export function usePipeline() {
  const [pipeline, setPipeline] = useState<EffectConfig[]>(() => {
    try {
      const saved = localStorage.getItem("aim-web-pipeline");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load pipeline from localStorage", e);
    }
    return [
      getEffectConfig("blur_gaussian"),
      getEffectConfig("canny_edges"),
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem("aim-web-pipeline", JSON.stringify(pipeline));
    } catch (e) {
      console.error("Failed to save pipeline to localStorage", e);
    }
  }, [pipeline]);

  const addEffect = (type: EffectType) => {
    const newEffect = getEffectConfig(type);
    setPipeline([...pipeline, newEffect]);
  };

  const removeEffect = (id: string) => {
    setPipeline(pipeline.filter((e) => e.id !== id));
  };

  const moveEffect = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === pipeline.length - 1) return;

    const newPipeline = [...pipeline];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    [newPipeline[index], newPipeline[swapIndex]] = [
      newPipeline[swapIndex],
      newPipeline[index],
    ];
    setPipeline(newPipeline);
  };

  const updateEffectParam = (id: string, key: string, value: number | string) => {
    setPipeline(
      pipeline.map((eff) => {
        if (eff.id === id) {
          return {
            ...eff,
            params: { ...eff.params, [key]: value },
          } as EffectConfig;
        }
        return eff;
      }),
    );
  };

  const toggleEffectActive = (id: string) => {
    setPipeline(
      pipeline.map((eff) =>
        eff.id === id ? { ...eff, disabled: !eff.disabled } : eff,
      ),
    );
  };

  return {
    pipeline,
    addEffect,
    removeEffect,
    moveEffect,
    updateEffectParam,
    toggleEffectActive,
  };
}

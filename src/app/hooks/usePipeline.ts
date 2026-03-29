import { useState } from "react";
import type { EffectConfig, EffectType, EffectParamsMap } from "@types";
import { EFFECT_PARAM_DEFAULTS } from "../../constants";

function generateId() {
  const id = Math.random().toString(36).substring(2, 9);
  return id;
}

export function usePipeline() {
  const [pipeline, setPipeline] = useState<EffectConfig[]>([
    {
      id: generateId(),
      type: "brightness",
      params: { brightness: 0 },
    },
    {
      id: generateId(),
      type: "contrast",
      params: { contrast: 1 },
    },
  ]);

  const addEffect = (type: EffectType) => {
    const params = EFFECT_PARAM_DEFAULTS[type] as EffectParamsMap[EffectType];
    const newEffect = {
      id: generateId(),
      type,
      params,
    } as EffectConfig;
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

  const updateEffectParam = (id: string, key: string, value: number) => {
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

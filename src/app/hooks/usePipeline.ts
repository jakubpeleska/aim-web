import { useState, useEffect } from "react";
import type { EffectType } from "@types";

import { EffectNode, EffectPipeline } from "../../common";

export function usePipeline() {
  const [pipeline, setPipeline] = useState<EffectPipeline>(() => {
    try {
      const saved = localStorage.getItem("aim-web-pipeline");
      if (saved) {
        return EffectPipeline.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load pipeline from localStorage", e);
    }
    return new EffectPipeline([
      new EffectNode("blur_gaussian"),
      new EffectNode("canny_edges"),
    ]);
  });

  useEffect(() => {
    try {
      localStorage.setItem("aim-web-pipeline", pipeline.stringify());
    } catch (e) {
      console.error("Failed to save pipeline to localStorage", e);
    }
  }, [pipeline]);

  const addEffect = (type: EffectType) => {
    const newEffect = new EffectNode(type);
    setPipeline(new EffectPipeline([...pipeline.effects, newEffect]));
  };

  const removeEffect = (id: string) => {
    setPipeline(
      new EffectPipeline(pipeline.effects.filter((e) => e.id !== id)),
    );
  };

  const moveEffect = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === pipeline.effects.length - 1) return;

    const newEffects = [...pipeline.effects];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    [newEffects[index], newEffects[swapIndex]] = [
      newEffects[swapIndex],
      newEffects[index],
    ];
    setPipeline(new EffectPipeline(newEffects));
  };

  const updateEffectParam = (id: string, key: string, value: unknown) => {
    setPipeline(
      new EffectPipeline(
        pipeline.effects.map((eff) => {
          if (eff.id === id) {
            (eff.params as any)[key] = value;
          }
          return eff;
        }),
      ),
    );
  };

  const toggleEffectActive = (id: string) => {
    setPipeline(
      new EffectPipeline(
        pipeline.effects.map((eff) => {
          if (eff.id === id) {
            eff.disabled = !eff.disabled;
          }
          return eff;
        }),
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

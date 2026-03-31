import type { EffectConfig } from "@types";
import EffectNode from "./node";

class EffectPipeline {
  effects: EffectNode[];
  constructor(effects: EffectNode[]) {
    this.effects = effects;
  }

  stringify(): string {
    return `[${this.effects.map((eff) => eff.toString()).join(",")}]`;
  }

  static parse(encoded: string): EffectPipeline {
    const data = JSON.parse(encoded);
    return new EffectPipeline(
      data.map(
        (d: EffectConfig) =>
          new EffectNode(d["type"], d["id"], d["params"], d["disabled"]),
      ),
    );
  }
}

export default EffectPipeline;

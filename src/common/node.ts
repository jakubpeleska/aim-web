import type { EffectParamsMap, EffectType } from "@types";

import { EFFECT_PARAMS_DEFAULTS } from "../constants";

class EffectNode<T extends EffectType = EffectType> {
  private readonly _type: T;
  private readonly _id: string;
  private readonly _params: EffectParamsMap[T];
  private _disabled: boolean;

  constructor(
    type: T,
    id?: string,
    params?: EffectParamsMap[T],
    disabled: boolean = false,
  ) {
    this._type = type;
    this._id = id ? id : crypto.randomUUID();
    this._params = params ? params : EFFECT_PARAMS_DEFAULTS[type];
    this._disabled = disabled;
  }

  toString(): string {
    return JSON.stringify({
      type: this._type,
      id: this._id,
      disabled: this._disabled,
      params: this._params,
    });
  }

  static fromString(encoded: string): EffectNode {
    const data = JSON.parse(encoded);
    return new EffectNode(
      data["type"],
      data["id"],
      data["params"],
      data["disabled"],
    );
  }

  //   getParam(key: keyof EffectParamsMap[T]) {
  //     return this._params[key];
  //   }

  //   setParam(
  //     key: keyof EffectParamsMap[T],
  //     value: EffectParamsMap[T][keyof EffectParamsMap[T]],
  //   ) {
  //     this._params[key] = value;
  //   }

  get type() {
    return this._type;
  }

  get id() {
    return this._id;
  }

  get disabled() {
    return this._disabled;
  }

  set disabled(disabled: boolean) {
    this._disabled = disabled;
  }

  get params(): EffectParamsMap[T] {
    return this._params;
  }
}

export default EffectNode;

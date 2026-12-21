/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Items/ItemsPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Items pickup distance-squared & reward weighting.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(baseValue: i32, multiplier: i32) -> i32` = baseValue * multiplier */
export const COMPONENT_ITEMS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b,
]);

export class ComponentItemsNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_ITEMS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static scaleItemRewardWasm(baseValue: number, multiplier: number): number {
    return this.wasmOp ? this.wasmOp(Math.round(baseValue), Math.round(multiplier)) : Math.round(baseValue) * Math.round(multiplier);
  }

  public static checkPickupRadiusRust(radiusFeet: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(radiusFeet, 2, 100, 'items.pickupRadiusFeet');
  }

  public static packItemCoordinatesC(items: ReadonlyArray<{ x: number; y: number; value: number }>): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, items.length * 12 + 32));
    const res = alloc.allocateFloat32(items.length * 3);
    if (!res.ok) return null;
    for (let i = 0; i < items.length; i++) {
      res.value[i * 3] = items[i].x;
      res.value[i * 3 + 1] = items[i].y;
      res.value[i * 3 + 2] = items[i].value;
    }
    return res.value;
  }

  public static selectUncollectedCSharp<T extends { collected?: boolean }>(items: Iterable<T>): T[] {
    return LazySequence.from(items).where((i) => !i.collected).take(64).toArray();
  }

  public static computeRewardEntropyPython(values: number[]): number {
    return Number(new NdVectorFloat64(values).l2Norm().toFixed(4));
  }
}

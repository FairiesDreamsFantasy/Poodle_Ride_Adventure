/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Defaults/DefaultsPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Defaults parameter budgeting & deadline guards.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(budgetMs: i32, elapsedMs: i32) -> i32` = budgetMs - elapsedMs */
export const DEFAULTS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6b, 0x0b,
]);

export class DefaultsNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(DEFAULTS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static remainingBudgetMsWasm(budgetMs: number, elapsedMs: number): number {
    const b = Math.round(budgetMs);
    const e = Math.round(elapsedMs);
    return Math.max(0, this.wasmOp ? this.wasmOp(b, e) : b - e);
  }

  public static clampTemperatureRust(temp: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(temp, 0.0, 2.0, 'defaults.temperature');
  }

  public static allocateConfigTableC(entries: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, entries * 8 + 32));
    const res = alloc.allocateFloat32(entries * 2);
    return res.ok ? res.value : null;
  }

  public static selectFallbackModelsCSharp(models: Iterable<string>, limit = 4): string[] {
    return LazySequence.from(models).where((m) => m.startsWith('gemini-')).take(limit).toArray();
  }

  public static scoreQuotaPressurePython(usedCalls: number, maxCalls: number): number {
    const vec = new NdVectorFloat64([usedCalls, Math.max(1, maxCalls)]);
    return Number((vec.data[0] / vec.data[1]).toFixed(4));
  }
}

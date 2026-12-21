/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Paradigms/ParadigmsPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Paradigms procedural math & render blending.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(primary: i32, secondary: i32) -> i32` = (primary*3 + secondary)/4 */
export const PARADIGMS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0f, 0x01, 0x0d, 0x00,
  0x20, 0x00, 0x41, 0x03, 0x6c, 0x20, 0x01, 0x6a, 0x41, 0x04, 0x6d, 0x0b,
]);

export class ParadigmsNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(PARADIGMS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static blendParadigmWeightsWasm(primaryWeight: number, secondaryWeight: number): number {
    const a = Math.round(primaryWeight);
    const b = Math.round(secondaryWeight);
    return this.wasmOp ? this.wasmOp(a, b) : Math.trunc((a * 3 + b) / 4);
  }

  public static checkRamQuotaRust(usedBytes: number, budgetBytes: number): ComputeResult<number> {
    const safeUsed = RustSafeMath.checkedFinite(usedBytes, 0, Math.max(1, budgetBytes), 'ramDisk.usedBytes');
    if (!safeUsed.ok) return safeUsed;
    return { ok: true, value: Number(((safeUsed.value / Math.max(1, budgetBytes)) * 100).toFixed(2)), paradigm: 'RUST' };
  }

  public static allocateParadigmScratchC(bytes: number): Uint8Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, bytes));
    const res = alloc.allocateUint8(Math.min(alloc.capacityBytes, bytes));
    return res.ok ? res.value : null;
  }

  public static rankRenderModesCSharp(modes: Iterable<string>): string[] {
    return LazySequence.from(modes).where((m) => m.length > 0).take(6).toArray();
  }

  public static normalizeTensorPython(values: number[]): number[] {
    return Array.from(new NdVectorFloat64(values).normalizeMinMax().data);
  }
}

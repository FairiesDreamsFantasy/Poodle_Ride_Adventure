/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Arena/ArenaPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Arena spatial blueprints & midpoint scaling.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(w: i32, h: i32) -> i32` = midpoint span (w + h) / 2 */
export const ARENA_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6a, 0x41, 0x02, 0x6d, 0x0b,
]);

export class ArenaNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(ARENA_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeMidpointSpanWasm(widthFeet: number, lengthFeet: number): number {
    const w = Math.round(widthFeet);
    const l = Math.round(lengthFeet);
    return this.wasmOp ? this.wasmOp(w, l) : Math.trunc((w + l) / 2);
  }

  public static validateBlueprintScaleRust(scaleFactor: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(scaleFactor, 0.25, 16.0, 'arena.blueprintScale');
  }

  public static packPerimeterBoundsC(xMin: number, yMin: number, xMax: number, yMax: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(1024);
    const buf = alloc.allocateFloat32(4);
    if (!buf.ok) return null;
    buf.value[0] = xMin;
    buf.value[1] = yMin;
    buf.value[2] = xMax;
    buf.value[3] = yMax;
    return buf.value;
  }

  public static filterThemesCSharp(themes: Iterable<string>, limit = 8): string[] {
    return LazySequence.from(themes).where((t) => t.trim().length > 0).take(limit).toArray();
  }

  public static aspectCosineScorePython(widthFeet: number, lengthFeet: number): number {
    const a = new NdVectorFloat64([widthFeet, lengthFeet]);
    const ref = new NdVectorFloat64([1600, 1200]);
    return Number(a.cosineSimilarity(ref).toFixed(4));
  }
}

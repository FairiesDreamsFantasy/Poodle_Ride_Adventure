/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/World/Smart_Levels/SmartLevelsPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/World/Smart_Levels obstacle cadence & clearance math.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(lengthFeet: i32, spacingFeet: i32) -> i32` = span - margin */
export const SMART_LEVELS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6b, 0x0b,
]);

export class SmartLevelsNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(SMART_LEVELS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeUsableRunwayFeetWasm(lengthFeet: number, safetyMarginFeet: number): number {
    const l = Math.round(lengthFeet);
    const m = Math.round(safetyMarginFeet);
    return Math.max(0, this.wasmOp ? this.wasmOp(l, m) : l - m);
  }

  public static validateLevelCadenceRust(obstacleSpacingFeet: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(obstacleSpacingFeet, 40, 2000, 'smartLevels.obstacleSpacing');
  }

  public static allocateObstacleBufferC(count: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, count * 12 + 32));
    const res = alloc.allocateFloat32(count * 3);
    return res.ok ? res.value : null;
  }

  public static filterValidCheckpointsCSharp<T extends { yFeet: number }>(points: Iterable<T>): T[] {
    return LazySequence.from(points).where((p) => p.yFeet >= 24).take(64).toArray();
  }

  public static computeDifficultyCurvePython(levelIndex: number, obstacleCount: number, trackLengthFeet: number): number {
    const vec = new NdVectorFloat64([levelIndex * 0.25, obstacleCount / Math.max(1, trackLengthFeet / 200)]);
    return Number(vec.l2Norm().toFixed(4));
  }
}

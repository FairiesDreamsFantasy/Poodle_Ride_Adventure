/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Input/InputPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Input Numpad yaw integration & command sanitization.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(angleA: i32, angleB: i32) -> i32` = (angleA + angleB) / 2 */
export const COMPONENT_INPUT_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6a, 0x41, 0x02, 0x6d, 0x0b,
]);

export class ComponentInputNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_INPUT_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static interpolateHeadingWasm(degA: number, degB: number): number {
    return this.wasmOp ? this.wasmOp(Math.round(degA), Math.round(degB)) : Math.trunc((degA + degB) / 2);
  }

  public static clampDeltaTimeSecRust(dtSec: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(dtSec, 0.0, 0.25, 'input.dtSec');
  }

  public static packCommandVectorC(forward: number, strafe: number, turnRateDeg: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(1024);
    const res = alloc.allocateFloat32(3);
    if (!res.ok) return null;
    res.value[0] = forward;
    res.value[1] = strafe;
    res.value[2] = turnRateDeg;
    return res.value;
  }

  public static debounceKeysCSharp(events: Iterable<{ key: string; timestampMs: number }>, minGapMs = 12): string[] {
    let last = -Infinity;
    return LazySequence.from(events)
      .where((e) => {
        if (e.timestampMs - last >= minGapMs) {
          last = e.timestampMs;
          return true;
        }
        return false;
      })
      .select((e) => e.key)
      .take(16)
      .toArray();
  }

  public static computeHeadingUnitNormPython(sinTheta: number, cosTheta: number): number {
    return Number(new NdVectorFloat64([sinTheta, cosTheta]).l2Norm().toFixed(6));
  }
}

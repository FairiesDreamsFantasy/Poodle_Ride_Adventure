/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Characters/CharactersPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Characters NPC stride rhythm & proximity.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(dx: i32, dy: i32) -> i32` = dx*dx + dy*dy */
export const COMPONENT_CHARACTERS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0f, 0x01, 0x0d, 0x00,
  0x20, 0x00, 0x20, 0x00, 0x6c, 0x20, 0x01, 0x20, 0x01, 0x6c, 0x6a, 0x0b,
]);

export class ComponentCharactersNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_CHARACTERS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static proximityDistSqWasm(dx: number, dy: number): number {
    const ix = Math.round(dx);
    const iy = Math.round(dy);
    return this.wasmOp ? this.wasmOp(ix, iy) : ix * ix + iy * iy;
  }

  public static clampAffinityRust(affinity: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(affinity, 0.0, 100.0, 'characters.affinity');
  }

  public static packPoseStateC(x: number, y: number, headingDeg: number, stridePhase: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(1024);
    const res = alloc.allocateFloat32(4);
    if (!res.ok) return null;
    res.value[0] = x;
    res.value[1] = y;
    res.value[2] = headingDeg;
    res.value[3] = stridePhase;
    return res.value;
  }

  public static selectNearbyActorsCSharp<T extends { distanceFeet: number }>(actors: Iterable<T>, maxDistFeet = 150): T[] {
    return LazySequence.from(actors).where((a) => a.distanceFeet <= maxDistFeet).take(12).toArray();
  }

  public static traitSimilarityPython(a: number[], b: number[]): number {
    return Number(new NdVectorFloat64(a).cosineSimilarity(new NdVectorFloat64(b)).toFixed(4));
  }
}

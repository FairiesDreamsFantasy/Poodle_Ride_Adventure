/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/World/WorldPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/World root indexing (World 1+, seed mixing).
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(worldIndex: i32, levelIndex: i32) -> i32` = (world * 33) ^ level */
export const WORLD_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x41, 0x21, 0x6c, 0x20, 0x01, 0x73, 0x0b,
]);

export class WorldNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(WORLD_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeWorldSeedWasm(worldNum: number, levelNum: number): number {
    const w = Math.max(1, Math.round(worldNum));
    const l = Math.max(1, Math.round(levelNum));
    return (this.wasmOp ? this.wasmOp(w, l) : ((w * 33) ^ l)) >>> 0;
  }

  public static verifyAiWorldIndexRust(worldNum: number, levelNum: number): ComputeResult<{ world: number; level: number }> {
    const wRes = RustSafeMath.checkedFinite(worldNum, 1, 999, 'aiWorld.worldNumber');
    const lRes = RustSafeMath.checkedFinite(levelNum, 1, 999, 'aiWorld.levelNumber');
    if (!wRes.ok) return { ok: false, error: 'error' in wRes ? wRes.error : 'Invalid AI world number', paradigm: 'RUST' };
    if (!lRes.ok) return { ok: false, error: 'error' in lRes ? lRes.error : 'Invalid AI level number', paradigm: 'RUST' };
    return { ok: true, value: { world: Math.trunc(wRes.value), level: Math.trunc(lRes.value) }, paradigm: 'RUST' };
  }

  public static allocWorldTableC(sectorCount: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, sectorCount * 16 + 32));
    const res = alloc.allocateFloat32(sectorCount * 4);
    return res.ok ? res.value : null;
  }

  public static orderSectorsCSharp<T extends { id?: string | number }>(sectors: Iterable<T>): T[] {
    return LazySequence.from(sectors).where((s) => s !== null).take(32).toArray();
  }

  public static worldProgressionNormPython(worldNum: number, levelNum: number): number {
    const vec = new NdVectorFloat64([worldNum, levelNum]);
    return Number(vec.l2Norm().toFixed(4));
  }
}

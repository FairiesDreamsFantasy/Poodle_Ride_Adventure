/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Arenas/ArenasPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Arenas chunk footprint & tile hashing.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(cols: i32, rows: i32) -> i32` = cols * rows */
export const COMPONENT_ARENAS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b,
]);

export class ComponentArenasNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_ARENAS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeTileCountWasm(cols: number, rows: number): number {
    return this.wasmOp ? this.wasmOp(cols, rows) : cols * rows;
  }

  public static validateTileResolutionRust(tileFeet: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(tileFeet, 2, 200, 'arenas.tileResolutionFeet');
  }

  public static allocTileBufferC(tiles: number): Uint8Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, tiles));
    const res = alloc.allocateUint8(Math.min(alloc.capacityBytes, tiles));
    return res.ok ? res.value : null;
  }

  public static selectActiveZonesCSharp<T extends { walkable?: boolean }>(zones: Iterable<T>): T[] {
    return LazySequence.from(zones).where((z) => z.walkable !== false).take(32).toArray();
  }

  public static tileEntropyPython(weights: number[]): number {
    return Number(new NdVectorFloat64(weights).l2Norm().toFixed(4));
  }
}

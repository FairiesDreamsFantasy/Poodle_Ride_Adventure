/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Data/DataPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Data payload checksums & packing.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, CompressionAndHashEngine, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(acc: i32, byte: i32) -> i32` = (acc * 33) ^ byte */
export const COMPONENT_DATA_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x41, 0x21, 0x6c, 0x20, 0x01, 0x73, 0x0b,
]);

export class ComponentDataNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_DATA_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeStreamHashWasm(bytes: Uint8Array): number {
    let h = 216613626;
    const step = this.wasmOp || ((a: number, b: number) => ((a * 33) | 0) ^ b);
    for (let i = 0; i < bytes.length; i++) h = step(h, bytes[i]);
    return h >>> 0;
  }

  public static checkRecordSizeRust(byteCount: number, maxBytes = 65536): ComputeResult<number> {
    return RustSafeMath.checkedFinite(byteCount, 0, maxBytes, 'data.recordByteCount');
  }

  public static compressUtf8C(text: string): { crc32: string; compressedBytes: Uint8Array } {
    const raw = new TextEncoder().encode(text);
    const alloc = new ArenaBumpAllocator(Math.max(1024, raw.length));
    alloc.allocateUint8(Math.min(alloc.capacityBytes, raw.length));
    const res = CompressionAndHashEngine.compressUtf8LZ77(text);
    return { crc32: res.crc32, compressedBytes: res.payload };
  }

  public static selectDirtyKeysCSharp(records: Iterable<[string, boolean]>): string[] {
    return LazySequence.from(records).where(([, dirty]) => dirty).select(([k]) => k).take(64).toArray();
  }

  public static compressionRatioPython(rawLen: number, compressedLen: number): number {
    const vec = new NdVectorFloat64([compressedLen, Math.max(1, rawLen)]);
    return Number((vec.data[0] / vec.data[1]).toFixed(4));
  }
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/World/Smart_World/SmartWorldPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/World/Smart_World topology & graph linking.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(sectors: i32, portals: i32) -> i32` = midpoint/perimeter check 2*(s+p) */
export const SMART_WORLD_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6a, 0x41, 0x02, 0x6c, 0x0b,
]);

export class SmartWorldNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(SMART_WORLD_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeGraphDegreeSumWasm(sectorNodes: number, portalEdges: number): number {
    return this.wasmOp ? this.wasmOp(sectorNodes, portalEdges) : (sectorNodes + portalEdges) * 2;
  }

  public static checkTopologySpanRust(worldWidthFeet: number, worldHeightFeet: number): ComputeResult<number> {
    const w = RustSafeMath.checkedFinite(worldWidthFeet, 80, 50000, 'smartWorld.width');
    const h = RustSafeMath.checkedFinite(worldHeightFeet, 80, 50000, 'smartWorld.height');
    if (!w.ok) return w;
    if (!h.ok) return h;
    return { ok: true, value: Math.round(Math.hypot(w.value, h.value)), paradigm: 'RUST' };
  }

  public static allocateAdjacencyMatrixC(nodeCount: number): Uint8Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, nodeCount * nodeCount));
    const res = alloc.allocateUint8(Math.min(alloc.capacityBytes, nodeCount * nodeCount));
    return res.ok ? res.value : null;
  }

  public static filterConnectedHubsCSharp<T extends { areaId?: string }>(nodes: Iterable<T>): T[] {
    return LazySequence.from(nodes).where((n) => Boolean(n.areaId)).take(24).toArray();
  }

  public static scoreBiomeDiversityPython(biomeIndices: number[]): number {
    const vec = new NdVectorFloat64(biomeIndices);
    return Number(vec.l2Norm().toFixed(4));
  }
}

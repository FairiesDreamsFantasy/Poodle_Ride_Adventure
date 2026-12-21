/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/ComponentsPolyglotBridge.ts
 * Master polyglot bridge coordinating all Gemini/Components subsystems.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(activeSubmodules: i32, sectorCount: i32) -> i32` = active * sector */
export const COMPONENTS_ROOT_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b,
]);

export class ComponentsRootNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENTS_ROOT_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeComponentMatrixSizeWasm(submodules: number, sectors: number): number {
    return this.wasmOp ? this.wasmOp(submodules, sectors) : submodules * sectors;
  }

  public static checkSubsystemCountRust(count: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(count, 1, 64, 'components.subsystemCount');
  }

  public static allocateManifestSlotC(slotCount: number): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, slotCount * 8 + 16));
    const res = alloc.allocateFloat32(slotCount * 2);
    return res.ok ? res.value : null;
  }

  public static selectEnabledModulesCSharp<T extends { enabled?: boolean }>(items: Iterable<T>): T[] {
    return LazySequence.from(items).where((i) => i.enabled !== false).take(16).toArray();
  }

  public static healthScorePython(readyWeights: number[]): number {
    return Number(new NdVectorFloat64(readyWeights).l2Norm().toFixed(4));
  }
}

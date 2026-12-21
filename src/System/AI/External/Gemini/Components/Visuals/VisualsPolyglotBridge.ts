/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Visuals/VisualsPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Visuals perspective projection & RGBA mixing.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(pixelW: i32, pixelH: i32) -> i32` = pixelW * pixelH */
export const COMPONENT_VISUALS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x09, 0x01, 0x07, 0x00,
  0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b,
]);

export class ComponentVisualsNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_VISUALS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static computeCanvasPixelCountWasm(widthPx: number, heightPx: number): number {
    return this.wasmOp ? this.wasmOp(Math.round(widthPx), Math.round(heightPx)) : Math.round(widthPx) * Math.round(heightPx);
  }

  public static clampLuminanceRust(luminance: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(luminance, 0.0, 1.0, 'visuals.luminance');
  }

  public static packRgbaPaletteC(colors: ReadonlyArray<[number, number, number, number]>): Uint8Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, colors.length * 4 + 16));
    const res = alloc.allocateUint8(colors.length * 4);
    if (!res.ok) return null;
    for (let i = 0; i < colors.length; i++) {
      res.value[i * 4] = colors[i][0] & 0xff;
      res.value[i * 4 + 1] = colors[i][1] & 0xff;
      res.value[i * 4 + 2] = colors[i][2] & 0xff;
      res.value[i * 4 + 3] = colors[i][3] & 0xff;
    }
    return res.value;
  }

  public static selectVisibleLayersCSharp<T extends { visible?: boolean }>(layers: Iterable<T>): T[] {
    return LazySequence.from(layers).where((l) => l.visible !== false).take(24).toArray();
  }

  public static colorContrastNormPython(rgbA: [number, number, number], rgbB: [number, number, number]): number {
    const delta = new NdVectorFloat64([rgbA[0] - rgbB[0], rgbA[1] - rgbB[1], rgbA[2] - rgbB[2]]);
    return Number((delta.l2Norm() / 441.673).toFixed(4));
  }
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * PolyglotRootBridge.ts
 * Root WebAssembly & 60 FPS Runtime Bridge linking Poodle Ride Adventure's browser loop
 * with compiled ./Assets/WebAssembly/*.wasm and ./Assets/Assembly/*.wasm artifacts.
 */

export const ROOT_60FPS_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0d, 0x01, 0x0b, 0x00,
  0x20, 0x00, 0x41, 0xe8, 0x07, 0x6c, 0x20, 0x01, 0x6d, 0x0b,
]);

export type AssetWasmModulePath =
  | './Assets/WebAssembly/pra_60fps_pacer.wasm'
  | './Assets/WebAssembly/pra_vector_physics.wasm'
  | './Assets/WebAssembly/pra_audio_gain.wasm'
  | './Assets/Assembly/pra_kernel_dispatch.wasm';

export class PolyglotRootBridge {
  public static readonly TARGET_FPS = 60;
  public static readonly FRAME_BUDGET_MS = 1000 / 60;
  private static wasmCache = new Map<string, ((a: number, b: number) => number)>();

  public static async loadAssetWasm(assetPath: AssetWasmModulePath): Promise<((a: number, b: number) => number) | null> {
    if (this.wasmCache.has(assetPath)) {
      return this.wasmCache.get(assetPath)!;
    }
    if (typeof WebAssembly === 'undefined' || typeof fetch === 'undefined') {
      return null;
    }
    try {
      const response = await fetch(assetPath);
      if (!response.ok) return null;
      const bytes = await response.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        const typed = fn as (a: number, b: number) => number;
        this.wasmCache.set(assetPath, typed);
        return typed;
      }
    } catch {
      return null;
    }
    return null;
  }

  public static async warmEmbeddedRootWasm(): Promise<((a: number, b: number) => number) | null> {
    if (this.wasmCache.has('root')) {
      return this.wasmCache.get('root')!;
    }
    if (typeof WebAssembly === 'undefined') return null;
    try {
      const { instance } = await WebAssembly.instantiate(ROOT_60FPS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        const typed = fn as (a: number, b: number) => number;
        this.wasmCache.set('root', typed);
        return typed;
      }
    } catch {
      return null;
    }
    return null;
  }
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Description/PolyglotBridge.ts
 * Domain-calibrated WebAssembly + 60 FPS Polyglot Runtime Bridge (characters).
 */

export const CHARACTERS_POODLES_ANNINNE_AMELIA_ROSE_JULISUS_DESCRIPTION_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00, 0x0a, 0x0c, 0x01, 0x0a, 0x00, 0x20, 0x00, 0x41, 0x3c, 0x6c, 0x20, 0x01, 0x6a, 0x0b
]);

export class CharactersPoodlesAnninneAmeliaRoseJulisusDescriptionPolyglotBridge {
  public static readonly TARGET_FPS = 60;
  public static readonly FRAME_BUDGET_MS = 1000 / 60;
  public static readonly DOMAIN = 'characters';
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(CHARACTERS_POODLES_ANNINNE_AMELIA_ROSE_JULISUS_DESCRIPTION_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  public static executeWasmKernel(a: number, b: number): number {
    const ia = Math.trunc(a);
    const ib = Math.trunc(b) || 1;
    if (this.wasmOp) {
      return this.wasmOp(ia, ib);
    }
    return ia * 60 + ib;
  }

  public static normalize60FpsDelta(rawDeltaMs: number): number {
    const clamped = Math.min(Math.max(rawDeltaMs, 1.0), 50.0);
    return clamped / this.FRAME_BUDGET_MS;
  }
}

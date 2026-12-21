/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Sound/SoundPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Components/Sound acoustic echo timing & gain blending.
 */
import { ComputeResult } from '../../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../../Computer_Science';

/** Valid WASM module exporting `op(primaryMs: i32, secondaryMs: i32) -> i32` = (primary*3 + secondary)/4 */
export const COMPONENT_SOUND_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0f, 0x01, 0x0d, 0x00,
  0x20, 0x00, 0x41, 0x03, 0x6c, 0x20, 0x01, 0x6a, 0x41, 0x04, 0x6d, 0x0b,
]);

export class ComponentSoundNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(COMPONENT_SOUND_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static blendAcousticDelayMsWasm(directMs: number, reflectedMs: number): number {
    return this.wasmOp
      ? this.wasmOp(Math.round(directMs), Math.round(reflectedMs))
      : Math.trunc((directMs * 3 + reflectedMs) / 4);
  }

  public static validateGainRust(gain: number): ComputeResult<number> {
    return RustSafeMath.checkedFinite(gain, 0.0, 1.5, 'sound.gain');
  }

  public static synthesizeHarmonicTableC(sampleCount: number, fundamentalHz: number, sampleRate = 48000): Float32Array | null {
    const alloc = new ArenaBumpAllocator(Math.max(1024, sampleCount * 4 + 32));
    const res = alloc.allocateFloat32(sampleCount);
    if (!res.ok) return null;
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleRate;
      res.value[i] = Math.sin(2 * Math.PI * fundamentalHz * t) * Math.exp(-3.5 * t);
    }
    return res.value;
  }

  public static selectActiveEmittersCSharp<T extends { gain: number }>(emitters: Iterable<T>): T[] {
    return LazySequence.from(emitters).where((e) => e.gain > 0.005).take(8).toArray();
  }

  public static computeSpectralEnergyPython(amplitudes: number[]): number {
    return Number(new NdVectorFloat64(amplitudes).l2Norm().toFixed(4));
  }
}

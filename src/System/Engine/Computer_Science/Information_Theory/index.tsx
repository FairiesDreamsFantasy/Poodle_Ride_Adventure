/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Computer_Science/Information_Theory/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Information-Theoretic Primitives:
 * - Shannon Entropy H(X) & Kullback-Leibler Divergence
 * - Run-Length Encoding (RLE) lossless compression
 * - Morton Z-Order Curve spatial hashing (interleaved bit coordinates)
 * - Hamming distance bit integrity verification
 */

export class InformationTheoryEngine {
  /**
   * Shannon Entropy H(X) = -sum(p_i * log2(p_i)) in bits.
   */
  public static shannonEntropy(probabilities: readonly number[]): number {
    let h = 0;
    for (const p of probabilities) {
      if (p > 0) {
        h -= p * Math.log2(p);
      }
    }
    return h;
  }

  /**
   * Kullback-Leibler Divergence D_KL(P || Q) in bits.
   */
  public static klDivergence(p: readonly number[], q: readonly number[]): number {
    const len = Math.min(p.length, q.length);
    let div = 0;
    for (let i = 0; i < len; i++) {
      if (p[i] > 0 && q[i] > 0) {
        div += p[i] * Math.log2(p[i] / q[i]);
      }
    }
    return div;
  }

  /**
   * Lossless Run-Length Encoding over discrete sequences (e.g., lane history or tiles).
   */
  public static runLengthEncode<T>(seq: readonly T[]): Array<{ value: T; count: number }> {
    if (seq.length === 0) return [];
    const encoded: Array<{ value: T; count: number }> = [];
    let current = seq[0];
    let count = 1;
    for (let i = 1; i < seq.length; i++) {
      if (seq[i] === current) {
        count++;
      } else {
        encoded.push({ value: current, count });
        current = seq[i];
        count = 1;
      }
    }
    encoded.push({ value: current, count });
    return encoded;
  }

  public static runLengthDecode<T>(encoded: ReadonlyArray<{ value: T; count: number }>): T[] {
    const out: T[] = [];
    for (const run of encoded) {
      for (let i = 0; i < run.count; i++) {
        out.push(run.value);
      }
    }
    return out;
  }

  /**
   * 2D Morton Code (Z-Order curve) interleaving 16-bit X and Y into a 32-bit locality-preserving key.
   */
  public static morton2DEncode(x: number, y: number): number {
    const spread = (v: number): number => {
      let n = Math.max(0, Math.min(65535, Math.floor(v)));
      n = (n | (n << 8)) & 0x00ff00ff;
      n = (n | (n << 4)) & 0x0f0f0f0f;
      n = (n | (n << 2)) & 0x33333333;
      n = (n | (n << 1)) & 0x55555555;
      return n;
    };
    return (spread(x) | (spread(y) << 1)) >>> 0;
  }

  public static hammingDistance(a: number, b: number): number {
    let x = (a ^ b) >>> 0;
    let dist = 0;
    while (x !== 0) {
      x &= x - 1;
      dist++;
    }
    return dist;
  }
}

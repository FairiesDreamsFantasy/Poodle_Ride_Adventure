/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/CompressionAndHashEngine.ts
 *
 * Information Theory & Storage Integrity Engine:
 * - IEEE 802.3 CRC32 lookup table checksum
 * - FNV-1a 32-bit digest
 * - Run-Length Encoding (RLE) for procedural Uint8Array biome grids
 * - Compact LZ77 sliding-window compression for arena blueprints in bounded RAM
 */

import { LzwOrLz77CompressionResult } from './Types';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export class CompressionAndHashEngine {
  public static computeCRC32(bytes: Uint8Array): string {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
  }

  public static computeFNV1a32(bytes: Uint8Array): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      hash ^= bytes[i];
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  /** Run-Length Encodes a discrete procedural tile/biome grid into [count, value, ...] */
  public static encodeRLE(grid: Uint8Array): Uint16Array {
    if (grid.length === 0) return new Uint16Array(0);
    const out: number[] = [];
    let current = grid[0];
    let run = 1;

    for (let i = 1; i < grid.length; i++) {
      if (grid[i] === current && run < 65535) {
        run += 1;
      } else {
        out.push(run, current);
        current = grid[i];
        run = 1;
      }
    }
    out.push(run, current);
    return Uint16Array.from(out);
  }

  /** Decodes a Run-Length Encoded Uint16Array back into a raw Uint8Array grid */
  public static decodeRLE(encoded: Uint16Array): Uint8Array {
    let totalLen = 0;
    for (let i = 0; i < encoded.length; i += 2) {
      totalLen += encoded[i] || 0;
    }
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (let i = 0; i < encoded.length; i += 2) {
      const count = encoded[i] || 0;
      const val = encoded[i + 1] ?? 0;
      out.fill(val, cursor, cursor + count);
      cursor += count;
    }
    return out;
  }

  /**
   * Compact LZ77 sliding-window compressor for UTF-8 arena blueprints.
   * Format stream records:
   * - 0x00, literalByte (unmatched literal)
   * - 0x01, distHigh, distLow, length (backreference up to 4095 window, length 3..255)
   */
  public static compressUtf8LZ77(text: string): LzwOrLz77CompressionResult {
    const input = textEncoder.encode(text);
    const crc32 = this.computeCRC32(input);
    const fnv1a = this.computeFNV1a32(input);

    const out: number[] = [];
    const windowSize = 1024;
    const maxMatch = 255;
    let i = 0;

    while (i < input.length) {
      let bestLen = 0;
      let bestDist = 0;
      const searchStart = Math.max(0, i - windowSize);

      for (let j = searchStart; j < i; j++) {
        let matchLen = 0;
        while (
          matchLen < maxMatch &&
          i + matchLen < input.length &&
          input[j + matchLen] === input[i + matchLen]
        ) {
          matchLen += 1;
        }
        if (matchLen >= 4 && matchLen > bestLen) {
          bestLen = matchLen;
          bestDist = i - j;
          if (bestLen === maxMatch) break;
        }
      }

      if (bestLen >= 4) {
        out.push(0x01, (bestDist >> 8) & 0xff, bestDist & 0xff, bestLen & 0xff);
        i += bestLen;
      } else {
        out.push(0x00, input[i]);
        i += 1;
      }
    }

    const payload = Uint8Array.from(out);
    const ratio = input.length > 0 ? Number((payload.length / input.length).toFixed(3)) : 1;

    return {
      originalByteLength: input.length,
      compressedByteLength: payload.length,
      compressionRatio: ratio,
      crc32,
      fnv1a,
      payload,
    };
  }

  public static decompressUtf8LZ77(payload: Uint8Array, expectedCrc32?: string): string | null {
    const restored: number[] = [];
    let i = 0;
    while (i < payload.length) {
      const marker = payload[i++];
      if (marker === 0x00) {
        if (i >= payload.length) return null;
        restored.push(payload[i++]);
      } else if (marker === 0x01) {
        if (i + 2 >= payload.length) return null;
        const dist = (payload[i++] << 8) | payload[i++];
        const len = payload[i++];
        if (dist <= 0 || dist > restored.length) return null;
        for (let k = 0; k < len; k++) {
          restored.push(restored[restored.length - dist]);
        }
      } else {
        return null;
      }
    }

    const bytes = Uint8Array.from(restored);
    if (expectedCrc32 && this.computeCRC32(bytes) !== expectedCrc32) {
      return null;
    }
    return textDecoder.decode(bytes);
  }
}

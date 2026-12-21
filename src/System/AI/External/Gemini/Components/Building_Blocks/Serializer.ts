/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Building_Blocks/Serializer.ts
 *
 * Serializes and deserializes Gemini AI Building Block manifests.
 */

import { PreGeneratedWorldManifest } from './Types';
import { CompressionAndHashEngine, LzwOrLz77CompressionResult } from '../../Computer_Science';

export class GeminiBuildingBlockSerializer {
  public static serializeManifest(manifest: PreGeneratedWorldManifest): string {
    return JSON.stringify(manifest, null, 2);
  }

  public static deserializeManifest(rawJson: string): PreGeneratedWorldManifest | null {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.blocks)) {
        return parsed as PreGeneratedWorldManifest;
      }
      return null;
    } catch {
      return null;
    }
  }

  public static compressManifestEnvelope(manifest: PreGeneratedWorldManifest): LzwOrLz77CompressionResult {
    return CompressionAndHashEngine.compressUtf8LZ77(JSON.stringify(manifest));
  }

  public static decompressManifestEnvelope(
    payload: Uint8Array,
    expectedCrc32?: string
  ): PreGeneratedWorldManifest | null {
    const raw = CompressionAndHashEngine.decompressUtf8LZ77(payload, expectedCrc32);
    if (!raw) return null;
    return this.deserializeManifest(raw);
  }
}

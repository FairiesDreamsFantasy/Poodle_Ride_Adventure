/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/AILearningEngine.ts
 *
 * Self-improving Blueprint & Code Pattern Memory Bank for the Gemini module.
 * Allows Poodle Ride Adventure's AI subsystem (whether using free or paid API keys)
 * to extract mathematical feature vectors from generated arenas & pre-baked building blocks,
 * recall top matches via cosine similarity, and feed non-repetitive architectural context
 * into subsequent Gemini world generation calls without exceeding local storage budgets.
 */

import { CodePatternEntry, LearnedPromptContext } from './Types';
import { NdVectorFloat64 } from './PolyglotKernels';
import { SmartArenaConfig } from '../Smart_Arenas/Types';

const STORAGE_KEY = 'PRA_GEMINI_LEARNED_BLUEPRINTS_V1';
const MAX_PATTERNS = 24;
const MAX_STORAGE_BYTES = 48 * 1024;

const FEATURE_VOCABULARY = [
  'exploratory',
  'path',
  'hybrid',
  'garden',
  'manor',
  'sky',
  'starlight',
  'sanctuary',
  'gallery',
  'meadow',
  'timber',
  'stone',
  'mosaic',
  'courtyard',
  'observatory',
  'bridge',
] as const;

export class GeminiCodeLearningCache {
  private static memoryCache: CodePatternEntry[] | null = null;

  /** Converts arena themes/descriptions into a normalized 16-D feature vector */
  public static extractFeatureVector(text: string): number[] {
    const lower = (text || '').toLowerCase();
    const raw = FEATURE_VOCABULARY.map((term) => {
      const hits = lower.split(term).length - 1;
      return hits > 0 ? 1 + Math.log1p(hits) : 0;
    });
    const norm = new NdVectorFloat64(raw).l2Norm();
    if (norm <= 1e-9) return raw;
    return raw.map((v) => Number((v / norm).toFixed(4)));
  }

  public static loadPatterns(): CodePatternEntry[] {
    if (this.memoryCache) return this.memoryCache;
    if (typeof localStorage === 'undefined') {
      this.memoryCache = [];
      return this.memoryCache;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.memoryCache = [];
        return this.memoryCache;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.memoryCache = parsed.filter((item) => item && typeof item.arenaName === 'string').slice(0, MAX_PATTERNS);
        return this.memoryCache;
      }
    } catch {
      // Ignore malformed storage gracefully
    }
    this.memoryCache = [];
    return this.memoryCache;
  }

  public static recordGeneratedArena(
    arena: SmartArenaConfig,
    connectivityScore: number = 1.0,
    qualityScore: number = 1.0
  ): CodePatternEntry {
    const primary = arena.sectors[0];
    const widthFeet = primary?.widthFeet || 1600;
    const lengthFeet = primary?.lengthFeet || 1200;
    const renderStyle = primary?.renderStyle || 'Simulated_3-D';
    const featureText = `${arena.name} ${arena.theme} ${arena.category} ${primary?.surfaceType || ''} ${(primary?.visuals?.scenery || []).join(' ')}`;

    const entry: CodePatternEntry = {
      patternId: `pat_${arena.id}_${arena.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24)}`,
      arenaId: arena.id,
      arenaName: arena.name,
      category: arena.category,
      renderStyle,
      widthFeet,
      lengthFeet,
      sectorCount: arena.sectors.length,
      biomeTags: (primary?.visuals?.scenery || []).slice(0, 4),
      connectivityScore: Math.max(0, Math.min(1, Number(connectivityScore.toFixed(2)))),
      qualityScore: Math.max(0, Math.min(1, Number(qualityScore.toFixed(2)))),
      tokenWeights: this.extractFeatureVector(featureText),
      createdAt: arena.generatedAt || new Date().toISOString(),
    };

    const existing = this.loadPatterns().filter((p) => p.arenaId !== entry.arenaId);
    const updated = [entry, ...existing].slice(0, MAX_PATTERNS);
    this.persistPatterns(updated);
    return entry;
  }

  /** Computes cosine-similarity recommendations for the next Gemini world synthesis */
  public static buildLearnedContext(queryPrompt: string): LearnedPromptContext {
    const patterns = this.loadPatterns();
    if (patterns.length === 0) {
      return {
        sampleCount: 0,
        recommendedDimensions: { widthFeet: 1750, lengthFeet: 1450 },
        recommendedRenderStyle: 'Simulated_3-D',
        topThemes: ['Idrens Cedar Sanctuary', 'Celestial Pasture Courtyard'],
        avoidNames: [],
        summaryInstruction:
          'Generate an original multi-sector world avoiding 2000x2000 boxes, balancing exploratory courtyards with scenic paths.',
      };
    }

    const queryVec = new NdVectorFloat64(this.extractFeatureVector(queryPrompt));
    const scored = patterns
      .map((entry) => ({
        entry,
        similarity:
          entry.tokenWeights && entry.tokenWeights.length === FEATURE_VOCABULARY.length
            ? queryVec.cosineSimilarity(new NdVectorFloat64(entry.tokenWeights))
            : 0,
      }))
      .sort((a, b) => b.similarity + b.entry.qualityScore * 0.25 - (a.similarity + a.entry.qualityScore * 0.25));

    const avgWidth = Math.round(
      patterns.reduce((sum, p) => sum + (p.widthFeet || 1600), 0) / patterns.length
    );
    const avgLength = Math.round(
      patterns.reduce((sum, p) => sum + (p.lengthFeet || 1400), 0) / patterns.length
    );

    const best = scored[0]?.entry || patterns[0];
    const styles = ['Simulated_3-D', '3-D', '2-D', 'Pixelated', 'Hybrid'];
    const usedStyleCounts = new Map<string, number>();
    for (const p of patterns) {
      usedStyleCounts.set(p.renderStyle, (usedStyleCounts.get(p.renderStyle) || 0) + 1);
    }
    const freshestStyle =
      styles.slice().sort((a, b) => (usedStyleCounts.get(a) || 0) - (usedStyleCounts.get(b) || 0))[0] ||
      'Simulated_3-D';

    const avoidNames = patterns.slice(0, 6).map((p) => p.arenaName);
    const topThemes = Array.from(new Set(patterns.flatMap((p) => p.biomeTags))).slice(0, 4);

    // Ensure non-2000x2000 novelty
    const recWidth = avgWidth === 2000 && avgLength === 2000 ? 1820 : Math.max(880, Math.min(3100, avgWidth + 140));
    const recLength = Math.max(920, Math.min(3400, avgLength + 120));

    return {
      sampleCount: patterns.length,
      recommendedDimensions: { widthFeet: recWidth, lengthFeet: recLength },
      recommendedRenderStyle: freshestStyle,
      topThemes: topThemes.length > 0 ? topThemes : best.biomeTags,
      avoidNames,
      summaryInstruction: `Learned from ${patterns.length} prior blueprint(s). Prefer fresh render style "${freshestStyle}", dimensions near ${recWidth}ft x ${recLength}ft, and avoid repeating names: ${avoidNames.join(', ')}.`,
    };
  }

  private static persistPatterns(entries: CodePatternEntry[]): void {
    this.memoryCache = entries;
    if (typeof localStorage === 'undefined') return;
    try {
      let current = [...entries];
      let serialized = JSON.stringify(current);
      while (serialized.length > MAX_STORAGE_BYTES && current.length > 1) {
        current.pop();
        serialized = JSON.stringify(current);
      }
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota restrictions silently
    }
  }
}

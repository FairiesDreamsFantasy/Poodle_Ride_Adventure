/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Paradigms/MeaningfulNamerEngine.ts
 *
 * Evocative naming engine inspired by celestial bodies, Japanese sanctuaries,
 * Idrens literature, poetry, and architectural marvels.
 */

import { MeaningfulArenaTitle } from './Types';
import { ProceduralMathEngine } from './ProceduralMathEngine';

const EPITHETS = [
  'The Amber Blossom',
  'Whispering Cedar',
  'Celestial Poodle',
  'Sapphire Horizon',
  'Golden Pagoda',
  'Silent Mountain',
  'Emerald Velvet',
  'Radiant Starlight',
  'Harmony Courtyard',
  'Verdant Oasis',
  'Solstice Lantern',
  'Hinoki Breeze',
  'Luminous Prism',
  'Moonlit Clover',
  'Silver Bell',
  'Crystal Cascade',
];

const SANCTUARIES = [
  'Gallery of Idrens',
  'Shrine of the White Poodle',
  'Pavilion of Peaceful Echoes',
  'Sanctuary of Eternal Spring',
  'Garden of Poetic Reflections',
  'Retreat of the Starry Skies',
  'Domain of Honored Friends',
  'Courtyard of the Silver Bell',
  'Sanctuary of Velvet Pastures',
  'Temple of the Morning Mist',
  'Observatory of Aurora Borealis',
  'Promenade of Floating Lanterns',
  'Cloister of Sunlit Oaks',
  'Terrace of Gentle Winds',
];

const SUBTITLES = [
  'Where gentle echoes meet timeless tranquility',
  'Calibrated for mindful exploration and graceful canter',
  'Embraced by quiet morning mist and golden light',
  'Rooted in the poetry of peaceful rural pastures',
  'Framed by arched cedar pillars and polished stone paths',
  'Dedicated to the serene grace of faithful companions',
  'Guided by celestial starlight and balanced acoustics',
  'Sculpted with mathematical symmetry and open meadows',
];

const GENERIC_PATTERNS = new Set([
  'ai-generated arena',
  'ai generated arena',
  'generated arena',
  'smart arena',
  'untitled',
  'default arena',
]);

export class MeaningfulNamerEngine {
  public static isMeaningfulName(name: string): boolean {
    const trimmed = (name || '').trim().toLowerCase();
    return trimmed.length >= 4 && !GENERIC_PATTERNS.has(trimmed);
  }

  public static generateTitle(seed: number, customHint?: string): MeaningfulArenaTitle {
    const rng = ProceduralMathEngine.seededRandom(seed);
    const cleanedHint = (customHint || '').trim();
    if (cleanedHint && this.isMeaningfulName(cleanedHint)) {
      const sanctuary = SANCTUARIES[Math.floor(rng() * SANCTUARIES.length)];
      const poeticSubtitle = SUBTITLES[Math.floor(rng() * SUBTITLES.length)];
      const hasVenueWord = /(sanctuary|pavilion|gallery|garden|courtyard|shrine|observatory|promenade|terrace|pasture)/i.test(cleanedHint);
      return {
        epithet: cleanedHint,
        sanctuary,
        poeticSubtitle,
        fullName: hasVenueWord ? cleanedHint : `${cleanedHint} — ${sanctuary}`,
      };
    }

    const epithet = EPITHETS[Math.floor(rng() * EPITHETS.length)];
    const sanctuary = SANCTUARIES[Math.floor(rng() * SANCTUARIES.length)];
    const poeticSubtitle = SUBTITLES[Math.floor(rng() * SUBTITLES.length)];

    return {
      epithet,
      sanctuary,
      poeticSubtitle,
      fullName: `${epithet} ${sanctuary}`,
    };
  }
}

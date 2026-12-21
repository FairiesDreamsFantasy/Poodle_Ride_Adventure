/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Arena/Template/Inspirations/Real_World_Places/index.ts
 *
 * Meaningful Real-World-Inspired Fantasy Arena Templates & Geopolitical Boundary Guard.
 *
 * Calibrates AI-Generated worlds for Poodle Ride Adventure around fictional realms
 * inspired by meaningful real-world landscapes and architecture—strictly excluding
 * Iran, Russia, North Korea, and Saudi Arabia—and supporting Path-based,
 * Exploratory-based, Dual/Hybrid, Tunnel-Path, and Bridge-Connector configurations.
 */

import { ArenaTemplateArchetype } from '../../Types';

export const EXCLUDED_INSPIRATION_REGIONS = Object.freeze([
  'Iran',
  'Russia',
  'North Korea',
  'Saudi Arabia',
] as const);

const EXCLUDED_REGION_PATTERNS: readonly RegExp[] = Object.freeze([
  /\biran(?:ian)?\b/i,
  /\bislamic\s+republic\s+of\s+iran\b/i,
  /\brussia(?:n)?(?:\s+federation)?\b/i,
  /\bnorth\s+kor(?:ea|ia)(?:n)?\b/i,
  /\bdprk\b/i,
  /\bpyongyang\b/i,
  /\bsaudi(?:\s+arabia(?:n)?)?\b/i,
  /\bkingdom\s+of\s+saudi\s+arabia\b/i,
]);

export interface InspirationRegionCheckResult {
  allowed: boolean;
  matchedRegion: string | null;
  reason: string | null;
}

/**
 * O(1) deterministic guard verifying that a prompt or synthesized world description
 * honors the meaningful real-world inspiration boundary (strictly excluding
 * Iran, Russia, North Korea, and Saudi Arabia).
 */
export function checkAllowedRealWorldInspiration(text: string): InspirationRegionCheckResult {
  if (!text || typeof text !== 'string') {
    return { allowed: true, matchedRegion: null, reason: null };
  }
  const checks: Array<{ label: string; regex: RegExp }> = [
    { label: 'Iran', regex: EXCLUDED_REGION_PATTERNS[0] },
    { label: 'Iran', regex: EXCLUDED_REGION_PATTERNS[1] },
    { label: 'Russia', regex: EXCLUDED_REGION_PATTERNS[2] },
    { label: 'North Korea', regex: EXCLUDED_REGION_PATTERNS[3] },
    { label: 'North Korea', regex: EXCLUDED_REGION_PATTERNS[4] },
    { label: 'North Korea', regex: EXCLUDED_REGION_PATTERNS[5] },
    { label: 'Saudi Arabia', regex: EXCLUDED_REGION_PATTERNS[6] },
    { label: 'Saudi Arabia', regex: EXCLUDED_REGION_PATTERNS[7] },
  ];
  for (const entry of checks) {
    if (entry.regex.test(text)) {
      return {
        allowed: false,
        matchedRegion: entry.label,
        reason: `Real-world inspiration policy excludes "${entry.label}". Choose another meaningful real-world-inspired fantasy realm.`,
      };
    }
  }
  return { allowed: true, matchedRegion: null, reason: null };
}

export function isAllowedRealWorldInspiration(text: string): boolean {
  return checkAllowedRealWorldInspiration(text).allowed;
}

export function assertAllowedRealWorldInspiration(text: string): void {
  const verdict = checkAllowedRealWorldInspiration(text);
  if (!verdict.allowed) {
    throw new Error(verdict.reason || 'Disallowed real-world inspiration region.');
  }
}

export const REAL_WORLD_INSPIRATION_PROMPT_POLICY =
  'Design fictional fantasy worlds inspired by meaningful real-world places (such as terraced botanical sanctuaries, Caribbean limestone caverns, Kyoto moss gardens, Alpine meadows, and Mediterranean coastal promenades), strictly excluding Iran, Russia, North Korea, and Saudi Arabia. Support Path-based, Exploratory-based, Dual/Hybrid, or Bridge-Connector spatial configurations with gentle lighting glow and authentic architectural depth.';

export const REAL_WORLD_PLACES_INSPIRATION_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'real_world_the_great_garden',
    name: 'The Great Garden — Botanical Promenade & River Bridge',
    category: 'Inspirations',
    subcategory: 'Real_World_Places',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Hybrid',
    configurationProfile: 'Dual-Hybrid',
    realWorldInspiration: 'Kew & Blue Mountains Terraced Botanical Sanctuaries',
    gentleGlowColor: '#A7F3D0',
    hasSeriesOfPlants: true,
    hasFlowingRiverBelowPath: true,
    hasLargeFlowers: true,
    dimensions: { width: 1920, height: 1540 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.28,
    themePhrase:
      'Exploratory botanical garden with winding paths, series of plants, a connecting bridge path over a flowing constructed river, and a connected sanctuary of giant softly glowing flowers',
    surfaceType: 'stone-lined botanical pathways & spring turf above a constructed river aqueduct',
    acoustics: { reverbDecaySec: 0.56, helmholtzHz: 142, absorptionAlpha: 0.42, dopplerFactor: 0.99 },
    visuals: {
      fogDensity: 0.015,
      skyColor: '#134E4A',
      horizonColor: '#6EE7B7',
      scenery: [
        'series_of_botanical_plants',
        'connecting_bridge_path',
        'flowing_constructed_river_below',
        'large_glowing_flowers',
        'gentle_garden_glow',
      ],
      ambientLight: 0.92,
    },
    narrativeSeed:
      'An exploratory sanctuary engineered like classic layered spatial adventure worlds: winding garden paths lined with ordered series of plants lead onto a raised bridge path spanning a flowing constructed river into a connected garden sector of monumental softly glowing flowers.',
  },
  {
    id: 'real_world_rasta_cave',
    name: 'Rasta-Cave — Carved Lantern Cavern Path',
    category: 'Inspirations',
    subcategory: 'Real_World_Places',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Path',
    configurationProfile: 'Tunnel-Path',
    realWorldInspiration: 'Jamaican Cockpit Country Limestone Caverns',
    gentleGlowColor: '#FDE68A',
    hasMeaningfulCarvings: true,
    isTunnelLike: true,
    dimensions: { width: 140, height: 2200, laneCount: 3, laneWidthFeet: 38 },
    isOutdoor: false,
    material: 'Stone',
    primarySurfaceId: 'stone',
    substrateSurfaceId: 'bedrock',
    substrateCoupling: 0.72,
    themePhrase:
      'Path-based limestone cavern with meaningful ancestral wall carvings, a tunnel-like acoustic corridor, and recessed lights casting a gentle golden-emerald glow',
    surfaceType: 'hand-hewn limestone cavern floor over solid bedrock',
    acoustics: { reverbDecaySec: 1.48, helmholtzHz: 78, absorptionAlpha: 0.26, dopplerFactor: 1.02 },
    visuals: {
      fogDensity: 0.024,
      skyColor: '#1C1917',
      horizonColor: '#78350F',
      scenery: [
        'meaningful_cave_carvings',
        'tunnel_vault_arches',
        'gentle_glow_lanterns',
        'emerald_mineral_veins',
      ],
      ambientLight: 0.72,
    },
    narrativeSeed:
      'A serene path-based tunnel cavern carved with meaningful ancestral reliefs, illuminated by warm gentle-glow lights echoing softly through natural limestone acoustics.',
  },
  {
    id: 'real_world_kyoto_bamboo_courtyard',
    name: 'Arashiyama Whispering Bamboo & Moss Courtyard',
    category: 'Inspirations',
    subcategory: 'Real_World_Places',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Exploratory',
    configurationProfile: 'Exploratory',
    realWorldInspiration: 'Kyoto Arashiyama Bamboo & Temple Moss Gardens (Japan)',
    gentleGlowColor: '#BBF7D0',
    hasSeriesOfPlants: true,
    hasLargeFlowers: false,
    dimensions: { width: 1760, height: 1480 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'gravel',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.34,
    themePhrase:
      'Exploratory bamboo grove and raked stone courtyard inspired by Kyoto temple gardens with gentle paper-lantern glow',
    surfaceType: 'raked river gravel walkways and cedar moss borders',
    acoustics: { reverbDecaySec: 0.48, helmholtzHz: 164, absorptionAlpha: 0.52, dopplerFactor: 0.98 },
    visuals: {
      fogDensity: 0.017,
      skyColor: '#064E3B',
      horizonColor: '#A7F3D0',
      scenery: ['bamboo_colonnade', 'raked_gravel_courtyard', 'gentle_paper_lanterns'],
      ambientLight: 0.88,
    },
    narrativeSeed:
      'Quiet exploratory courtyards framed by tall swaying bamboo groves, stone footbridges, and softly glowing garden lanterns.',
  },
  {
    id: 'real_world_alpine_canal_promenade',
    name: 'Lauterbrunnen Terraced Meadow & Canal Walk',
    category: 'Inspirations',
    subcategory: 'Real_World_Places',
    renderStyle: 'Hybrid',
    movementMode: 'Hybrid',
    configurationProfile: 'Bridge-Connector',
    realWorldInspiration: 'Swiss Alpine Glacial Valley & Terraced Wildflower Meadows',
    gentleGlowColor: '#BAE6FD',
    hasSeriesOfPlants: true,
    hasFlowingRiverBelowPath: true,
    hasLargeFlowers: true,
    dimensions: { width: 1840, height: 1620 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.38,
    themePhrase:
      'Dual exploratory meadow and stone-arch canal bridge inspired by Alpine valleys with clear glacial water flowing below the path',
    surfaceType: 'alpine wildflower turf and timber bridge decking',
    acoustics: { reverbDecaySec: 0.62, helmholtzHz: 132, absorptionAlpha: 0.44, dopplerFactor: 1.0 },
    visuals: {
      fogDensity: 0.014,
      skyColor: '#0C4A6E',
      horizonColor: '#7DD3FC',
      scenery: ['alpine_wildflowers', 'arched_stone_bridge', 'clear_canal_stream'],
      ambientLight: 0.94,
    },
    narrativeSeed:
      'A crisp mountain meadow sanctuary combining exploratory botanical clearings with a timbered bridge path arching above a sparkling glacial channel.',
  },
];

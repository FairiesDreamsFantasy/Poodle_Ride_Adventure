/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Courses_And_Worlds/index.ts
 *
 * Modular Accessibility Inspector for World 1 (Levels 1-20), AI-Generated Smart Arenas,
 * StoryBook Decision Zone & Course Segments, Pixel Garden Gallop, Soca Path,
 * Princess Trinika's Riding Paths, and the Adventure Path chain.
 * Strictly zero raw X/Y coordinates or room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import { getWorld1BlueprintByArea } from '@/src/World/1/Progression';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const COURSE_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  AdventurePath: {
    North: 'long dirt Adventure Path stretching ahead toward the Hedge Path',
    South: 'back doorway returning to the Adventure House',
    East: 'three-story suburban houses and a neat sidewalk bordering the east side',
    West: 'lush flat grassland protected against poachers stretching to the west',
  },
  HedgePath: {
    North: 'green grass path lined with tall trimmed hedges leading toward the Rastafari Cave',
    South: 'pathway returning south to the Adventure Path',
    East: 'tall manicured green hedge wall',
    West: 'tall manicured green hedge wall',
  },
  RastafariCave: {
    North: 'white ceramic pathway winding through the illuminated cave toward the Overpass',
    South: 'cave entrance returning to the Hedge Path',
    East: 'smooth white cave wall adorned with animal carvings and cultural artifacts',
    West: 'smooth white cave wall adorned with cowboy and cowgirl art',
  },
  Overpass: {
    North: 'tiled concrete overpass leading toward the Suburb',
    South: 'pathway returning to the Rastafari Cave',
    East: '8-foot high safety barrier overlooking the farm fields below',
    West: '8-foot high safety barrier overlooking the farm fields below',
  },
  Suburb: {
    North: 'paved suburban avenue continuing toward the Open Trench',
    South: 'roadway returning to the Overpass',
    East: 'peaceful row of suburban homes and front yards',
    West: 'peaceful row of suburban homes and front yards',
  },
  OpenTrench: {
    North: 'ceramic-brick open trench pathway continuing north',
    South: 'pathway returning to the Suburb',
    East: 'tall ceramic brick retaining barrier',
    West: 'tall ceramic brick retaining barrier',
  },
  Soca_Path: {
    North: "winding three-lane dirt Soca Path climbing the hills toward Allison's Manor",
    South: 'hillside trail leading back toward the starting gateway',
    East: 'vibrant tropical hillside bordering the Soca Path',
    West: 'vibrant tropical hillside bordering the Soca Path',
  },
  Do_You_Remember_This: {
    North: 'calibrated three-lane paved arena track winding toward the Goal Gate',
    South: 'starting gate returning toward the Selector House',
    East: 'outer arena barrier rail lining the track',
    West: 'inner arena barrier rail lining the track',
  },
  PoodleRideStoryBookDecisionZone: {
    North: 'storybook archway opening onto the Poodle Ride Story Book Course',
    South: "warp return doorway leading back to Wanda's Warp House",
    East: 'warm hardwood storybook pavilion wall',
    West: 'warm hardwood storybook pavilion wall',
  },
  PrincessTrinikasPathDecisionZone: {
    North: "wooden gateway opening onto Princess Trinika's Riding Paths",
    South: 'return portal back to the Red Barn Warp House',
    East: 'ranch-style timber wall',
    West: 'ranch-style timber wall',
  },
  PrincessTrinikasRidingPaths: {
    North: "open dirt equestrian trail of Princess Trinika's Riding Paths",
    South: 'trailhead returning to the decision zone',
    East: 'wooden ranch fencing and rolling fields',
    West: 'wooden ranch fencing and rolling fields',
  },
  PixelGardenGallopDecisionZone: {
    North: 'garden archway opening onto the Pixel Garden Gallop courses',
    South: 'return gateway back to the warp hub',
    East: 'pixelated hedge border',
    West: 'pixelated hedge border',
  },
  PortalTunnel: {
    North: 'glowing portal exit at the far end of the stone tunnel',
    South: 'glowing portal entrance behind you',
    East: 'arched stone tunnel wall',
    West: 'arched stone tunnel wall',
  },
  ElevatedPath: {
    North: 'elevated timber walkway continuing ahead',
    South: 'elevated timber walkway behind you',
    East: 'safety handrail overlooking the grounds below',
    West: 'safety handrail overlooking the grounds below',
  },
};

export function getCourseOrWorldWallProfile(area: string): WallSetDescription | null {
  if (COURSE_WALL_PROFILES[area]) {
    return COURSE_WALL_PROFILES[area];
  }

  // Dynamic AI-Generated Smart Arenas
  if (area === 'AIGeneratedLevel' || area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    const label = geom?.sector?.name || 'AI-Generated Arena';
    const edgeText = (edge: 'North' | 'South' | 'East' | 'West'): string => {
      const portal = geom?.portals.find((p) => p.direction === edge);
      if (portal) return `${edge} wall of ${label} featuring the ${portal.label}`;
      if (edge === 'South') return `solid enclosed South perimeter wall of ${label} with no South exit`;
      return `${edge} perimeter wall of ${label}`;
    };
    return {
      North: edgeText('North'),
      South: edgeText('South'),
      East: edgeText('East'),
      West: edgeText('West'),
    };
  }

  // World 1 Levels 2-20
  const world1Bp = getWorld1BlueprintByArea(area);
  if (world1Bp) {
    if (world1Bp.arenaStyle === 'path-based') {
      return {
        North: `calibrated three-lane track of ${world1Bp.name} continuing toward the Goal Gate`,
        South: `starting threshold of ${world1Bp.name}`,
        East: `East safety rail bordering ${world1Bp.name}`,
        West: `West safety rail bordering ${world1Bp.name}`,
      };
    }
    return {
      North: `North perimeter wall of ${world1Bp.name} featuring the central North Portal Gate`,
      South: `South perimeter wall of ${world1Bp.name}`,
      East: `East perimeter wall of ${world1Bp.name}`,
      West: `West perimeter wall of ${world1Bp.name}`,
    };
  }

  // StoryBook & Pixel Garden Gallop dynamic course segments
  if (area.startsWith('PoodleRideStoryBook')) {
    return {
      North: 'storybook riding lane continuing toward the next chapter milestone and Goal Zone',
      South: 'storybook trail leading back toward the Decision Zone',
      East: 'decorated storybook lane border',
      West: 'decorated storybook lane border',
    };
  }
  if (area.startsWith('PixelGardenGallop_Course_')) {
    return {
      North: 'lush pixelated garden gallop lane leading toward the course finish',
      South: 'starting gate returning to the Pixel Garden Gallop Decision Zone',
      East: 'trimmed pixel-flower hedge border',
      West: 'trimmed pixel-flower hedge border',
    };
  }

  return null;
}

export function inspectCourseOrWorld(state: GameState): ArenaInspectionResult | null {
  const profile = getCourseOrWorldWallProfile(state.area);
  if (!profile) return null;
  const facing = normalizeCardinalDirection(state.direction);
  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}

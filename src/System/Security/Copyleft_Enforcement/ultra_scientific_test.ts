/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/ultra_scientific_test.ts
 *
 * Ultra-Scientific Test Suite for Poodle Ride Adventure Copyleft Enforcement
 * and Upgraded Nintendo Switch Unauthorized DRM Controlled Degradation invariants.
 */

import {
  evaluateCopyleftCompliance,
  OFFICIAL_DRM_FREE_URL,
  PIRATED_SWITCH_CARTRIDGE_CONFIG,
  LEVEL_1_FAIRY_SIGN_CONTENT,
  getDegradedCharacterSpec,
} from './General';
import { SWITCH_DRM_WATERMARK_DATA_URI } from './Switch_Degradation/SwitchWatermarkAsset';

export interface CopyleftTestResult {
  testName: string;
  passed: boolean;
  message: string;
}

export function runUltraScientificCopyleftTests(): CopyleftTestResult[] {
  const results: CopyleftTestResult[] = [];

  const mockEnv = (
    userAgent: string,
    winProps: Record<string, unknown>,
    href: string,
    protocol: string = 'https:'
  ) => {
    (globalThis as Record<string, unknown>).window = {
      location: { href, protocol },
      ...winProps,
    };
    (globalThis as Record<string, unknown>).navigator = {
      userAgent,
    };
  };

  const cleanupEnv = () => {
    delete (globalThis as Record<string, unknown>).window;
    delete (globalThis as Record<string, unknown>).navigator;
  };

  const runCase = (name: string, fn: () => { passed: boolean; message: string }) => {
    try {
      const outcome = fn();
      results.push({ testName: name, ...outcome });
    } catch (err: unknown) {
      results.push({
        testName: name,
        passed: false,
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      cleanupEnv();
    }
  };

  runCase('Standard Open Browser Compliance', () => {
    mockEnv(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
      {},
      OFFICIAL_DRM_FREE_URL,
      'https:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed: res.isCompliant && res.platformType === 'PC_OPEN_BROWSER',
      message: `platform=${res.platformType}, compliant=${res.isCompliant}`,
    };
  });

  runCase('Authorized Homebrew Device Compliance', () => {
    mockEnv(
      'Mozilla/5.0 (Nintendo Switch; HomebrewMenu) RetroArch',
      { __FDF_HOMEBREW_AUTHENTICATED__: true },
      'https://local/homebrew',
      'https:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed: res.isCompliant && res.platformType === 'HOMEBREW_DEVICE',
      message: `platform=${res.platformType}, compliant=${res.isCompliant}`,
    };
  });

  runCase('Nintendo Switch DRM Cartridge Detection', () => {
    mockEnv(
      'Mozilla/5.0 (Nintendo Switch; WebCore) AppleWebKit/601.1 (KHTML, like Gecko)',
      { __NINTENDO_CARTRIDGE__: true, __SWITCH_CARTRIDGE_DRM__: true },
      'https://local/switch_cart',
      'https:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed:
        !res.isCompliant &&
        res.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE' &&
        res.canRideCraftedPoodles === false &&
        Boolean(res.enforcementMessage?.includes(OFFICIAL_DRM_FREE_URL)),
      message: `platform=${res.platformType}, canRideCraftedPoodles=${res.canRideCraftedPoodles}`,
    };
  });

  runCase('Server-Side DRM Detection', () => {
    mockEnv('Mozilla/5.0', { __SERVER_DRM__: true }, 'https://malicious-drm.example/play', 'https:');
    const res = evaluateCopyleftCompliance();
    return {
      passed:
        !res.isCompliant &&
        res.platformType === 'SERVER_SIDE_DRM' &&
        Boolean(res.enforcementMessage?.includes(OFFICIAL_DRM_FREE_URL)),
      message: `platform=${res.platformType}`,
    };
  });

  runCase('Physical Optical Disc DRM Detection', () => {
    mockEnv('Mozilla/5.0', { __SECURE_DISC__: true }, 'file:///cdrom/game/index.html', 'file:');
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'PHYSICAL_OPTICAL_DISC_DRM',
      message: `platform=${res.platformType}`,
    };
  });

  runCase('Closed Digital Download Binary Wrapper Detection', () => {
    mockEnv('Mozilla/5.0', { electron: true }, 'https://local/app', 'https:');
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'DIGITAL_DOWNLOAD_DRM',
      message: `platform=${res.platformType}`,
    };
  });

  runCase('VHS Tape Analog DRM Detection', () => {
    mockEnv(
      'Mozilla/5.0',
      { __VHS_DATA_SESSION__: true, __MACROVISION_ACTIVE__: true },
      'file:///vhs_tape/index.html',
      'file:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'VHS_TAPE_DRM',
      message: `platform=${res.platformType}`,
    };
  });

  runCase('Audio Cassette Tone DRM Detection', () => {
    mockEnv(
      'Mozilla/5.0',
      { __CASSETTE_DATA_SESSION__: true, __FSK_TONE_GATE__: true },
      'file:///cassette/index.html',
      'file:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'AUDIO_CASSETTE_DRM',
      message: `platform=${res.platformType}`,
    };
  });

  runCase('Closed Proprietary Console Wrapper Detection', () => {
    mockEnv('PlayStation CustomShell', { PlayStation: true }, 'https://psn.local/app', 'https:');
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'CLOSED_PROPRIETARY_DRM_CONSOLE',
      message: `platform=${res.platformType}, sig=${res.detectedSignature}`,
    };
  });

  runCase('Upgraded Switch Controlled Degradation & Watermark Invariants', () => {
    const cfg = PIRATED_SWITCH_CARTRIDGE_CONFIG;
    const josh = getDegradedCharacterSpec('Josh');
    const simone = getDegradedCharacterSpec('Simone');
    const joseph = getDegradedCharacterSpec('Joseph');
    const susan = getDegradedCharacterSpec('Susan');

    const valid =
      cfg.officialFreeUrl === 'https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure' &&
      cfg.showBottomRightWatermark === true &&
      SWITCH_DRM_WATERMARK_DATA_URI.startsWith('data:image/png;base64,') &&
      cfg.inventoryEnabled === false &&
      cfg.cruiseControlEnabled === false &&
      cfg.pettingEnabled === false &&
      cfg.leaningEnabled === false &&
      cfg.collarGraspEnabled === false &&
      cfg.pauseResumeEnabled === false &&
      cfg.dedicatedHudBarEnabled === false &&
      cfg.visualHudOnCanvas === true &&
      cfg.fullScreenCanvas === true &&
      cfg.carriagePovAllowed === false &&
      cfg.soundMenuExcludesElegantSynths === true &&
      cfg.renderMode === 'PIXELATED_2D_ONLY' &&
      cfg.allowedRiders.join(',') === 'Josh,Joseph,Simone,Susan' &&
      josh.maxLevel === 26 &&
      simone.maxLevel === 26 &&
      joseph.maxLevel === 13 &&
      susan.maxLevel === 13 &&
      cfg.allowedPoodles.join(',') === 'Olga-Olivia,Chloe Joseph Gray-Michaels' &&
      cfg.rastaManorSurfaceFeet.width === 100 &&
      cfg.rastaManorSurfaceFeet.height === 100 &&
      cfg.foyerSpawnFeet.x === 50 &&
      cfg.foyerSpawnFeet.y === 50 &&
      cfg.foyerSpawnFeet.facing === 'North' &&
      cfg.foyerHasSkyWalkway === false &&
      cfg.foyerShrunkStandardPoodles.length === 4 &&
      cfg.level1Fairy.totalHeightInches === 84 &&
      LEVEL_1_FAIRY_SIGN_CONTENT.heading === 'Playing this game?';

    return {
      passed: valid,
      message: `riders=${cfg.allowedRiders.join('/')}, riderMax=26, cartMax=13, watermarkLen=${SWITCH_DRM_WATERMARK_DATA_URI.length}`,
    };
  });

  return results;
}

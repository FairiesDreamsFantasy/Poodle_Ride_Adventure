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
import {
  detectOS,
  isDOSBrowser,
  checkBrowserSupport,
} from './Browsers_And_OS';
import { isSupportedFirmwareOrBIOS } from './Firmware_And_BIOS';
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

  runCase('Closed Digital Download Binary Wrapper DRM Detection (Two-Factor)', () => {
    mockEnv(
      'Mozilla/5.0',
      { electron: true, __DIGITAL_DOWNLOAD_DRM__: true },
      'https://closed-store.example/app',
      'https:'
    );
    const res = evaluateCopyleftCompliance();
    return {
      passed: !res.isCompliant && res.platformType === 'DIGITAL_DOWNLOAD_DRM',
      message: `platform=${res.platformType}`,
    };
  });

  runCase('Legitimate DRM-Free GPL v3 Desktop & Mobile Fork Wrappers (Electron/Tauri/Capacitor)', () => {
    const wrappers: Array<{ label: string; winProps: Record<string, unknown>; protocol: string }> = [
      { label: 'Electron', winProps: { electron: true }, protocol: 'https:' },
      { label: 'Tauri', winProps: { __TAURI__: true }, protocol: 'tauri:' },
      { label: 'Capacitor', winProps: { Capacitor: true }, protocol: 'capacitor:' },
    ];
    for (const w of wrappers) {
      mockEnv('Mozilla/5.0 (X11; Linux x86_64) Chrome/128.0', w.winProps, `${w.protocol}//localhost/app`, w.protocol);
      const res = evaluateCopyleftCompliance();
      if (!res.isCompliant || res.platformType !== 'PC_OPEN_BROWSER' || !res.forkAssessment?.isLegitimateOpenDistribution) {
        return { passed: false, message: `Failed for DRM-free ${w.label} fork: platform=${res.platformType}` };
      }
      cleanupEnv();
    }
    return { passed: true, message: 'DRM-free Electron, Tauri, and Capacitor GPL v3 forks permitted' };
  });

  runCase('Legitimate Third-Party Web Forks, Localhost & Offline file:// Distributions', () => {
    const origins = [
      { href: 'https://community-fork.codeberg.page/poodle-ride/', protocol: 'https:' },
      { href: 'http://localhost:3000/', protocol: 'http:' },
      { href: 'file:///home/player/Poodle_Ride_Adventure/index.html', protocol: 'file:' },
    ];
    for (const o of origins) {
      mockEnv('Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0', {}, o.href, o.protocol);
      const res = evaluateCopyleftCompliance();
      if (!res.isCompliant || res.platformType !== 'PC_OPEN_BROWSER') {
        return { passed: false, message: `Blocked legitimate origin ${o.href}` };
      }
      cleanupEnv();
    }
    return { passed: true, message: 'Third-party forks, localhost, and offline file:// all permitted' };
  });

  runCase('Privacy-Hardened & Open Browsers + Open Operating Systems (Zero False Positives)', () => {
    const agents = [
      '', // Stripped UA
      'Mozilla/5.0 (Windows NT 10.0; rv:128.0) Gecko/20100101 Firefox/128.0', // Tor Browser / RFP
      'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 LibreWolf/128.0',
      'Mozilla/5.0 (X11; FreeBSD amd64) AppleWebKit/537.36 (KHTML, like Gecko) Brave/1.69',
      'Mozilla/5.0 (X11; OpenBSD amd64) AppleWebKit/605.1.15 (KHTML, like Gecko) Epiphany/46.0',
      'Mozilla/5.0 (X11; Haiku x86_64) AppleWebKit/537.36 Ladybird/1.0',
      'Mozilla/5.0 (Linux; Android 14; GrapheneOS) AppleWebKit/537.36 Chromium/128.0',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 Safari/605.1.15',
    ];
    for (const ua of agents) {
      mockEnv(ua, {}, 'https://community.example/play', 'https:');
      const res = evaluateCopyleftCompliance();
      if (!res.isCompliant || res.platformType !== 'PC_OPEN_BROWSER') {
        return { passed: false, message: `False positive on UA="${ua}" -> ${res.platformType}` };
      }
      cleanupEnv();
    }
    return { passed: true, message: `All ${agents.length} privacy/open browsers & OSes permitted` };
  });

  runCase('FreeDOS & DOS Community Browsers, Emulators & Offline Drive Paths', () => {
    const dosCases = [
      {
        label: 'FreeDOS + Arachne (C: offline)',
        ua: 'xChaos_Arachne/5.1.97 (FreeDOS; DOS32)',
        href: 'file:///c:/poodle/index.html',
        protocol: 'file:',
        expectDOSBrowser: true,
        expectDOSDrive: true,
      },
      {
        label: 'FreeDOS + Dillo-DOS',
        ua: 'Dillo/3.0.5 (FreeDOS; Dillo-DOS)',
        href: 'file:///c:/games/poodle/index.html',
        protocol: 'file:',
        expectDOSBrowser: true,
        expectDOSDrive: true,
      },
      {
        label: 'FreeDOS + Links2',
        ua: 'Links (2.29; FreeDOS i686; text)',
        href: 'https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure',
        protocol: 'https:',
        expectDOSBrowser: true,
        expectDOSDrive: false,
      },
      {
        label: 'DOSBox-X + Lynx',
        ua: 'Lynx/2.9.0 (DOSBox-X; FreeDOS)',
        href: 'file:///c:/poodle/index.html',
        protocol: 'file:',
        expectDOSBrowser: true,
        expectDOSDrive: true,
      },
      {
        label: 'DOSEMU2 + Clean DRM-Free CD-ROM',
        ua: 'NetSurf/3.11 (DOSEMU2; FreeDOS)',
        href: 'file:///d:/cdrom/poodle/index.html',
        protocol: 'file:',
        expectDOSBrowser: true,
        expectDOSDrive: true,
      },
    ];

    for (const c of dosCases) {
      mockEnv(c.ua, {}, c.href, c.protocol);
      const res = evaluateCopyleftCompliance();
      const detected = detectOS(c.ua, 'FreeDOS');
      if (
        !res.isCompliant ||
        res.platformType !== 'PC_OPEN_BROWSER' ||
        res.browserAndOS?.osId !== 'freedos' ||
        !res.browserAndOS?.isFreeDOS ||
        res.browserAndOS?.isDOSBrowser !== c.expectDOSBrowser ||
        detected !== 'FreeDOS' ||
        !isDOSBrowser(c.ua) ||
        !checkBrowserSupport(c.ua) ||
        Boolean(res.forkAssessment?.isDOSOfflineDrive) !== c.expectDOSDrive
      ) {
        return {
          passed: false,
          message: `Failed on ${c.label}: compliant=${res.isCompliant}, osId=${res.browserAndOS?.osId}, detected=${detected}`,
        };
      }
      cleanupEnv();
    }
    return {
      passed: true,
      message: `All ${dosCases.length} FreeDOS/DOS browsers, emulators & offline drive paths permitted`,
    };
  });

  runCase('Open-Source OEM Pre-Installed Machines (FreeDOS, Linux Mint, Pop!_OS, TUXEDO, Trisquel, ReactOS)', () => {
    const oemCases = [
      {
        label: 'FreeDOS OEM Laptop',
        ua: 'xChaos_Arachne/5.1.97 (FreeDOS; FreeDOS-OEM)',
        href: 'file:///c:/freedos/poodle/index.html',
        protocol: 'file:',
        expectOS: 'FreeDOS',
      },
      {
        label: 'Linux Mint OEM Desktop',
        ua: 'Mozilla/5.0 (X11; Linux x86_64; Linux Mint) Firefox/128.0',
        href: 'file:///usr/share/games/poodle/index.html',
        protocol: 'file:',
        expectOS: 'Linux Mint',
      },
      {
        label: 'System76 Pop!_OS OEM',
        ua: 'Mozilla/5.0 (X11; Linux x86_64; Pop!_OS System76) Firefox/128.0',
        href: 'file:///opt/poodle/index.html',
        protocol: 'file:',
        expectOS: 'Linux',
      },
      {
        label: 'TUXEDO OS OEM',
        ua: 'Mozilla/5.0 (X11; Linux x86_64; TUXEDO) Chrome/128.0',
        href: 'file:///oem/poodle/index.html',
        protocol: 'file:',
        expectOS: 'Linux',
      },
      {
        label: 'Trisquel FSF-Free OEM',
        ua: 'Mozilla/5.0 (X11; Linux x86_64; Trisquel) Firefox/128.0',
        href: 'file:///usr/share/games/poodle/index.html',
        protocol: 'file:',
        expectOS: 'Linux',
      },
      {
        label: 'ReactOS OEM',
        ua: 'Mozilla/5.0 (ReactOS; OEM-Install) Firefox/115.0',
        href: 'file:///c:/oem/poodle/index.html',
        protocol: 'file:',
        expectOS: 'ReactOS',
      },
    ];

    for (const c of oemCases) {
      mockEnv(c.ua, {}, c.href, c.protocol);
      const res = evaluateCopyleftCompliance();
      const detected = detectOS(c.ua);
      if (
        !res.isCompliant ||
        res.platformType !== 'PC_OPEN_BROWSER' ||
        !res.oemAssessment?.isOpenOEMInstall ||
        res.forkAssessment?.channel !== 'OPEN_OEM_PREINSTALL' ||
        detected !== c.expectOS
      ) {
        return {
          passed: false,
          message: `Failed on ${c.label}: compliant=${res.isCompliant}, oem=${res.oemAssessment?.isOpenOEMInstall}, channel=${res.forkAssessment?.channel}, detected=${detected}`,
        };
      }
      cleanupEnv();
    }

    // Verify injected DRM on an OEM machine is STILL blocked
    mockEnv(
      'Mozilla/5.0 (X11; Linux x86_64; Linux Mint) Firefox/128.0',
      { __SERVER_DRM__: true },
      'file:///usr/share/games/poodle/index.html',
      'file:'
    );
    const blockedRes = evaluateCopyleftCompliance();
    if (blockedRes.isCompliant || blockedRes.platformType !== 'SERVER_SIDE_DRM') {
      return { passed: false, message: 'Injected server DRM on OEM machine must still be blocked' };
    }

    return {
      passed: true,
      message: `All ${oemCases.length} open-source OEM pre-installs permitted & injected DRM still blocked`,
    };
  });

  runCase('Universal Firmware & BIOS Support (Legacy, Open-Source, Modern UEFI, Custom, Other)', () => {
    const biosCases = [
      { label: 'Legacy BIOS', winProps: { __BIOS_TYPE__: 'legacy-bios' }, expectCat: 'LEGACY_BIOS' },
      { label: 'Open-Source BIOS (Coreboot)', winProps: { __BIOS_TYPE__: 'coreboot' }, expectCat: 'OPEN_SOURCE_BIOS' },
      { label: 'Open-Source BIOS (Libreboot)', winProps: { __LIBREBOOT_FIRMWARE__: true }, expectCat: 'OPEN_SOURCE_BIOS' },
      { label: 'Open-Source Firmware (SeaBIOS/U-Boot)', winProps: { __BIOS_TYPE__: 'u-boot' }, expectCat: 'OPEN_SOURCE_BIOS' },
      { label: 'Modern UEFI', winProps: { __BIOS_TYPE__: 'uefi' }, expectCat: 'MODERN_UEFI' },
      { label: 'Custom BIOS', winProps: { __BIOS_TYPE__: 'custom-bios' }, expectCat: 'CUSTOM_BIOS' },
      { label: 'Other / Unreported Browser BIOS', winProps: {}, expectCat: 'OTHER_OR_UNREPORTED_BIOS' },
    ];

    for (const b of biosCases) {
      mockEnv('Mozilla/5.0 (X11; Linux x86_64) Firefox/128.0', b.winProps, 'https://community.example/play', 'https:');
      const res = evaluateCopyleftCompliance();
      if (
        !res.isCompliant ||
        res.platformType !== 'PC_OPEN_BROWSER' ||
        !res.firmwareAssessment?.isSupported ||
        res.firmwareAssessment?.category !== b.expectCat ||
        !isSupportedFirmwareOrBIOS()
      ) {
        return {
          passed: false,
          message: `Failed on ${b.label}: compliant=${res.isCompliant}, cat=${res.firmwareAssessment?.category}`,
        };
      }
      cleanupEnv();
    }
    return {
      passed: true,
      message: `All ${biosCases.length} BIOS/UEFI firmware categories permitted`,
    };
  });

  runCase('Modified Gaming Consoles & Open Linux Handhelds (Homebrew Compliance)', () => {
    const consoles: Array<{ label: string; ua: string; winProps: Record<string, unknown> }> = [
      { label: 'Modded Switch (Atmosphere/Switchroot)', ua: 'Mozilla/5.0 (Nintendo Switch; Switchroot Linux) Atmosphere', winProps: { nx: true } },
      { label: 'Modded Wii (Homebrew Channel)', ua: 'Mozilla/5.0 (Nintendo Wii; Homebrew Channel)', winProps: {} },
      { label: 'Modded Wii U (Aroma)', ua: 'Mozilla/5.0 (Nintendo WiiU; Aroma)', winProps: {} },
      { label: 'Modded 3DS (Luma3DS)', ua: 'Mozilla/5.0 (Nintendo 3DS; Luma3DS)', winProps: {} },
      { label: 'Modded PS Vita (HENkaku)', ua: 'Mozilla/5.0 (PlayStation Vita; HENkaku VitaShell)', winProps: { PlayStation: true } },
      { label: 'Modded PlayStation (GoldHEN)', ua: 'Mozilla/5.0 (PlayStation 4; GoldHEN PS4-Linux)', winProps: { PlayStation: true } },
      { label: 'Modded Xbox (Dev Mode Homebrew)', ua: 'Mozilla/5.0 (Xbox; XboxDevMode Homebrew)', winProps: { Xbox: true } },
      { label: 'Steam Deck (SteamOS)', ua: 'Mozilla/5.0 (X11; Linux x86_64; SteamOS; Steam Deck)', winProps: {} },
      { label: 'Miyoo (OnionOS)', ua: 'Mozilla/5.0 (Linux; Miyoo OnionOS)', winProps: {} },
      { label: 'Anbernic (ArkOS)', ua: 'Mozilla/5.0 (Linux; Anbernic ArkOS)', winProps: {} },
    ];
    for (const c of consoles) {
      mockEnv(c.ua, c.winProps, 'https://local/homebrew', 'https:');
      const res = evaluateCopyleftCompliance();
      if (!res.isCompliant || res.platformType !== 'HOMEBREW_DEVICE') {
        return { passed: false, message: `Failed on ${c.label}: compliant=${res.isCompliant}, platform=${res.platformType}` };
      }
      cleanupEnv();
    }
    return { passed: true, message: `All ${consoles.length} modded consoles & open handhelds permitted as HOMEBREW_DEVICE` };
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

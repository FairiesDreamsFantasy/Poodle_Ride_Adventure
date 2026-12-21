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
  verifyRuntimeLicenseSeal,
  CANONICAL_LICENSE_SEAL,
} from './General';
import { verifyGpl3OrLaterSpdxHeader } from './DRM_Media_Fingerprint';
import {
  detectOS,
  isDOSBrowser,
  checkBrowserSupport,
} from './Browsers_And_OS';
import { isSupportedFirmwareOrBIOS } from './Firmware_And_BIOS';
import { SWITCH_DRM_WATERMARK_DATA_URI } from './Switch_Degradation/SwitchWatermarkAsset';
import {
  buildCopyleftWasmBinary,
  isWasmCopyleftEngineActive,
  evaluateComplianceViaWasm,
} from './Native_And_Offline/WebAssembly/WasmCopyleftBridge';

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

  runCase('Passive Browser EME API & Open Forks Immune to DRM Media Fingerprinting', () => {
    // 1. Standard Firefox/Chrome/Linux Mint exposing passive navigator.requestMediaKeySystemAccess MUST pass cleanly
    mockEnv(
      'Mozilla/5.0 (X11; Linux x86_64; Linux Mint) Firefox/128.0',
      {},
      'https://community-fork.codeberg.page/poodle-ride/',
      'https:'
    );
    ((globalThis as Record<string, any>).navigator).requestMediaKeySystemAccess = async () => {
      throw new Error('Must not be called passively');
    };
    const passiveRes = evaluateCopyleftCompliance();
    cleanupEnv();

    // 2. Modified open-source GPL v3 fork WITHOUT DRM locks MUST pass cleanly
    mockEnv(
      'Mozilla/5.0 (X11; Linux x86_64) LibreWolf/128.0',
      { __COMMUNITY_FORK_CUSTOM_MODS__: true, electron: true },
      'file:///home/player/custom-fork/index.html',
      'file:'
    );
    const openForkRes = evaluateCopyleftCompliance();

    const ok =
      passiveRes.isCompliant &&
      passiveRes.platformType === 'PC_OPEN_BROWSER' &&
      passiveRes.drmMediaFingerprint?.fingerprintId === 'NONE' &&
      passiveRes.drmMediaFingerprint?.isUnauthorizedDRMMedia === false &&
      passiveRes.drmMediaFingerprint?.passiveBrowserCapabilitiesPreserved === true &&
      passiveRes.drmMediaFingerprint?.playerPrivacyProtected === true &&
      openForkRes.isCompliant &&
      openForkRes.drmMediaFingerprint?.fingerprintId === 'NONE' &&
      openForkRes.drmMediaFingerprint?.isLegitimateOpenForkSafe === true;

    return {
      passed: ok,
      message: `passiveFP=${passiveRes.drmMediaFingerprint?.fingerprintId}, openForkFP=${openForkRes.drmMediaFingerprint?.fingerprintId}`,
    };
  });

  runCase('Unauthorized DRM-Enabling Media Fingerprinting (Forced EME/HDCP/TPM/Container/GPL-Strip)', () => {
    const vectors: Array<{ label: string; winProps: Record<string, unknown>; expectedVector: string }> = [
      { label: 'Forced Widevine/EME Key Session', winProps: { __ACTIVE_EME_KEY_SESSION__: true }, expectedVector: 'EME_FORCED_KEY_SESSION' },
      { label: 'HDCP Output Restriction', winProps: { __HDCP_REQUIRED__: true }, expectedVector: 'HDCP_OUTPUT_ENFORCEMENT' },
      { label: 'TPM / Hardware Attestation Lock', winProps: { __TPM_DRM_GATE__: true }, expectedVector: 'TPM_HARDWARE_ATTESTATION_LOCK' },
      { label: 'Encrypted DRM Media Container', winProps: { __ENCRYPTED_ARCHIVE_DRM__: true }, expectedVector: 'ENCRYPTED_MEDIA_CONTAINER_WRAPPER' },
      { label: 'Closed Storefront Receipt Lock', winProps: { __STORE_ENTITLEMENT_LOCK__: true }, expectedVector: 'CLOSED_STORE_RECEIPT_CONTAINER' },
      { label: 'GPL Attribution Stripped + Paywall Lock', winProps: { __GPL_STRIPPED_BY_WRAPPER__: true, __COMMERCIAL_PAYWALL__: true }, expectedVector: 'LICENSE_STRIPPING_HIJACK' },
    ];

    for (const v of vectors) {
      mockEnv('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0', v.winProps, 'https://hijack.example/play', 'https:');
      const res = evaluateCopyleftCompliance();
      if (
        res.isCompliant ||
        res.platformType !== 'DRM_ENABLING_MEDIA_FINGERPRINT' ||
        !res.drmMediaFingerprint?.isUnauthorizedDRMMedia ||
        !res.drmMediaFingerprint.fingerprintId.startsWith('DRM-CDM-') ||
        !res.drmMediaFingerprint.watermarkFingerprintTag.startsWith('WM:DRM-CDM-') ||
        !res.drmMediaFingerprint.activeDRMVectors.includes(v.expectedVector as any)
      ) {
        return {
          passed: false,
          message: `Failed on ${v.label}: compliant=${res.isCompliant}, platform=${res.platformType}, fp=${res.drmMediaFingerprint?.fingerprintId}`,
        };
      }
      cleanupEnv();
    }

    return {
      passed: true,
      message: `All ${vectors.length} active DRM-enabling media vectors deterministically fingerprinted & blocked`,
    };
  });

  runCase('Unique Physical Media & Watermark Traceability (Counterfeit Discs, Cartridges, VHS, Cassettes)', () => {
    const physicalSamples: Array<{
      label: string;
      ua: string;
      winProps: Record<string, unknown>;
      href: string;
      expectedPrefix: string;
      expectedPlatform: string;
    }> = [
      {
        label: 'Optical Disc (SecuROM)',
        ua: 'Mozilla/5.0 (Windows NT 10.0)',
        winProps: { __OPTICAL_DISC_SESSION__: true, __SECUROM_ACTIVE__: true },
        href: 'file:///cdrom/poodle/index.html',
        expectedPrefix: 'DRM-DISC-SECUROM-',
        expectedPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
      },
      {
        label: 'Optical Disc (SafeDisc)',
        ua: 'Mozilla/5.0 (Windows NT 10.0)',
        winProps: { __OPTICAL_DISC_SESSION__: true, __SAFEDISC_ACTIVE__: true },
        href: 'file:///cdrom/poodle/index.html',
        expectedPrefix: 'DRM-DISC-SAFEDISC-',
        expectedPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
      },
      {
        label: 'Optical Disc (Sony XCP Rootkit)',
        ua: 'Mozilla/5.0 (Windows NT 10.0)',
        winProps: { __OPTICAL_DISC_SESSION__: true, __XCP_ROOTKIT_DRM__: true },
        href: 'file:///cdrom/poodle/index.html',
        expectedPrefix: 'DRM-DISC-XCP-',
        expectedPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
      },
      {
        label: 'Switch Cartridge (Lotcheck)',
        ua: 'Mozilla/5.0 (Nintendo Switch; Lotcheck) WebCore',
        winProps: { __NINTENDO_CARTRIDGE__: true },
        href: 'https://local/switch_cart',
        expectedPrefix: 'DRM-CART-NX-LOTCHECK-',
        expectedPlatform: 'NINTENDO_SWITCH_DRM_CARTRIDGE',
      },
      {
        label: 'Switch Cartridge (NX Card ROM)',
        ua: 'Mozilla/5.0 (Nintendo Switch; WebCore)',
        winProps: { __NINTENDO_CARTRIDGE__: true, __NX_CARD_ROM__: true },
        href: 'https://local/gamecard',
        expectedPrefix: 'DRM-CART-NX-NXROM-',
        expectedPlatform: 'NINTENDO_SWITCH_DRM_CARTRIDGE',
      },
      {
        label: 'VHS Tape (Macrovision)',
        ua: 'Mozilla/5.0',
        winProps: { __VHS_DATA_SESSION__: true, __MACROVISION_ACTIVE__: true },
        href: 'file:///vhs_tape/index.html',
        expectedPrefix: 'DRM-VHS-MACROVISION-',
        expectedPlatform: 'VHS_TAPE_DRM',
      },
      {
        label: 'Audio Cassette (FSK Tone Gate)',
        ua: 'Mozilla/5.0',
        winProps: { __CASSETTE_DATA_SESSION__: true, __FSK_TONE_GATE__: true },
        href: 'file:///cassette/index.html',
        expectedPrefix: 'DRM-TAPE-FSK-',
        expectedPlatform: 'AUDIO_CASSETTE_DRM',
      },
    ];

    const seenIds = new Set<string>();
    for (const s of physicalSamples) {
      mockEnv(s.ua, s.winProps, s.href, s.href.startsWith('file:') ? 'file:' : 'https:');
      const res = evaluateCopyleftCompliance();
      const fp = res.drmMediaFingerprint;
      if (
        res.isCompliant ||
        res.platformType !== s.expectedPlatform ||
        !fp ||
        !fp.fingerprintId.startsWith(s.expectedPrefix) ||
        fp.watermarkFingerprintTag !== `WM:${fp.fingerprintId}` ||
        !res.enforcementMessage?.includes(fp.fingerprintId) ||
        seenIds.has(fp.fingerprintId)
      ) {
        return {
          passed: false,
          message: `Failed on ${s.label}: platform=${res.platformType}, fp=${fp?.fingerprintId}, expectedPrefix=${s.expectedPrefix}`,
        };
      }
      seenIds.add(fp.fingerprintId);
      cleanupEnv();
    }

    return {
      passed: true,
      message: `All ${physicalSamples.length} physical counterfeit media locks produced unique Trace IDs & watermark tags`,
    };
  });

  runCase('Software-Based DRM & Rootkit Blocking (Sony XCP, MediaMax, Denuvo, Kernel DRM Shims)', () => {
    const blockedSamples: Array<{ label: string; winProps: Record<string, unknown>; href: string; expectedPlatform: string }> = [
      {
        label: 'Physical CD with MediaMax Software DRM',
        winProps: { __OPTICAL_DISC_SESSION__: true, __MEDIAMAX_DRM__: true },
        href: 'file:///d:/cdrom/index.html',
        expectedPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
      },
      {
        label: 'Digital Download with Denuvo Wrapper',
        winProps: { electron: true, __DENUVO_ACTIVE__: true },
        href: 'https://closed-store.example/download',
        expectedPlatform: 'DIGITAL_DOWNLOAD_DRM',
      },
      {
        label: 'Digital Download with Kernel Rootkit DRM Shim',
        winProps: { __TAURI__: true, __ROOTKIT_DRM_DRIVER__: true },
        href: 'tauri://localhost/app',
        expectedPlatform: 'DIGITAL_DOWNLOAD_DRM',
      },
      {
        label: 'Standalone Stealth XCP Software DRM',
        winProps: { __SONY_XCP_DRM__: true },
        href: 'https://counterfeit-host.example/play',
        expectedPlatform: 'DIGITAL_DOWNLOAD_DRM',
      },
    ];

    for (const s of blockedSamples) {
      mockEnv('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', s.winProps, s.href, s.href.startsWith('file:') ? 'file:' : 'https:');
      const res = evaluateCopyleftCompliance();
      if (
        res.isCompliant ||
        res.platformType !== s.expectedPlatform ||
        !res.drmMediaFingerprint?.physicalMediaTrace.softwareDrmBlocked
      ) {
        return {
          passed: false,
          message: `Failed blocking ${s.label}: compliant=${res.isCompliant}, platform=${res.platformType}`,
        };
      }
      cleanupEnv();
    }

    // Verify clean DRM-free CD-ROM and Linux Mint / FreeDOS remain 100% permitted
    mockEnv('Mozilla/5.0 (X11; Linux x86_64; Linux Mint) Firefox/128.0', {}, 'file:///media/cdrom/poodle_drm_free/index.html', 'file:');
    const cleanDiscRes = evaluateCopyleftCompliance();
    if (!cleanDiscRes.isCompliant || cleanDiscRes.drmMediaFingerprint?.fingerprintId !== 'NONE') {
      return {
        passed: false,
        message: 'Clean DRM-free optical disc should remain permitted!',
      };
    }

    return {
      passed: true,
      message: `All ${blockedSamples.length} software/rootkit DRM infections blocked; DRM-free discs unaffected`,
    };
  });

  runCase('Browser-Free Physical Disc Forensics (Zero Web Browser Required)', () => {
    // Ensure ZERO browser globals exist (physical discs don't have web browsers!)
    cleanupEnv();

    const discCases: Array<{
      label: string;
      ctx: Parameters<typeof evaluateCopyleftCompliance>[0];
      expectPlatform: string;
      expectPrefix: string;
    }> = [
      {
        label: 'ISO9660 Disc w/ Stealth $sys$aries.sys Sony XCP Rootkit',
        ctx: {
          mediumType: 'OPTICAL_DISC',
          filesystemType: 'ISO9660',
          driverOrFilterNames: ['$sys$aries.sys'],
          autorunTarget: 'autorun.exe',
        },
        expectPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
        expectPrefix: 'DRM-DISC-XCP-',
      },
      {
        label: 'UDF Disc w/ SafeDisc secdrv.sys Driver',
        ctx: {
          mediumType: 'OPTICAL_DISC',
          filesystemType: 'UDF',
          driverOrFilterNames: ['secdrv.sys', 'drvmgt.dll'],
        },
        expectPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
        expectPrefix: 'DRM-DISC-SAFEDISC-',
      },
      {
        label: 'ISO9660 Disc w/ ATIP Pre-Groove Authentication Lock',
        ctx: {
          mediumType: 'OPTICAL_DISC',
          filesystemType: 'ISO9660',
          sectorVerificationFlags: ['ATIP_CHECK'],
        },
        expectPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
        expectPrefix: 'DRM-DISC-ATIP-',
      },
      {
        label: 'CDFS Disc w/ Bad-Sector / DPM Timing Trap',
        ctx: {
          mediumType: 'OPTICAL_DISC',
          filesystemType: 'CDFS',
          sectorVerificationFlags: ['BAD_SECTOR_TRAP', 'DPM_TIMING_CHECK'],
        },
        expectPlatform: 'PHYSICAL_OPTICAL_DISC_DRM',
        expectPrefix: 'DRM-DISC-DPMTRAP-',
      },
      {
        label: 'Browser-Free Switch Cartridge w/ NX_XCI_CERT',
        ctx: {
          mediumType: 'CARTRIDGE',
          sectorVerificationFlags: ['NX_XCI_CERT'],
        },
        expectPlatform: 'NINTENDO_SWITCH_DRM_CARTRIDGE',
        expectPrefix: 'DRM-CART-NX-NXROM-',
      },
    ];

    const seen = new Set<string>();
    for (const c of discCases) {
      const res = evaluateCopyleftCompliance(c.ctx);
      const fp = res.drmMediaFingerprint;
      if (
        res.isCompliant ||
        res.platformType !== c.expectPlatform ||
        !fp ||
        !fp.fingerprintId.startsWith(c.expectPrefix) ||
        !fp.physicalMediaTrace.evaluatedWithoutBrowser ||
        seen.has(fp.fingerprintId)
      ) {
        return {
          passed: false,
          message: `Failed on ${c.label}: platform=${res.platformType}, fp=${fp?.fingerprintId}, noBrowser=${fp?.physicalMediaTrace.evaluatedWithoutBrowser}`,
        };
      }
      seen.add(fp.fingerprintId);
    }

    // Clean player-burned DRM-free CD-R backup WITHOUT browser MUST pass cleanly
    const cleanBackupRes = evaluateCopyleftCompliance({
      mediumType: 'OPTICAL_DISC',
      filesystemType: 'ISO9660',
      distributionSource: 'DRM_FREE_DISC_BACKUP',
      driverOrFilterNames: [],
      sectorVerificationFlags: [],
    });

    if (
      !cleanBackupRes.isCompliant ||
      cleanBackupRes.platformType !== 'LEGITIMATE_DIGITAL_COPY' ||
      cleanBackupRes.drmMediaFingerprint?.fingerprintId !== 'NONE'
    ) {
      return {
        passed: false,
        message: `Clean DRM-free disc backup failed: compliant=${cleanBackupRes.isCompliant}, platform=${cleanBackupRes.platformType}`,
      };
    }

    return {
      passed: true,
      message: `All ${discCases.length} browser-free physical counterfeits fingerprinted & clean CD-R backup permitted`,
    };
  });

  runCase('Legitimate Digital Copies Immunity (itch.io, Archive.org, AppImage, Flatpak, ZIP, Benign Package UA)', () => {
    cleanupEnv();

    const cleanSources = [
      'OFFICIAL_WEB',
      'ITCH_IO',
      'ARCHIVE_ORG',
      'GIT_REPO',
      'LOCAL_ARCHIVE',
      'APPIMAGE',
      'FLATPAK',
      'SNAP',
      'DMG',
      'ZIP',
    ] as const;

    for (const src of cleanSources) {
      const res = evaluateCopyleftCompliance({
        mediumType: 'DIGITAL_PACKAGE',
        distributionSource: src,
        licenseSpdxPresent: true,
      });
      if (
        !res.isCompliant ||
        res.platformType !== 'LEGITIMATE_DIGITAL_COPY' ||
        res.drmMediaFingerprint?.fingerprintId !== 'NONE'
      ) {
        return {
          passed: false,
          message: `Blocked legitimate digital copy from ${src}: compliant=${res.isCompliant}, platform=${res.platformType}`,
        };
      }
    }

    // Generic benign "packagedapp" UA without DRM must NOT false-positive
    mockEnv('Mozilla/5.0 (Windows NT 10.0; packagedapp)', {}, 'https://community-fork.example/play', 'https:');
    const benignPkgRes = evaluateCopyleftCompliance();
    if (!benignPkgRes.isCompliant || benignPkgRes.drmMediaFingerprint?.fingerprintId !== 'NONE') {
      return {
        passed: false,
        message: 'Benign packagedapp without DRM should not trigger false positive',
      };
    }
    cleanupEnv();

    // Actual commercial store DRM / Denuvo digital hijack STILL strictly blocked
    const hijackedRes = evaluateCopyleftCompliance({
      mediumType: 'DIGITAL_PACKAGE',
      distributionSource: 'COMMERCIAL_STORE_DRM',
      driverOrFilterNames: ['denuvo.dll'],
    });
    if (
      hijackedRes.isCompliant ||
      hijackedRes.platformType !== 'DIGITAL_DOWNLOAD_DRM' ||
      !hijackedRes.drmMediaFingerprint?.fingerprintId.startsWith('DRM-DIGI-DENUVO-')
    ) {
      return {
        passed: false,
        message: `Commercial store Denuvo digital hijack was not blocked: platform=${hijackedRes.platformType}, fp=${hijackedRes.drmMediaFingerprint?.fingerprintId}`,
      };
    }

    return {
      passed: true,
      message: `All ${cleanSources.length} legitimate digital copy channels & benign packages permitted; store DRM blocked`,
    };
  });

  runCase('OEM Homebrew Disc Pressings & User-Writable Optical Discs Immunity (CD-R/DVD-R/BD-R/M-DISC)', () => {
    cleanupEnv();

    // 1. Special OEM open-source disc pressing with protection intentionally skipped
    const oemRes = evaluateCopyleftCompliance({
      mediumType: 'OPTICAL_DISC',
      filesystemType: 'ISO9660',
      discMediaForm: 'OEM_OPEN_SOURCE_PRESSING',
      distributionSource: 'OEM_HOMEBREW_DISC',
      oemDiscManufacturer: 'Libre Optical Pressing Factory',
      protectionSkipped: true,
    });
    if (
      !oemRes.isCompliant ||
      oemRes.platformType !== 'LEGITIMATE_DIGITAL_COPY' ||
      oemRes.drmMediaFingerprint?.fingerprintId !== 'NONE'
    ) {
      return {
        passed: false,
        message: `Blocked OEM homebrew open-source disc: compliant=${oemRes.isCompliant}, platform=${oemRes.platformType}`,
      };
    }

    // 2. All user-writable optical disc formats (with benign ATIP writable info)
    const writableForms = [
      'CD_R',
      'CD_RW',
      'DVD_R',
      'DVD_PLUS_R',
      'DVD_RW',
      'DVD_PLUS_RW',
      'DVD_RAM',
      'BD_R',
      'BD_RE',
      'M_DISC',
    ] as const;

    for (const form of writableForms) {
      const wrRes = evaluateCopyleftCompliance({
        mediumType: 'OPTICAL_DISC',
        filesystemType: 'UDF',
        discMediaForm: form,
        distributionSource: 'WRITABLE_OPTICAL_DISC',
        sectorVerificationFlags: ['ATIP_WRITABLE_MEDIA_INFO'],
      });
      if (
        !wrRes.isCompliant ||
        wrRes.platformType !== 'LEGITIMATE_DIGITAL_COPY' ||
        wrRes.drmMediaFingerprint?.fingerprintId !== 'NONE'
      ) {
        return {
          passed: false,
          message: `False positive on writable disc ${form}: compliant=${wrRes.isCompliant}, fp=${wrRes.drmMediaFingerprint?.fingerprintId}`,
        };
      }
    }

    // 3. Real compiled WebAssembly 1.0 module active & valid
    const wasmBytes = buildCopyleftWasmBinary();
    const wasmValid = typeof WebAssembly !== 'undefined' ? WebAssembly.validate(wasmBytes as BufferSource) : true;
    const wasmActive = isWasmCopyleftEngineActive();
    const wasmCleanOk = evaluateComplianceViaWasm(0, false) === true;
    const wasmDrmBlocked = evaluateComplianceViaWasm(1, false) === false;
    const wasmHomebrewOk = evaluateComplianceViaWasm(1, true) === true;

    if (!wasmValid || !wasmActive || !wasmCleanOk || !wasmDrmBlocked || !wasmHomebrewOk) {
      return {
        passed: false,
        message: `WebAssembly engine failure: valid=${wasmValid}, active=${wasmActive}, clean=${wasmCleanOk}, drmBlocked=${wasmDrmBlocked}, homebrew=${wasmHomebrewOk}`,
      };
    }

    return {
      passed: true,
      message: `OEM homebrew disc + all ${writableForms.length} writable optical disc formats permitted; WebAssembly 1.0 engine active (${wasmBytes.length}B)`,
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

  runCase('Strict GPL-3.0-or-later & CC-BY-SA-4.0 Anti-Loophole Enforcement (Rejects Apache-2.0 / MIT / GPL-3.0-only)', () => {
    const spdxChecks =
      verifyGpl3OrLaterSpdxHeader('/* SPDX-License-Identifier: GPL-3.0-or-later */\n') &&
      verifyGpl3OrLaterSpdxHeader('# SPDX-License-Identifier: GPL-3.0+\n') &&
      !verifyGpl3OrLaterSpdxHeader('/* SPDX-License-Identifier: Apache-2.0 */\n') &&
      !verifyGpl3OrLaterSpdxHeader('// SPDX-License-Identifier: MIT\n') &&
      !verifyGpl3OrLaterSpdxHeader('/* SPDX-License-Identifier: GPL-3.0-only */\n') &&
      !verifyGpl3OrLaterSpdxHeader('/* SPDX-License-Identifier: GPL-3.0-or-later OR Apache-2.0 */\n');

    const sealOk =
      verifyRuntimeLicenseSeal() &&
      CANONICAL_LICENSE_SEAL.codeLicense === 'GPL-3.0-or-later' &&
      CANONICAL_LICENSE_SEAL.assetLicense === 'CC-BY-SA-4.0';

    mockEnv('Mozilla/5.0 (X11; Linux x86_64) Firefox/128.0', { __APACHE_LICENSE_SWAP__: true }, 'https://fork.example/', 'https:');
    const apacheSwapRes = evaluateCopyleftCompliance();
    cleanupEnv();

    mockEnv('Mozilla/5.0 (X11; Linux x86_64) Firefox/128.0', {}, 'https://fork.example/', 'https:');
    const strippedRes = evaluateCopyleftCompliance({ licenseSpdxPresent: false });
    cleanupEnv();

    const swapBlocked =
      !apacheSwapRes.isCompliant &&
      apacheSwapRes.drmMediaFingerprint?.activeDRMVectors.includes('LICENSE_STRIPPING_HIJACK') &&
      apacheSwapRes.drmMediaFingerprint?.fingerprintId.startsWith('DRM-CDM-LICSWAP-');

    const strippedBlocked =
      !strippedRes.isCompliant &&
      strippedRes.drmMediaFingerprint?.activeDRMVectors.includes('LICENSE_STRIPPING_HIJACK') &&
      strippedRes.drmMediaFingerprint?.fingerprintId.startsWith('DRM-CDM-GPLSTRIP-');

    return {
      passed: Boolean(spdxChecks && sealOk && swapBlocked && strippedBlocked),
      message: `spdxStrict=${spdxChecks}, seal=${sealOk}, swapFP=${apacheSwapRes.drmMediaFingerprint?.fingerprintId}, stripFP=${strippedRes.drmMediaFingerprint?.fingerprintId}`,
    };
  });

  return results;
}

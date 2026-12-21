/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Homebrew_And_Modded_Consoles/HomebrewRegistry.ts
 *
 * Scientific Registry for Authorized Homebrew Devices, Open Linux Handhelds,
 * and Modified Gaming Consoles (CFW / Open Kernels / Homebrew Launchers).
 *
 * Under GNU GPL v3, users who unlock and modify their own hardware via open
 * firmware or homebrew launchers retain complete freedom to run and modify
 * Poodle Ride Adventure.
 */

import { CopyleftRuntimeSnapshot } from '../Environment';

export type HomebrewDeviceCategory =
  | 'EXPLICIT_HOMEBREW_AUTH'
  | 'OPEN_LINUX_HANDHELD'
  | 'MODDED_NINTENDO_CONSOLE'
  | 'MODDED_SONY_CONSOLE'
  | 'MODDED_MICROSOFT_CONSOLE'
  | 'OPEN_EMULATOR_OR_LAUNCHER';

export interface HomebrewSignatureSpec {
  readonly id: string;
  readonly label: string;
  readonly category: HomebrewDeviceCategory;
  readonly isModdedConsole: boolean;
  readonly uaTokens: readonly string[];
  readonly hrefTokens?: readonly string[];
  readonly windowGlobals?: readonly string[];
}

export interface HomebrewEvaluationResult {
  readonly isHomebrew: boolean;
  readonly category?: HomebrewDeviceCategory;
  readonly matchedId?: string;
  readonly matchedLabel?: string;
  readonly isModdedConsole: boolean;
}

export const HOMEBREW_AND_MODDED_CONSOLE_SIGNATURES: readonly HomebrewSignatureSpec[] = [
  // 1. Open Linux Handhelds & Community Retro Firmware
  {
    id: 'steam_deck_steamos',
    label: 'Steam Deck / SteamOS',
    category: 'OPEN_LINUX_HANDHELD',
    isModdedConsole: false,
    uaTokens: ['steam deck', 'steamos'],
    windowGlobals: ['__STEAM_DECK_HOMEBREW__'],
  },
  {
    id: 'miyoo_onionos',
    label: 'Miyoo / OnionOS',
    category: 'OPEN_LINUX_HANDHELD',
    isModdedConsole: false,
    uaTokens: ['miyoo', 'onionos'],
  },
  {
    id: 'anbernic_handheld',
    label: 'Anbernic / ArkOS / MuOS / ROCKNIX / JelOS',
    category: 'OPEN_LINUX_HANDHELD',
    isModdedConsole: false,
    uaTokens: ['anbernic', 'arkos', 'muos', 'rocknix', 'jelos', 'amberelec', 'knulli'],
  },
  {
    id: 'open_retro_handhelds',
    label: 'Powkiddy / Retroid / Trimui / Odin / PortMaster',
    category: 'OPEN_LINUX_HANDHELD',
    isModdedConsole: false,
    uaTokens: ['powkiddy', 'retroid', 'trimui', 'ayn odin', 'portmaster', 'batocera', 'recalbox', 'lakka'],
  },

  // 2. Modified Nintendo Consoles (CFW & Open Kernels)
  {
    id: 'modded_switch_cfw',
    label: 'Modified Nintendo Switch (Atmosphere / Hekate / Switchroot / nx-hbmenu)',
    category: 'MODDED_NINTENDO_CONSOLE',
    isModdedConsole: true,
    uaTokens: ['atmosphere', 'hekate', 'switchroot', 'nx-hbmenu', 'homebrewmenu', 'switch-linux', 'l4t'],
    hrefTokens: ['/homebrew', '/switchroot'],
    windowGlobals: ['__ATMOSPHERE_CFW__', '__SWITCHROOT_LINUX__', '__NX_HBMENU__'],
  },
  {
    id: 'modded_wii_wiiu_3ds',
    label: 'Modified Nintendo Wii / Wii U / 3DS (Homebrew Channel / Aroma / Tiramisu / Luma3DS)',
    category: 'MODDED_NINTENDO_CONSOLE',
    isModdedConsole: true,
    uaTokens: ['homebrew channel', 'wiibrew', 'aroma', 'tiramisu', 'luma3ds', 'godmode9', 'universal-updater'],
    windowGlobals: ['__WII_HOMEBREW_CHANNEL__', '__WIIU_AROMA__', '__LUMA3DS__'],
  },

  // 3. Modified Sony Consoles (CFW & Linux)
  {
    id: 'modded_vita_psp',
    label: 'Modified PS Vita / PSP (HENkaku / Enso / VitaShell / ARK-4)',
    category: 'MODDED_SONY_CONSOLE',
    isModdedConsole: true,
    uaTokens: ['henkaku', 'vitashell', 'adrenaline', 'ark-4', 'pro-cfw'],
    windowGlobals: ['__HENKAKU_HOMEBREW__', '__VITASHELL__'],
  },
  {
    id: 'modded_playstation_cfw',
    label: 'Modified PlayStation (GoldHEN / PS4-Linux / Rebug / Evilnat / PS5 Homebrew)',
    category: 'MODDED_SONY_CONSOLE',
    isModdedConsole: true,
    uaTokens: ['goldhen', 'ps4-linux', 'ps5-homebrew', 'rebug', 'evilnat', 'ps3hen', 'openps2loader'],
    windowGlobals: ['__GOLDHEN_HOMEBREW__', '__PS_LINUX_HOMEBREW__'],
  },

  // 4. Modified Microsoft Consoles (Dev Mode & Modded Xbox)
  {
    id: 'modded_xbox_homebrew',
    label: 'Modified Xbox / Xbox Dev Mode Homebrew (Aurora / Cerbios / Rocky5)',
    category: 'MODDED_MICROSOFT_CONSOLE',
    isModdedConsole: true,
    uaTokens: ['xboxdevmode', 'xbox homebrew', 'cerbios', 'rocky5', 'aurora-dash', 'xemu'],
    windowGlobals: ['__XBOX_DEV_MODE_HOMEBREW__', '__XBOX_HOMEBREW__'],
  },

  // 5. General Open Homebrew & Multi-System Launchers
  {
    id: 'general_homebrew_launcher',
    label: 'Authorized Open Homebrew / RetroArch Launcher',
    category: 'OPEN_EMULATOR_OR_LAUNCHER',
    isModdedConsole: false,
    uaTokens: ['homebrew', 'retroarch', 'libretro', 'es-de', 'emulationstation'],
    windowGlobals: ['__OPEN_HOMEBREW_MODE__'],
  },
] as const;

/**
 * Evaluates whether the current execution environment is an authorized Homebrew
 * device, open-source Linux handheld, or user-modified gaming console.
 */
export function evaluateHomebrewOrModdedConsole(
  snapshot: CopyleftRuntimeSnapshot
): HomebrewEvaluationResult {
  const { win, userAgent, href } = snapshot;

  // Explicit authentication hook for verified Homebrew loaders & community builds
  if (win.__FDF_HOMEBREW_AUTHENTICATED__ === true || win.__OPEN_HOMEBREW_MODE__ === true) {
    // Also detect if a specific modded console signature matches for accurate reporting
    const matched = HOMEBREW_AND_MODDED_CONSOLE_SIGNATURES.find(
      (spec) =>
        spec.uaTokens.some((t) => userAgent.includes(t)) ||
        (spec.hrefTokens?.some((t) => href.includes(t)) ?? false) ||
        (spec.windowGlobals?.some((g) => Boolean(win[g])) ?? false)
    );

    return {
      isHomebrew: true,
      category: matched?.category ?? 'EXPLICIT_HOMEBREW_AUTH',
      matchedId: matched?.id ?? 'fdf_homebrew_authenticated',
      matchedLabel: matched?.label ?? 'Authenticated Homebrew Device',
      isModdedConsole: matched?.isModdedConsole ?? false,
    };
  }

  for (const spec of HOMEBREW_AND_MODDED_CONSOLE_SIGNATURES) {
    const matchedUA = spec.uaTokens.some((token) => userAgent.includes(token));
    const matchedHref = spec.hrefTokens?.some((token) => href.includes(token)) ?? false;
    const matchedGlobal = spec.windowGlobals?.some((key) => Boolean(win[key])) ?? false;

    if (matchedUA || matchedHref || matchedGlobal) {
      return {
        isHomebrew: true,
        category: spec.category,
        matchedId: spec.id,
        matchedLabel: spec.label,
        isModdedConsole: spec.isModdedConsole,
      };
    }
  }

  return {
    isHomebrew: false,
    isModdedConsole: false,
  };
}

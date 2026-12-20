/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/Supported_Browsers/index.ts
 *
 * Canonical Supported Open, Privacy-Hardened, Standard & DOS-Community Browsers Module.
 * Relocated from legacy `src/Supported_Browsers/` into `Copyleft_Enforcement/Browsers_And_OS/`
 * for unified sorting and scientific open-web compatibility.
 */

export interface OpenBrowserProfile {
  readonly id: string;
  readonly label: string;
  readonly privacyHardened: boolean;
  readonly isDOSCompatible?: boolean;
  readonly tokens: readonly string[];
}

export const OPEN_BROWSER_PROFILES: readonly OpenBrowserProfile[] = [
  // Privacy-Hardened Browsers
  { id: 'tor', label: 'Tor Browser', privacyHardened: true, tokens: ['torbrowser', 'tor/'] },
  { id: 'librewolf', label: 'LibreWolf', privacyHardened: true, tokens: ['librewolf'] },
  { id: 'mullvad', label: 'Mullvad Browser', privacyHardened: true, tokens: ['mullvad'] },
  { id: 'waterfox', label: 'Waterfox', privacyHardened: true, tokens: ['waterfox'] },
  { id: 'palemoon', label: 'Pale Moon', privacyHardened: true, tokens: ['palemoon'] },
  { id: 'seamonkey', label: 'SeaMonkey', privacyHardened: false, tokens: ['seamonkey'] },
  { id: 'brave', label: 'Brave', privacyHardened: true, tokens: ['brave'] },
  { id: 'vivaldi', label: 'Vivaldi', privacyHardened: false, tokens: ['vivaldi'] },
  { id: 'ladybird', label: 'Ladybird', privacyHardened: true, tokens: ['ladybird'] },

  // FreeDOS / DOS-Community & Lightweight Open Browsers
  { id: 'arachne', label: 'Arachne (DOS Graphical Browser)', privacyHardened: true, isDOSCompatible: true, tokens: ['arachne'] },
  { id: 'dillo', label: 'Dillo / Dillo-DOS', privacyHardened: true, isDOSCompatible: true, tokens: ['dillo'] },
  { id: 'links2', label: 'Links2 / ELinks', privacyHardened: true, isDOSCompatible: true, tokens: ['links (', 'links2', 'elinks'] },
  { id: 'netsurf', label: 'NetSurf', privacyHardened: true, isDOSCompatible: true, tokens: ['netsurf'] },
  { id: 'retawq', label: 'Retawq (DOS / Terminal Browser)', privacyHardened: true, isDOSCompatible: true, tokens: ['retawq'] },
  { id: 'bobcat', label: 'Bobcat (DOS Lynx Port)', privacyHardened: true, isDOSCompatible: true, tokens: ['bobcat'] },
  { id: 'lynx_assistive', label: 'Lynx / w3m / Assistive Text Browser', privacyHardened: true, isDOSCompatible: true, tokens: ['lynx', 'w3m', 'orca'] },

  // Desktop Linux / BSD / Cross-Platform Open Browsers
  { id: 'epiphany', label: 'GNOME Web (Epiphany)', privacyHardened: false, tokens: ['epiphany'] },
  { id: 'falkon', label: 'Falkon', privacyHardened: false, tokens: ['falkon'] },
  { id: 'konqueror', label: 'Konqueror', privacyHardened: false, tokens: ['konqueror'] },
  { id: 'midori', label: 'Midori', privacyHardened: true, tokens: ['midori'] },
  { id: 'firefox', label: 'Mozilla Firefox / Gecko', privacyHardened: false, tokens: ['firefox/', 'gecko/'] },
  { id: 'opera', label: 'Opera', privacyHardened: false, tokens: ['opr/', 'opera'] },
  { id: 'edge', label: 'Microsoft Edge', privacyHardened: false, tokens: ['edg/', 'edga/', 'edgios/'] },
  { id: 'chromium', label: 'Chromium / Ungoogled Chromium', privacyHardened: false, tokens: ['chromium/'] },
  { id: 'chrome', label: 'Chrome / Blink', privacyHardened: false, tokens: ['chrome/', 'crios/'] },
  { id: 'safari', label: 'Safari / WebKit', privacyHardened: false, tokens: ['safari/', 'applewebkit/'] },
] as const;

const readSafeUserAgent = (explicitUA?: string): string => {
  if (typeof explicitUA === 'string') return explicitUA.toLowerCase();
  if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
    return navigator.userAgent.toLowerCase();
  }
  return '';
};

export const isChromium = (explicitUA?: string): boolean => {
  const ua = readSafeUserAgent(explicitUA);
  return ua.includes('chrome') || ua.includes('chromium');
};

export const isFirefox = (explicitUA?: string): boolean => {
  const ua = readSafeUserAgent(explicitUA);
  return ua.includes('firefox') || ua.includes('librewolf') || ua.includes('waterfox');
};

export const isDOSBrowser = (explicitUA?: string): boolean => {
  const ua = readSafeUserAgent(explicitUA);
  return OPEN_BROWSER_PROFILES.some(
    (profile) => profile.isDOSCompatible && profile.tokens.some((token) => ua.includes(token))
  );
};

export const isPrivacyHardenedBrowser = (explicitUA?: string): boolean => {
  const ua = readSafeUserAgent(explicitUA);
  if (!ua || ua === 'mozilla/5.0') return true;
  if (typeof navigator !== 'undefined' && Boolean((navigator as any)?.brave)) return true;
  return OPEN_BROWSER_PROFILES.some(
    (profile) => profile.privacyHardened && profile.tokens.some((token) => ua.includes(token))
  );
};

/**
 * Fail-open browser compatibility check supporting all open, privacy-hardened,
 * standard, assistive, and FreeDOS/DOS-community browsers.
 */
export const checkBrowserSupport = (explicitUA?: string): boolean => {
  if (isDOSBrowser(explicitUA)) return true;
  if (isChromium(explicitUA)) return true;
  if (isFirefox(explicitUA)) return true;
  // Fail-open: all open-standards & stripped-UA privacy browsers are supported
  return true;
};

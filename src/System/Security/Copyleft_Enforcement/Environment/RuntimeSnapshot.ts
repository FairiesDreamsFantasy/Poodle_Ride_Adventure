/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Environment/RuntimeSnapshot.ts
 *
 * Zero-Fingerprinting Runtime Snapshot Capture.
 * Safely reads only minimal, non-invasive runtime signals so privacy-hardened
 * browsers (Tor, LibreWolf, Firefox RFP, Brave), screen readers, headless tests,
 * and offline environments never throw or trigger false positives.
 */

export interface CopyleftRuntimeSnapshot {
  readonly hasBrowserGlobals: boolean;
  readonly userAgent: string;
  readonly platform: string;
  readonly href: string;
  readonly protocol: string;
  readonly hostname: string;
  readonly win: Record<string, any>;
}

/**
 * Captures a normalized, read-only runtime snapshot without invoking any
 * fingerprinting APIs (no WebGL, canvas readback, cookies, storage, or plugins).
 */
export function captureRuntimeSnapshot(): CopyleftRuntimeSnapshot {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      hasBrowserGlobals: false,
      userAgent: '',
      platform: '',
      href: '',
      protocol: '',
      hostname: '',
      win: {},
    };
  }

  const win = window as unknown as Record<string, any>;
  const userAgent =
    typeof navigator.userAgent === 'string' ? navigator.userAgent.toLowerCase() : '';
  const platform =
    typeof navigator.platform === 'string' ? navigator.platform.toLowerCase() : '';
  const loc = window.location;
  const href = loc && typeof loc.href === 'string' ? loc.href.toLowerCase() : '';
  const protocol =
    loc && typeof loc.protocol === 'string' ? loc.protocol.toLowerCase() : '';

  let hostname = '';
  if (loc && typeof loc.hostname === 'string' && loc.hostname.length > 0) {
    hostname = loc.hostname.toLowerCase();
  } else if (href) {
    try {
      hostname = new URL(href).hostname.toLowerCase();
    } catch {
      hostname = '';
    }
  }

  return {
    hasBrowserGlobals: true,
    userAgent,
    platform,
    href,
    protocol,
    hostname,
    win,
  };
}

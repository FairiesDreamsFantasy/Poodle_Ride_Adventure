/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/index.tsx
 *
 * Accessible React Component & Coordinator for GNU GPL v3 Anti-Tivoization Copyleft Enforcement.
 */

import React, { useEffect, useState } from 'react';
import {
  CopyleftEnforcementGeneral,
  evaluateCopyleftCompliance,
  CopyleftPlatformCheckResult,
  OFFICIAL_DRM_FREE_URL,
} from './General';
import { SwitchDegradedGame } from './Switch_Degradation';

export * from './General';
export * from './Environment';
export * from './Browsers_And_OS';
export * from './Firmware_And_BIOS';
export * from './Homebrew_And_Modded_Consoles';
export * from './Open_Forks';
export * from './DRM_Detectors';
export * from './DRM_Media_Fingerprint';
export * from './Switch_Degradation';

/**
 * Accessible sovereign educational notice rendered whenever an unauthorized DRM
 * platform attempts execution. Includes ARIA live region, optional screen-reader
 * speech, and a zero-PII Counterfeit Media Forensic Trace card so consumers can
 * easily report DRM-infected discs, cartridges, or digital downloads.
 */
export const CopyleftEnforcementNotice: React.FC<{
  result?: CopyleftPlatformCheckResult;
  onAcknowledge?: () => void;
}> = ({ result, onAcknowledge }) => {
  const [copiedTrace, setCopiedTrace] = useState(false);

  const message =
    result?.enforcementMessage ||
    CopyleftEnforcementGeneral.defaultEnforcementMessage;
  const isSwitchCartridge =
    result?.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE';
  const fp = result?.drmMediaFingerprint;
  const hasTrace = Boolean(fp && fp.isUnauthorizedDRMMedia && fp.fingerprintId !== 'NONE');

  const consumerReportText = hasTrace && fp
    ? [
        'Counterfeit / Unauthorized DRM Media Report (Poodle Ride Adventure - GNU GPL v3)',
        `Unique Trace ID: ${fp.fingerprintId}`,
        `Watermark Fingerprint: ${fp.watermarkFingerprintTag}`,
        `Detected Medium: ${fp.physicalMediaTrace.mediumLabel}`,
        `Carrier Channel: ${fp.physicalMediaTrace.carrierChannel}`,
        `Software DRM Blocked: ${fp.physicalMediaTrace.softwareDrmBlocked ? 'Yes' : 'No'}`,
        `Blocked DRM Mechanisms: ${fp.physicalMediaTrace.lockMechanisms.join('; ')}`,
        `Official DRM-Free Source: ${OFFICIAL_DRM_FREE_URL}`,
      ].join('\n')
    : '';

  const handleCopyTraceReport = async () => {
    if (!consumerReportText) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(consumerReportText);
        setCopiedTrace(true);
        setTimeout(() => setCopiedTrace(false), 3000);
      }
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(
          `Fairies Dreams and Fantasy Sovereign Copyleft Enforcement System. ${message}`
        );
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on locked browsers
      }
    }
  }, [message]);

  return (
    <div
      id="copyleft-hard-enforcement-screen"
      role="alert"
      aria-live="assertive"
      className="min-h-screen bg-black text-amber-200 flex flex-col items-center justify-center p-6 text-center font-mono selection:bg-amber-900 selection:text-white"
    >
      <div className="max-w-2xl w-full border-2 border-amber-600/70 bg-zinc-950 p-8 rounded-lg shadow-[0_0_50px_rgba(217,119,6,0.25)] space-y-6">
        <div className="space-y-2">
          <span className="text-4xl" role="img" aria-label="Shield">
            🛡️
          </span>
          <h1 className="text-xl md:text-2xl font-bold tracking-wider text-amber-400 uppercase">
            Fairies Dreams &amp; Fantasy
          </h1>
          <p className="text-xs text-amber-500/80 uppercase tracking-widest">
            Poodle Ride Adventure — Sovereign Copyleft Enforcement System
          </p>
        </div>

        <div className="h-0.5 w-24 bg-amber-700/60 mx-auto rounded" />

        <div className="p-4 bg-zinc-900/90 border border-amber-500/30 rounded text-left">
          <p className="text-sm md:text-base text-amber-100 font-semibold leading-relaxed">
            {message}
          </p>
        </div>

        {hasTrace && fp && (
          <div
            id="counterfeit-media-forensic-trace"
            className="p-4 bg-red-950/35 border border-red-500/50 rounded text-left space-y-2 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 pb-2">
              <span className="font-bold uppercase tracking-wider text-red-300">
                Counterfeit Media Forensic Trace (Zero-PII)
              </span>
              <span className="font-bold text-amber-300 bg-black/70 px-2 py-0.5 rounded border border-amber-500/40">
                {fp.fingerprintId}
              </span>
            </div>
            <p className="text-zinc-200">
              <span className="text-amber-400 font-semibold">Watermark Tag:</span>{' '}
              {fp.watermarkFingerprintTag}
            </p>
            <p className="text-zinc-200">
              <span className="text-amber-400 font-semibold">Medium Detected:</span>{' '}
              {fp.physicalMediaTrace.mediumLabel} ({fp.physicalMediaTrace.carrierChannel})
            </p>
            <p className="text-zinc-200">
              <span className="text-amber-400 font-semibold">Blocked DRM Mechanisms:</span>{' '}
              {fp.physicalMediaTrace.lockMechanisms.join(' • ')}
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="text-zinc-400">
                Include the Trace ID above if reporting this DRM-infected disc, cartridge, or copy.
              </span>
              <button
                type="button"
                onClick={handleCopyTraceReport}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded cursor-pointer text-[11px]"
              >
                {copiedTrace ? 'Trace Report Copied' : 'Copy Trace Report'}
              </button>
            </div>
          </div>
        )}

        {isSwitchCartridge && onAcknowledge && (
          <div className="pt-2">
            <button
              type="button"
              autoFocus
              onClick={onAcknowledge}
              className="px-6 py-3 bg-amber-600 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300 text-black font-bold uppercase tracking-wider rounded transition-all duration-200 active:scale-95 shadow-[0_0_20px_rgba(217,119,6,0.4)] cursor-pointer text-xs md:text-sm"
            >
              Continue to Degraded 2-D Carriage Mode
            </button>
          </div>
        )}

        <div className="text-[11px] text-zinc-400 space-y-1">
          <p>Authentic DRM-Free Site: {OFFICIAL_DRM_FREE_URL}</p>
          <p>License: GNU GPL v3.0 or later (GPL-3.0-or-later) | Assets: CC BY-SA 4.0</p>
          <p>Anti-Tivoization &amp; Digital Sovereignty Guaranteed</p>
        </div>
      </div>
    </div>
  );
};

export const CopyleftEnforcement = Object.freeze({
  ...CopyleftEnforcementGeneral,
  NoticeComponent: CopyleftEnforcementNotice,
  SwitchDegradedComponent: SwitchDegradedGame,
  check: evaluateCopyleftCompliance,
});

export default CopyleftEnforcement;

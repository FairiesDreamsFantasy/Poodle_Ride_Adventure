/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useRef } from 'react';

export interface OnboardScreenReaderProps {
  message: string;
  priority?: 'polite' | 'assertive';
}

/**
 * Invisible ARIA live region for local onboard screen readers
 * (Orca on Linux Mint MATE / LMDE, ChromeVox on Chrome OS, NVDA, VoiceOver).
 * Zero visual noise; only updated when onboard SR output is active (never overlapping Web Speech).
 */
export const OnboardScreenReader: React.FC<OnboardScreenReaderProps> = ({
  message,
  priority = 'polite',
}) => {
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!liveRef.current) return;
    if (!message) {
      liveRef.current.textContent = '';
      return;
    }
    // Clear then set on next animation frame so identical consecutive messages still announce
    liveRef.current.textContent = '';
    const raf = requestAnimationFrame(() => {
      if (liveRef.current) {
        liveRef.current.textContent = message;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [message]);

  return (
    <div
      ref={liveRef}
      id="pra-onboard-screen-reader"
      className="sr-only"
      role="status"
      aria-live={priority}
      aria-atomic="true"
    />
  );
};

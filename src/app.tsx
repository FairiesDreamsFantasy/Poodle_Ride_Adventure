/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useState } from 'react';
import PoodleRideAdventure from './System/UI/Play_Area';
import { OfflineDownloadsModal as DownloadsView } from './System/Modal';
import {
  evaluateCopyleftCompliance,
  CopyleftEnforcementNotice,
  SwitchDegradedGame,
} from './System/Security/Copyleft_Enforcement';

export default function App() {
  // Hard Copyleft Platform Verification (GNU GPL v3 Anti-Tivoization & Unauthorized DRM Guard)
  const [copyleftResult] = useState(() => evaluateCopyleftCompliance());
  const [switchCartAcknowledged, setSwitchCartAcknowledged] = useState(false);
  const [view, setView] = useState<'main' | 'downloads'>('main');

  if (!copyleftResult.isCompliant) {
    if (copyleftResult.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE') {
      if (!switchCartAcknowledged) {
        return (
          <CopyleftEnforcementNotice
            result={copyleftResult}
            onAcknowledge={() => setSwitchCartAcknowledged(true)}
          />
        );
      }
      return <SwitchDegradedGame />;
    }
    return <CopyleftEnforcementNotice result={copyleftResult} />;
  }

  return (
    <div className="relative min-h-screen bg-black">
      {view === 'main' ? (
        <div className="relative">
          <PoodleRideAdventure onOpenDownloads={() => setView('downloads')} />
        </div>
      ) : (
        <DownloadsView isOpen={true} onClose={() => setView('main')} />
      )}
    </div>
  );
}

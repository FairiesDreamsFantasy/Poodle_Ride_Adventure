/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { Suspense, lazy, useState } from 'react';
import PoodleRideAdventure from './System/UI/Play_Area';
import { evaluateCopyleftCompliance } from './System/Security/Copyleft_Enforcement/General';

const DownloadsView = lazy(() =>
  import('./System/Modal/Offline_Downloads').then((m) => ({ default: m.OfflineDownloadsModal }))
);
const CopyleftEnforcementNotice = lazy(() =>
  import('./System/Security/Copyleft_Enforcement').then((m) => ({ default: m.CopyleftEnforcementNotice }))
);
const SwitchDegradedGame = lazy(() =>
  import('./System/Security/Copyleft_Enforcement/Switch_Degradation').then((m) => ({
    default: m.SwitchDegradedGame,
  }))
);

export default function App() {
  // Hard Copyleft Platform Verification (GNU GPL v3 Anti-Tivoization & Unauthorized DRM Guard)
  const [copyleftResult] = useState(() => evaluateCopyleftCompliance());
  const [switchCartAcknowledged, setSwitchCartAcknowledged] = useState(false);
  const [view, setView] = useState<'main' | 'downloads'>('main');

  if (!copyleftResult.isCompliant) {
    if (copyleftResult.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE') {
      if (!switchCartAcknowledged) {
        return (
          <Suspense fallback={<div className="min-h-screen bg-black" />}>
            <CopyleftEnforcementNotice
              result={copyleftResult}
              onAcknowledge={() => setSwitchCartAcknowledged(true)}
            />
          </Suspense>
        );
      }
      return (
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          <SwitchDegradedGame />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <CopyleftEnforcementNotice result={copyleftResult} />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen bg-black">
      {view === 'main' ? (
        <div className="relative">
          <PoodleRideAdventure onOpenDownloads={() => setView('downloads')} />
        </div>
      ) : (
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          <DownloadsView isOpen={true} onClose={() => setView('main')} />
        </Suspense>
      )}
    </div>
  );
}

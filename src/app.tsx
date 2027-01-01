/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { Suspense, lazy, useEffect, useState } from 'react';
import PoodleRideAdventure from './System/UI/Play_Area';
import { evaluateCopyleftCompliance } from './System/Security/Copyleft_Enforcement/General';
import { isOfflineDistroMode, triggerCleanOsExit } from './System/Utilities/offlineDistro';
import { isNativeWindowCloseShortcut } from './System/AI/In-Game/Category/DOM';
import { CentralizedTTS } from './System/AI/In-Game/Category/Sound/TTS';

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
  const offlineDistro = isOfflineDistroMode();

  // Global Accessibility & Native Window Close (ALL platforms):
  // - Ctrl+W / Meta+W: cleanly stops speech and calls window.close() on offline distros
  //   WITHOUT calling e.preventDefault(), so native browser Ctrl+W closing ALWAYS works.
  // - Bare Control key: immediately stops active game speech (Orca / screen-reader standard).
  useEffect(() => {
    const handleGlobalWindowShortcuts = (e: KeyboardEvent) => {
      if (isNativeWindowCloseShortcut(e)) {
        if (offlineDistro) {
          triggerCleanOsExit(() => CentralizedTTS.stop());
        } else {
          CentralizedTTS.stop();
        }
        // Intentionally DO NOT call e.preventDefault() so browser/OS closes tab/window natively
        return;
      }

      if (e.key === 'Control' && !e.shiftKey && !e.altKey && !e.metaKey) {
        CentralizedTTS.stop();
      }
    };

    window.addEventListener('keydown', handleGlobalWindowShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalWindowShortcuts);
  }, [offlineDistro]);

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

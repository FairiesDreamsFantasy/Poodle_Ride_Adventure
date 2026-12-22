/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { Suspense, lazy, useState } from 'react';
import { 
  LandingPageNavigation, 
  GraphicsDisplay, 
  LandingPageContent, 
  LandingPageVersion, 
  BlackOwnedStatement,
  StartGameTrigger,
  InsertAITrigger,
  KeyboardCommandsTrigger,
  TouchCommandsTrigger,
  OfflineDownloadsTrigger,
  ExploreGitHubTrigger,
  LandingPageFooter
} from './index';
import { isPhoneOrTabletViewport } from '../../AI/In-Game/Category/UI/Play_Area/Mobile_Portrait';

const CreditsModal = lazy(() =>
  import('../../Modal/Credits').then((m) => ({ default: m.CreditsModal }))
);
const InsertAIModal = lazy(() =>
  import('../../Modal/Insert_AI').then((m) => ({ default: m.InsertAIModal }))
);

interface PoodleLandingPageProps {
  onStart: (viewMode: 'Rider' | 'POV') => void;
  onBack?: () => void;
  onOpenKeyboardModal: () => void;
  onOpenTouchModal?: () => void;
  isPhoneOrTablet?: boolean;
  onOpenDownloads?: () => void;
  isExternalModalOpen?: boolean;
}

export const LandingPageContainer: React.FC<PoodleLandingPageProps> = ({
  onStart,
  onBack,
  onOpenKeyboardModal,
  onOpenTouchModal,
  isPhoneOrTablet,
  onOpenDownloads,
  isExternalModalOpen
}) => {
  const showTouchCommandsBtn =
    typeof isPhoneOrTablet === 'boolean' ? isPhoneOrTablet : isPhoneOrTabletViewport();
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'Rider' | 'POV'>('Rider');

  const testSpeakerSettings = async () => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const convolver = audioCtx.createConvolver();
    
    const sampleRate = audioCtx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * 1.5));
    const impulse = audioCtx.createBuffer(2, length, sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }
    convolver.buffer = impulse;
    convolver.connect(audioCtx.destination);

    const channels = ["Front Left", "Front Center", "Front Right", "Back Left", "Back Right", "Back Center"];
    
    if ('speechSynthesis' in window) {
      for (const channel of channels) {
        const utterance = new SpeechSynthesisUtterance(channel);
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Female')) || voices[0];
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        utterance.rate = 0.8;

        window.speechSynthesis.speak(utterance);
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
    audioCtx.close();
  };

  return (
    <>
      <div 
        className="min-h-screen bg-black text-white flex flex-col items-center p-6 font-sans overflow-y-auto w-full"
        aria-hidden={isCreditsOpen || isAIModalOpen || isExternalModalOpen}
      >
      <header id="Header" className="text-center mb-8">
        <h1 className="text-5xl md:text-7xl font-black text-pink-500 uppercase italic leading-none tracking-tighter">
          Poodle Ride<br/>Adventure
        </h1>
      </header>

      <LandingPageNavigation />
      
      <main className="max-w-4xl w-full space-y-12">
        <GraphicsDisplay viewMode={viewMode} onViewModeChange={setViewMode} />
        
        <LandingPageContent />
        
        <LandingPageVersion />
        
        <BlackOwnedStatement />
        
        <div className="flex flex-wrap gap-4 justify-center py-8">
          <div className="flex flex-col gap-4 items-center">
            <StartGameTrigger onClick={() => onStart(viewMode)} />
            <InsertAITrigger onClick={() => setIsAIModalOpen(true)} />
          </div>
          <div className="flex flex-col gap-4">
            <button 
              onClick={testSpeakerSettings}
              className="px-10 py-4 bg-stone-700 hover:bg-stone-600 text-white rounded-full font-bold text-xl transition-all shadow-lg shadow-stone-600/20 active:scale-95"
            >
              Test Speaker Settings
            </button>
            <KeyboardCommandsTrigger onClick={onOpenKeyboardModal} />
            {showTouchCommandsBtn && onOpenTouchModal && (
              <TouchCommandsTrigger onClick={onOpenTouchModal} />
            )}
            <button 
              type="button"
              onClick={() => setIsCreditsOpen(true)}
              className="px-10 py-4 bg-stone-800 hover:bg-stone-700 text-white rounded-full font-bold text-xl transition-all shadow-lg shadow-stone-800/20 active:scale-95 text-center border border-pink-500/20"
            >
              Credits
            </button>
            {onOpenDownloads && <OfflineDownloadsTrigger onClick={onOpenDownloads} />}
            <ExploreGitHubTrigger />
          </div>
        </div>
      </main>

      <LandingPageFooter />
      </div>

      {isCreditsOpen && (
        <Suspense fallback={null}>
          <CreditsModal isOpen={isCreditsOpen} onClose={() => setIsCreditsOpen(false)} />
        </Suspense>
      )}
      {isAIModalOpen && (
        <Suspense fallback={null}>
          <InsertAIModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} />
        </Suspense>
      )}
    </>
  );
};

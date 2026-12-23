/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { X, Clock } from 'lucide-react';
import { speak } from '@/src/System/Sound/ttsService';
import {
  InterstitialAdThemeDecoration,
  DynamicAIGeneratedAdTheme,
} from '@/src/System/Theme/Interstitial_Ad_Specific';
import { AdBlockerDetected } from '@/src/System/AI/In-Game/Category/UI/Ads/Interstitial/Ad_Blocker_Detected';

/**
 * System/AI/In-Game/Category/UI/Ads/Interstitial/index.tsx
 * Modular Interstitial Ad component with auto-timers, dynamic/static theme decorations, and ad-blocker detection.
 */

export interface InterstitialAdProps {
  onClose: () => void;
  adContent?: React.ReactNode;
  levelTheme?: 'Level0' | 'Level1' | 'AIGeneratedDynamic' | 'Default';
  dynamicArenaTheme?: DynamicAIGeneratedAdTheme;
  isTTSEnabled?: boolean;
}

export const InterstitialAd: React.FC<InterstitialAdProps> = ({
  onClose,
  levelTheme = 'Default',
  dynamicArenaTheme,
  isTTSEnabled = true,
}) => {
  const [timeLeft, setTimeLeft] = useState(120);
  const [canSkip, setCanSkip] = useState(false);
  const [skipTimer, setSkipTimer] = useState(30);

  const [isAdBlocked, setIsAdBlocked] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const isTTSEnabledRef = useRef(isTTSEnabled);
  isTTSEnabledRef.current = isTTSEnabled;
  const hasClosedRef = useRef(false);

  const triggerSafeClose = useCallback(() => {
    if (hasClosedRef.current) return;
    hasClosedRef.current = true;
    onCloseRef.current();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const script = document.createElement('script');
    script.src = "//ads.fairiesdreamsfantasy.com/adserver/www/delivery/asyncjs.php";
    script.async = true;
    
    script.onerror = () => {
      if (!isMounted) return;
      setIsAdBlocked(true);
      if (isTTSEnabledRef.current) {
        speak("Ad blocker detected. Please consider whitelisting our site or making a donation to support independent development.");
      }
    };
    
    document.body.appendChild(script);

    const checkBlocked = setTimeout(() => {
      if (!isMounted) return;
      // @ts-ignore
      if (!window.hasOwnProperty('reviveAsync')) {
        const ins = document.querySelector('ins[data-revive-zoneid="13"]');
        if (ins && (ins.clientHeight === 0 || ins.innerHTML === "")) {
          setIsAdBlocked(true);
        }
      }
    }, 2000);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const skipInterval = setInterval(() => {
      setSkipTimer((prev) => {
        if (prev <= 1) {
          clearInterval(skipInterval);
          setCanSkip(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      isMounted = false;
      clearInterval(timer);
      clearInterval(skipInterval);
      clearTimeout(checkBlocked);
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      triggerSafeClose();
    }
  }, [timeLeft, triggerSafeClose]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center p-6 text-white overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Advertisement"
    >
      <InterstitialAdThemeDecoration theme={levelTheme} dynamicArenaTheme={dynamicArenaTheme} />

      <div className="absolute top-6 right-6 flex items-center gap-4 z-10">
        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 text-xs font-bold uppercase tracking-widest">
          <Clock className="w-4 h-4 text-emerald-500" />
          <span>Auto-continue in {formatTime(timeLeft)}</span>
        </div>
        
        {canSkip ? (
          <button
            type="button"
            onClick={triggerSafeClose}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded-full font-bold uppercase tracking-widest text-xs transition-all shadow-lg shadow-emerald-900/20"
          >
            <X className="w-4 h-4" />
            Skip Ad
          </button>
        ) : (
          <div className="bg-white/5 px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-stone-500 border border-white/5">
            Skip in {skipTimer}s
          </div>
        )}
      </div>

      <div className="max-w-4xl w-full flex flex-col items-center space-y-12 z-10">
        <div className="text-center space-y-4 w-full">
          <h2 className="text-stone-400 text-[10px] font-bold uppercase tracking-[0.4em]">
            {dynamicArenaTheme
              ? `AI-Generated Arena Intermission • ${dynamicArenaTheme.completedLevels} Levels Cleared • Next: ${dynamicArenaTheme.arenaName}`
              : 'Sponsor Message'}
          </h2>
          {dynamicArenaTheme && (
            <p className="text-xs text-emerald-200/80 tracking-wide">
              {dynamicArenaTheme.configurationProfile}
              {dynamicArenaTheme.realWorldInspiration ? ` • Inspired by ${dynamicArenaTheme.realWorldInspiration}` : ''}
            </p>
          )}
          <div
            className="w-full max-w-4xl bg-stone-900/50 rounded-3xl border flex flex-col items-center justify-center overflow-hidden relative group p-8"
            style={
              dynamicArenaTheme
                ? {
                    borderColor: `${dynamicArenaTheme.gentleGlowColor}66`,
                    boxShadow: `0 0 36px ${dynamicArenaTheme.gentleGlowColor}26`,
                  }
                : { borderColor: 'rgba(255, 255, 255, 0.1)' }
            }
          >
            <div 
              style={{ textAlign: 'center', verticalAlign: 'middle', display: 'block', padding: '0px', marginTop: '5%', marginBottom: '5%', borderWidth: '0px' }} 
              title="Advertisement"
            >
              <ins data-revive-zoneid="13" data-revive-id="fe1f19a638c05881542e31deb5ef01ad"></ins>
            </div>

            {isAdBlocked && <AdBlockerDetected />}
          </div>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-stone-500 uppercase tracking-[0.2em] font-bold">
            {dynamicArenaTheme
              ? `Babylon-Free Production | Dynamic Theme: ${dynamicArenaTheme.arenaName} | Player-Powered Gemini Arena`
              : 'Babylon-Free Production | No Paid AI Features Used'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default InterstitialAd;

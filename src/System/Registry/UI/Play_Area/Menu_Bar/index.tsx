/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GameState } from '../../../../AI/In-Game/Logic/GameLogic';
import { SynthMode } from '../../../../../types';
import { isDesktopOfflineDistro, isOfflineDistroMode } from '../../../../Utilities/offlineDistro';

// Import modular components
import { LayoutsMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/Layouts';
import { SoundMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/Sound';
import { AccessibilityMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/Accessibility';
import { Rabbit as DogIcon } from 'lucide-react';
import { VisualsMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/Visuals';
import { ViewMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/View';
import { ToolboxMenu } from '../../../../UI/Play_Area/Main/Menu_Bar/Toolbox';

interface PlayAreaMenuBarProps {
  gameState: GameState;
  onToggleMute: () => void;
  selectedSynth: SynthMode;
  onUpdateSynth: (synth: SynthMode) => void;
  onUpdateNotifications: (notifs: GameState['notifications']) => void;
  onUpdateVisualPrefs: (pref: GameState['visualPrefs']) => void;
  onUpdateKeyboardLayout: (layout: GameState['keyboardLayout']) => void;
  onToggleCoordinates: () => void;
  onToggleDiagnostics: () => void;
  showGrid: boolean;
  setGameState?: (updater: (prev: GameState) => GameState) => void;
  onGoToLanding?: () => void;
  isHeaderVisible?: boolean;
  onToggleGrid: () => void;
  onOpenKeyboardModal: () => void;
  onOpenTouchModal?: () => void;
  isPhoneOrTablet?: boolean;
  onToggleSurroundSound: () => void;
}

export const PlayAreaMenuBar: React.FC<PlayAreaMenuBarProps> = ({
  gameState,
  onToggleMute,
  selectedSynth,
  onUpdateSynth,
  onUpdateNotifications,
  onUpdateVisualPrefs,
  onUpdateKeyboardLayout,
  onToggleCoordinates,
  onToggleDiagnostics,
  showGrid,
  onToggleGrid,
  onOpenKeyboardModal,
  onOpenTouchModal,
  isPhoneOrTablet,
  onToggleSurroundSound,
  setGameState,
  onGoToLanding,
  isHeaderVisible,
}) => {
  const offlineDistro = isOfflineDistroMode();
  const desktopOfflineDistro = isDesktopOfflineDistro();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(!offlineDistro);

  useEffect(() => {
    if (!offlineDistro) return;

    const handleOfflineMenuHotkey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && (e.code === 'KeyF' || e.key.toLowerCase() === 'f')) {
        e.preventDefault();
        e.stopPropagation();
        setIsExpanded((prev) => {
          const next = !prev;
          if (!next) {
            setOpenMenu(null);
            requestAnimationFrame(() => {
              const canvas = document.getElementById('game-canvas') as HTMLElement | null;
              canvas?.focus();
            });
          }
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleOfflineMenuHotkey, true);
    return () => window.removeEventListener('keydown', handleOfflineMenuHotkey, true);
  }, [offlineDistro]);

  const toggleMenu = (menu: string) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  if (!isExpanded) {
    // Offline distros keep the menu hidden without visual noise until Alt+Shift+F is pressed.
    // Linux and FreeDOS offline distros explicitly omit expand/collapse buttons.
    if (offlineDistro || desktopOfflineDistro) {
      return null;
    }
    return (
      <div id="collapsed-menu-trigger" className="relative mt-4 ml-4 z-[100] mb-[3%]">
        <button
          id="expand-menu-btn"
          onClick={() => setIsExpanded(true)}
          className="p-3 bg-black/85 border border-zinc-850 text-zinc-400 hover:text-white rounded-lg backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 group shadow-lg"
          aria-label="Expand Control Hub"
        >
          <ChevronDown size={18} className="-rotate-90 group-hover:translate-x-0.5 transition-transform" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest pr-1">Control Hub</span>
        </button>
      </div>
    );
  }

  return (
    <div
      id="play-area-menu-bar"
      role="menubar"
      aria-label="Play Area Menu Bar"
      className={
        offlineDistro
          ? 'relative w-full h-12 bg-black text-white z-50 border-b border-zinc-800 font-sans select-none flex items-center justify-between px-3 shrink-0'
          : 'relative w-full h-14 bg-black/70 backdrop-blur-md text-white z-50 border-b border-zinc-800/60 font-sans select-none flex items-center justify-center mb-[3%]'
      }
    >
      <div id="menu-bar-inner-flex" className="flex items-center gap-3 px-4 py-2 w-full justify-start">
        
        {(!isHeaderVisible || offlineDistro) && (
          <button
            id="menu-return-landing-btn"
            onClick={onGoToLanding}
            className="w-8 h-8 mr-2 bg-pink-600 hover:bg-pink-500 rounded-full flex items-center justify-center border-2 border-white transition-transform active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-500 shrink-0"
            title="Return to Landing Page"
            aria-label="Return to Landing Page"
          >
            <DogIcon className="text-white w-5 h-5" />
          </button>
        )}

        {/* Collapse Toggle (omitted on Linux and FreeDOS offline distros) */}
        {!desktopOfflineDistro && (
          <button 
            id="collapse-menu-btn"
            onClick={() => setIsExpanded(false)}
            className="p-2 text-zinc-500 hover:text-white transition-colors mr-1"
            aria-label="Collapse Menu"
          >
            <ChevronDown size={16} className="rotate-180" />
          </button>
        )}

        {/* Layouts Menu */}
        <LayoutsMenu 
          gameState={gameState} 
          onUpdateKeyboardLayout={onUpdateKeyboardLayout} 
          isOpen={openMenu === 'layouts'}
          onToggleOpen={() => toggleMenu('layouts')}
        />

        {/* Sound Menu */}
        <SoundMenu 
          gameState={gameState}
          onToggleMute={onToggleMute}
          selectedSynth={selectedSynth}
          onUpdateSynth={onUpdateSynth}
          onToggleSurroundSound={onToggleSurroundSound}
          isOpen={openMenu === 'sound'}
          onToggleOpen={() => toggleMenu('sound')}
        />

        {/* Accessibility Menu */}
        <AccessibilityMenu 
          gameState={gameState}
          onUpdateNotifications={onUpdateNotifications}
          onUpdateGameState={setGameState}
          isOpen={openMenu === 'accessibility'}
          onToggleOpen={() => toggleMenu('accessibility')}
        />

        {/* Visuals Menu */}
        <VisualsMenu 
          gameState={gameState}
          onUpdateVisualPrefs={onUpdateVisualPrefs}
          isOpen={openMenu === 'visuals'}
          onToggleOpen={() => toggleMenu('visuals')}
        />

        {/* View Menu */}
        <ViewMenu 
          gameState={gameState}
          showGrid={showGrid}
          onToggleGrid={onToggleGrid}
          onToggleCoordinates={onToggleCoordinates}
          onOpenKeyboardModal={onOpenKeyboardModal}
          onOpenTouchModal={onOpenTouchModal}
          isPhoneOrTablet={isPhoneOrTablet}
          onUpdateGameState={setGameState}
          isOpen={openMenu === 'view'}
          onToggleOpen={() => toggleMenu('view')}
        />

        {/* Toolbox Menu */}
        <ToolboxMenu 
          gameState={gameState}
          onToggleDiagnostics={onToggleDiagnostics}
          isOpen={openMenu === 'toolbox'}
          onToggleOpen={() => toggleMenu('toolbox')}
        />

      </div>
    </div>
  );
};

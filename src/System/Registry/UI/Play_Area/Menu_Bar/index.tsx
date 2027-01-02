/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GameState } from '../../../../AI/In-Game/Logic/GameLogic';
import { SynthMode } from '../../../../../types';
import { isDesktopOfflineDistro, isOfflineDistroMode } from '../../../../Utilities/offlineDistro';
import { DOMEngine, GeneralDOM } from '../../../../DOM';
import { CentralizedTTS } from '../../../../AI/In-Game/Category/Sound/TTS';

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
  onUpdateResolutionPref?: (res: GameState['resolutionPref']) => void;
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
  onUpdateResolutionPref,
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
  const menuBarRef = useRef<HTMLDivElement | null>(null);
  const pendingDropdownEdgeRef = useRef<'first' | 'last' | null>(null);

  const announceMenu = (message: string) => {
    if (!gameState.isTTSEnabled) return;
    void CentralizedTTS.speak(message, {
      localScreenReaderOnly: gameState.isLocalTTSEnabled,
    });
  };

  // Focus first/last item automatically whenever ArrowDown/ArrowUp opens a dropdown
  useEffect(() => {
    const edge = pendingDropdownEdgeRef.current;
    if (!edge || !openMenu) return;
    pendingDropdownEdgeRef.current = null;
    requestAnimationFrame(() => {
      const dropdown = DOMEngine.findActiveMenuDropdown(menuBarRef.current, openMenu);
      const items = DOMEngine.collectDropdownFocusables(dropdown);
      if (items.length > 0) {
        const target = edge === 'last' ? items[items.length - 1] : items[0];
        target.focus({ preventScroll: true });
      }
    });
  }, [openMenu]);

  // Close open dropdown if user clicks outside the menu bar
  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [openMenu]);

  // Universal Alt+Shift+F shortcut across ALL platforms (Web + ALL offline distros):
  // - Offline distros: toggles visibility, immediately focusing Menu Bar on open and
  //   restoring #game-canvas focus on close via System/DOM + In-Game DOM AI.
  // - Online web: focuses the Menu Bar immediately (or returns to #game-canvas if already inside).
  useEffect(() => {
    const handleMenuBarHotkey = (e: KeyboardEvent) => {
      if (
        e.altKey &&
        e.shiftKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        (e.code === 'KeyF' || e.key.toLowerCase() === 'f')
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') {
          e.stopImmediatePropagation();
        }

        if (offlineDistro) {
          setIsExpanded((prev) => {
            const next = !prev;
            if (next) {
              DOMEngine.cancelPendingCanvasFocus();
              announceMenu('Menu bar opened');
              requestAnimationFrame(() => {
                GeneralDOM.focusMenuBar('play-area-menu-bar');
              });
            } else {
              DOMEngine.rememberFocusedMenuControl('play-area-menu-bar');
              setOpenMenu(null);
              announceMenu('Menu bar hidden. Focus returned to canvas');
              GeneralDOM.returnFocusToCanvas('game-canvas');
            }
            return next;
          });
        } else {
          const active = document.activeElement as HTMLElement | null;
          const inBar = Boolean(menuBarRef.current && active && menuBarRef.current.contains(active));
          if (inBar) {
            DOMEngine.rememberFocusedMenuControl('play-area-menu-bar');
            setOpenMenu(null);
            announceMenu('Focus returned to canvas');
            GeneralDOM.returnFocusToCanvas('game-canvas');
          } else {
            if (!isExpanded) {
              setIsExpanded(true);
            }
            DOMEngine.cancelPendingCanvasFocus();
            announceMenu('Menu bar focused');
            requestAnimationFrame(() => {
              GeneralDOM.focusMenuBar('play-area-menu-bar');
            });
          }
        }
      }
    };

    window.addEventListener('keydown', handleMenuBarHotkey, true);
    return () => window.removeEventListener('keydown', handleMenuBarHotkey, true);
  }, [offlineDistro, isExpanded, gameState.isTTSEnabled, gameState.isLocalTTSEnabled]);

  const toggleMenu = (menu: string) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const handleMenuBarKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!menuBarRef.current) return;

    // Never block Ctrl+W / Meta+W native close or Alt+Shift+F menu toggle
    if (DOMEngine.isNativeWindowCloseShortcut(e)) return;
    if (
      e.altKey &&
      e.shiftKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      (e.code === 'KeyF' || e.key.toLowerCase() === 'f')
    ) {
      return;
    }

    const decision = DOMEngine.evaluateMenuKeyNavigation({
      event: {
        key: e.key,
        code: e.code,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
      },
      menubarEl: menuBarRef.current,
      openMenuKey: openMenu,
      activeElement: document.activeElement as HTMLElement | null,
    });

    if (decision.stopPropagation) {
      e.stopPropagation();
      if (e.nativeEvent && typeof e.nativeEvent.stopImmediatePropagation === 'function') {
        e.nativeEvent.stopImmediatePropagation();
      }
    }
    if (decision.preventDefault) {
      e.preventDefault();
    }

    if (decision.closeMenuBarToCanvas) {
      DOMEngine.rememberFocusedMenuControl('play-area-menu-bar');
      setOpenMenu(null);
      if (offlineDistro) {
        setIsExpanded(false);
        announceMenu('Menu bar hidden. Focus returned to canvas');
      } else if (decision.announcement) {
        announceMenu(decision.announcement);
      }
      GeneralDOM.returnFocusToCanvas('game-canvas');
      return;
    }

    if (decision.nextOpenMenuKey !== undefined) {
      if (decision.focusDropdownEdge) {
        pendingDropdownEdgeRef.current = decision.focusDropdownEdge;
      }
      setOpenMenu(decision.nextOpenMenuKey);
    }

    if (decision.announcement) {
      announceMenu(decision.announcement);
    }

    if (decision.focusTarget) {
      const target = decision.focusTarget;
      requestAnimationFrame(() => {
        target.focus({ preventScroll: true });
      });
    }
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
          onClick={() => {
            setIsExpanded(true);
            requestAnimationFrame(() => GeneralDOM.focusMenuBar('play-area-menu-bar'));
          }}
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
      ref={menuBarRef}
      id="play-area-menu-bar"
      role="menubar"
      tabIndex={-1}
      aria-label="Play Area Menu Bar"
      onKeyDown={handleMenuBarKeyDown}
      onKeyUp={(e) => {
        if (!DOMEngine.isNativeWindowCloseShortcut(e)) {
          e.stopPropagation();
        }
      }}
      className={
        offlineDistro
          ? 'relative w-full h-12 bg-black text-white z-50 border-b border-zinc-800 font-sans select-none flex items-center justify-between px-3 shrink-0 outline-none'
          : 'relative w-full h-14 bg-black/70 backdrop-blur-md text-white z-50 border-b border-zinc-800/60 font-sans select-none flex items-center justify-center mb-[3%] outline-none'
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
          onUpdateResolutionPref={onUpdateResolutionPref}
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

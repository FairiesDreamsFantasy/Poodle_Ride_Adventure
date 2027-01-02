/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Monitor } from 'lucide-react';
import { GameState } from '../../../../../../System/AI/In-Game/Logic/GameLogic';
import { RESOLUTION_OPTIONS, VISUAL_OPTIONS } from './General';

interface VisualsMenuProps {
  gameState: GameState;
  onUpdateVisualPrefs: (pref: GameState['visualPrefs']) => void;
  onUpdateResolutionPref?: (res: GameState['resolutionPref']) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

type VisualsSubmenuView = 'root' | 'graphics' | 'resolution';

export const VisualsMenu: React.FC<VisualsMenuProps> = ({
  gameState,
  onUpdateVisualPrefs,
  onUpdateResolutionPref,
  isOpen,
  onToggleOpen,
}) => {
  const [submenu, setSubmenu] = useState<VisualsSubmenuView>('root');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const activeResolution: GameState['resolutionPref'] = gameState.resolutionPref || 'HD';
  const activeVisualLabel =
    VISUAL_OPTIONS.find((opt) => opt.key === gameState.visualPrefs)?.label || gameState.visualPrefs;

  // Always start cleanly at the top-level Graphics/Resolution submenu list when re-opened
  useEffect(() => {
    if (!isOpen) {
      setSubmenu('root');
    }
  }, [isOpen]);

  // Focus first item cleanly when entering or exiting a submenu via keyboard
  const focusFirstInDropdown = () => {
    requestAnimationFrame(() => {
      const firstBtn = dropdownRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])');
      firstBtn?.focus({ preventScroll: true });
    });
  };

  const openSubmenu = (next: VisualsSubmenuView) => {
    setSubmenu(next);
    focusFirstInDropdown();
  };

  const handleSubmenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (submenu !== 'root' && (e.key === 'ArrowLeft' || e.key === 'Backspace')) {
      e.preventDefault();
      e.stopPropagation();
      openSubmenu('root');
    }
  };

  return (
    <div id="menu-visuals-container" className="relative">
      <button
        id="menu-visuals-btn"
        data-pra-menu-trigger="visuals"
        onClick={onToggleOpen}
        className={`px-3 py-1 text-xs font-mono rounded border transition-all uppercase flex items-center gap-1.5 ${
          isOpen
            ? 'bg-zinc-800 border-zinc-600 text-white'
            : 'bg-black border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
        }`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Monitor size={12} id="menu-visuals-icon" />
        <span>Visuals Mode</span>
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          id="menu-visuals-dropdown"
          role="menu"
          aria-label={
            submenu === 'graphics'
              ? 'Graphics Preferences Submenu'
              : submenu === 'resolution'
                ? 'Resolution Preferences Submenu'
                : 'Visuals Mode Menu'
          }
          data-pra-menu-dropdown="visuals"
          onKeyDown={handleSubmenuKeyDown}
          className="absolute top-[120%] left-0 w-64 bg-black border border-zinc-800 shadow-2xl z-50 py-1.5 rounded-md animate-in fade-in duration-100"
        >
          {submenu === 'root' && (
            <>
              <button
                id="menu-visuals-sub-graphics"
                role="menuitem"
                aria-haspopup="menu"
                onClick={() => openSubmenu('graphics')}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    e.stopPropagation();
                    openSubmenu('graphics');
                  }
                }}
                className="w-full text-left px-3 py-2 hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-mono flex justify-between items-center uppercase tracking-wide text-zinc-200"
              >
                <span className="flex flex-col">
                  <span className="font-bold text-white">Graphics Preferences</span>
                  <span className="text-[10px] text-zinc-500 normal-case">{activeVisualLabel}</span>
                </span>
                <ChevronRight size={14} className="text-zinc-400 shrink-0" />
              </button>

              <div className="border-t border-zinc-800/80 my-1" />

              <button
                id="menu-visuals-sub-resolution"
                role="menuitem"
                aria-haspopup="menu"
                onClick={() => openSubmenu('resolution')}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    e.stopPropagation();
                    openSubmenu('resolution');
                  }
                }}
                className="w-full text-left px-3 py-2 hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-mono flex justify-between items-center uppercase tracking-wide text-zinc-200"
              >
                <span className="flex flex-col">
                  <span className="font-bold text-white">Resolution Preferences</span>
                  <span className="text-[10px] text-zinc-500">{activeResolution}</span>
                </span>
                <ChevronRight size={14} className="text-zinc-400 shrink-0" />
              </button>
            </>
          )}

          {submenu === 'graphics' && (
            <>
              <button
                id="menu-visuals-back-from-graphics"
                role="menuitem"
                onClick={() => openSubmenu('root')}
                className="w-full text-left px-3 py-1.5 hover:bg-zinc-900 focus:bg-zinc-900 text-[11px] font-mono flex items-center gap-1.5 uppercase tracking-wide text-zinc-400 border-b border-zinc-800 mb-1"
              >
                <ChevronLeft size={12} />
                <span>Graphics Preferences</span>
              </button>
              {VISUAL_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  id={`menu-visual-opt-${opt.key}`}
                  role="menuitemradio"
                  aria-checked={gameState.visualPrefs === opt.key}
                  onClick={() => {
                    onUpdateVisualPrefs(opt.key);
                    onToggleOpen();
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-mono flex justify-between items-center uppercase tracking-wide ${
                    gameState.visualPrefs === opt.key ? 'text-white font-bold' : 'text-zinc-500'
                  }`}
                >
                  <span>{opt.label}</span>
                  {gameState.visualPrefs === opt.key && (
                    <div
                      id={`menu-visual-indicator-${opt.key}`}
                      className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                    />
                  )}
                </button>
              ))}
            </>
          )}

          {submenu === 'resolution' && (
            <>
              <button
                id="menu-visuals-back-from-resolution"
                role="menuitem"
                onClick={() => openSubmenu('root')}
                className="w-full text-left px-3 py-1.5 hover:bg-zinc-900 focus:bg-zinc-900 text-[11px] font-mono flex items-center gap-1.5 uppercase tracking-wide text-zinc-400 border-b border-zinc-800 mb-1"
              >
                <ChevronLeft size={12} />
                <span>Resolution Preferences</span>
              </button>
              {RESOLUTION_OPTIONS.map((opt) => {
                const isSelected = activeResolution === opt.key;
                return (
                  <button
                    key={opt.key}
                    id={`menu-resolution-opt-${opt.key}`}
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      onUpdateResolutionPref?.(opt.key);
                      onToggleOpen();
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-mono flex justify-between items-center uppercase tracking-wide ${
                      isSelected ? 'text-white font-bold' : 'text-zinc-500'
                    }`}
                  >
                    <span className="flex flex-col">
                      <span>{opt.label}</span>
                      <span className="text-[10px] text-zinc-500 normal-case font-normal">{opt.detail}</span>
                    </span>
                    {isSelected && (
                      <div
                        id={`menu-resolution-indicator-${opt.key}`}
                        className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                      />
                    )}
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};

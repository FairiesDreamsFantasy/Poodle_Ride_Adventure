/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Keyboards_and_Controllers/Touchscreen/TouchControlDeck.tsx
 *
 * Scientific Multi-Touch Control Deck for Portrait Phones & Tablets.
 *
 * Features:
 * - Multi-touch PointerEvent tracking with `touch-action: none` (zero browser scroll/zoom conflict).
 * - Automatically unlocks WebKit AudioContext on touch gestures.
 * - Clean primary handheld/arcade controls (D-Pad / Smooth Turn + Jump/Interact + Bark + Pause/Resume).
 * - Expandable / Collapsible Scientific Accessibility Deck for secondary commands
 *   (Pet, Lean, Collar, View Mode Rider/POV, Inventory, HUD Readout, Area Info, Gait Cycle).
 * - Zero speaker grills on tablet arcade decks.
 * - Releases all held movement keys automatically on unmount, pause, or hide.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Volume2,
  Hand,
  Heart,
  Eye,
  Briefcase,
  Info,
  Gauge,
  Sparkles,
  CornerUpRight,
} from 'lucide-react';
import type { GameState } from '../../AI/In-Game/Logic/GameLogic';

export type TouchDirectionKey = 'forward' | 'backward' | 'left' | 'right';

export interface TouchControlDeckProps {
  variant: 'phone' | 'tablet';
  gameState: GameState;
  isNearToy: boolean;
  onUnlockAudio?: () => void;
  onHoldDirection: (dir: TouchDirectionKey, pressed: boolean) => void;
  onReleaseAllDirections: () => void;
  onJumpOrInteract: () => void;
  onJumpOnly: () => void;
  onInteract: () => void;
  onBark: () => void;
  onPet: () => void;
  onLean: () => void;
  onCollar: () => void;
  onTogglePause: () => void;
  onToggleViewMode: () => void;
  onToggleInventory: () => void;
  onReadHUD: () => void;
  onCycleGait: () => void;
  onInspectArea: () => void;
  onOpenPoodleSelection: () => void;
}

interface HoldButtonProps {
  id: string;
  label: string;
  ariaLabel: string;
  className: string;
  onPressStart: () => void;
  onPressEnd: () => void;
  children: React.ReactNode;
}

const TouchHoldButton: React.FC<HoldButtonProps> = ({
  id,
  ariaLabel,
  className,
  onPressStart,
  onPressEnd,
  children,
}) => {
  const [active, setActive] = useState(false);
  const pointerIdRef = useRef<number | null>(null);
  const onPressEndRef = useRef(onPressEnd);
  onPressEndRef.current = onPressEnd;

  const release = (expectedPointerId?: number) => {
    if (
      expectedPointerId !== undefined &&
      pointerIdRef.current !== null &&
      pointerIdRef.current !== expectedPointerId
    ) {
      return;
    }
    if (pointerIdRef.current !== null) {
      pointerIdRef.current = null;
      setActive(false);
      onPressEndRef.current();
    }
  };

  useEffect(() => {
    return () => {
      if (pointerIdRef.current !== null) {
        pointerIdRef.current = null;
        onPressEndRef.current();
      }
    };
  }, []);

  return (
    <button
      id={id}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active}
      onPointerDown={(e) => {
        e.preventDefault();
        if (pointerIdRef.current !== null) return;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // Non-fatal on older WebKit
        }
        pointerIdRef.current = e.pointerId;
        setActive(true);
        onPressStart();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        release(e.pointerId);
      }}
      onPointerCancel={(e) => release(e.pointerId)}
      onLostPointerCapture={(e) => release(e.pointerId)}
      onContextMenu={(e) => e.preventDefault()}
      className={`${className} touch-none select-none transition-transform ${
        active ? 'scale-95 brightness-125 ring-2 ring-pink-400' : ''
      }`}
    >
      {children}
    </button>
  );
};

export const TouchControlDeck: React.FC<TouchControlDeckProps> = ({
  variant,
  gameState,
  isNearToy,
  onUnlockAudio,
  onHoldDirection,
  onReleaseAllDirections,
  onJumpOrInteract,
  onJumpOnly,
  onInteract,
  onBark,
  onPet,
  onLean,
  onCollar,
  onTogglePause,
  onToggleViewMode,
  onToggleInventory,
  onReadHUD,
  onCycleGait,
  onInspectArea,
  onOpenPoodleSelection,
}) => {
  const [isScientificDeckExpanded, setIsScientificDeckExpanded] = useState(false);
  const isTablet = variant === 'tablet';

  // Ensure no movement keys remain stuck when deck unmounts, pauses, blurs, or OS gestures interrupt touch
  useEffect(() => {
    if (gameState.isPaused || !gameState.isPlaying || gameState.isInventoryOpen || gameState.isPoodleSelectionOpen) {
      onReleaseAllDirections();
    }
    const handleInterruption = () => onReleaseAllDirections();
    const handleVisibility = () => {
      if (document.hidden) onReleaseAllDirections();
    };
    window.addEventListener('blur', handleInterruption);
    window.addEventListener('pagehide', handleInterruption);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', handleInterruption);
      window.removeEventListener('pagehide', handleInterruption);
      document.removeEventListener('visibilitychange', handleVisibility);
      onReleaseAllDirections();
    };
  }, [gameState.isPaused, gameState.isPlaying, gameState.isInventoryOpen, gameState.isPoodleSelectionOpen, onReleaseAllDirections]);

  const triggerAction = (fn: () => void) => (e: React.PointerEvent | React.MouseEvent) => {
    e.preventDefault();
    onUnlockAudio?.();
    fn();
  };

  const dpadBtnSize = isTablet ? 'w-14 h-14' : 'w-12 h-12';
  const actionBtnSize = isTablet ? 'min-w-[82px] h-14 text-xs' : 'min-w-[66px] h-11 text-[11px]';

  return (
    <section
      id={`touch-control-deck-${variant}`}
      aria-label="Touchscreen Controls"
      className={`w-full shrink-0 bg-zinc-950/95 border-t-2 border-pink-900/60 select-none touch-none ${
        isTablet ? 'px-5 py-3' : 'px-2.5 py-2'
      }`}
    >
      {/* Top Utility Row: Expandable Scientific Deck Toggle + Pause/Resume + Quick Info */}
      <div className="flex items-center justify-between gap-2 mb-2 max-w-[960px] mx-auto">
        <button
          id="touch-deck-expand-toggle"
          type="button"
          aria-expanded={isScientificDeckExpanded}
          onClick={() => {
            onUnlockAudio?.();
            setIsScientificDeckExpanded((prev) => !prev);
          }}
          className={`flex items-center gap-1.5 rounded-lg border border-pink-700/60 bg-zinc-900 hover:bg-zinc-800 text-pink-200 font-bold uppercase tracking-wider active:scale-95 cursor-pointer ${
            isTablet ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-[10px]'
          }`}
        >
          {isScientificDeckExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{isScientificDeckExpanded ? 'Collapse Deck' : 'More Controls'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            id="touch-btn-hud-readout"
            type="button"
            onPointerDown={triggerAction(onReadHUD)}
            aria-label="Read HUD Status"
            className={`flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-200 font-bold uppercase tracking-wider active:scale-95 ${
              isTablet ? 'px-3 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-sky-400" />
            <span>HUD</span>
          </button>

          <button
            id="touch-btn-pause-resume"
            type="button"
            onPointerDown={triggerAction(onTogglePause)}
            aria-label={gameState.isPaused ? 'Resume Game' : 'Pause Game'}
            aria-pressed={gameState.isPaused}
            className={`flex items-center gap-1.5 rounded-lg border font-black uppercase tracking-wider active:scale-95 ${
              gameState.isPaused
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-zinc-900 border-emerald-700/70 text-emerald-300'
            } ${isTablet ? 'px-4 py-1.5 text-xs' : 'px-3 py-1 text-[10px]'}`}
          >
            {gameState.isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{gameState.isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>

      {/* Expandable / Collapsible Scientific Accessibility Deck */}
      {isScientificDeckExpanded && (
        <div
          id="touch-scientific-extra-deck"
          role="region"
          aria-label="Expanded Scientific Touch Controls"
          className={`max-w-[960px] mx-auto mb-2.5 p-2 rounded-xl bg-black/80 border border-pink-800/50 grid gap-1.5 ${
            isTablet ? 'grid-cols-4' : 'grid-cols-4'
          }`}
        >
          <button
            id="touch-btn-pet"
            type="button"
            onPointerDown={triggerAction(onPet)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-pink-700/50 text-pink-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            <span>Pet</span>
          </button>

          <button
            id="touch-btn-lean"
            type="button"
            onPointerDown={triggerAction(onLean)}
            aria-pressed={gameState.isLeaning}
            className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg border text-[10px] font-bold uppercase active:scale-95 ${
              gameState.isLeaning
                ? 'bg-pink-700 border-pink-400 text-white'
                : 'bg-zinc-900 border-zinc-700 text-zinc-200'
            }`}
          >
            <CornerUpRight className="w-3.5 h-3.5 text-amber-400" />
            <span>Lean</span>
          </button>

          <button
            id="touch-btn-collar"
            type="button"
            onPointerDown={triggerAction(onCollar)}
            aria-pressed={gameState.isGraspingCollar}
            className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg border text-[10px] font-bold uppercase active:scale-95 ${
              gameState.isGraspingCollar
                ? 'bg-amber-600 border-amber-300 text-black'
                : 'bg-zinc-900 border-zinc-700 text-zinc-200'
            }`}
          >
            <Hand className="w-3.5 h-3.5 text-amber-300" />
            <span>Collar</span>
          </button>

          <button
            id="touch-btn-view-mode"
            type="button"
            onPointerDown={triggerAction(onToggleViewMode)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span>{gameState.viewMode}</span>
          </button>

          <button
            id="touch-btn-gait"
            type="button"
            onPointerDown={triggerAction(onCycleGait)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
            <span>Gait</span>
          </button>

          <button
            id="touch-btn-inventory"
            type="button"
            onPointerDown={triggerAction(onToggleInventory)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Briefcase className="w-3.5 h-3.5 text-orange-400" />
            <span>Bag</span>
          </button>

          <button
            id="touch-btn-inspect"
            type="button"
            onPointerDown={triggerAction(onInspectArea)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Info className="w-3.5 h-3.5 text-violet-400" />
            <span>Inspect</span>
          </button>

          <button
            id="touch-btn-poodles"
            type="button"
            onPointerDown={triggerAction(onOpenPoodleSelection)}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-zinc-900 border border-pink-700/60 text-pink-200 text-[10px] font-bold uppercase active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Poodles</span>
          </button>
        </div>
      )}

      {/* Primary Handheld / Arcade Split Control Deck (Zero Speaker Grills) */}
      <div className="max-w-[960px] mx-auto flex items-center justify-between gap-3">
        {/* Left Pad: Directional D-Pad */}
        <div
          id="touch-dpad-cluster"
          className="grid grid-cols-3 grid-rows-3 gap-1 place-items-center"
          role="group"
          aria-label="Directional Movement Pad"
        >
          <div />
          <TouchHoldButton
            id="touch-dpad-up"
            label="Up"
            ariaLabel="Move Forward"
            className={`${dpadBtnSize} rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white flex items-center justify-center shadow-md`}
            onPressStart={() => {
              onUnlockAudio?.();
              onHoldDirection('forward', true);
            }}
            onPressEnd={() => onHoldDirection('forward', false)}
          >
            <ArrowUp className={isTablet ? 'w-7 h-7' : 'w-6 h-6'} />
          </TouchHoldButton>
          <div />

          <TouchHoldButton
            id="touch-dpad-left"
            label="Left"
            ariaLabel="Turn Left"
            className={`${dpadBtnSize} rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white flex items-center justify-center shadow-md`}
            onPressStart={() => {
              onUnlockAudio?.();
              onHoldDirection('left', true);
            }}
            onPressEnd={() => onHoldDirection('left', false)}
          >
            <ArrowLeft className={isTablet ? 'w-7 h-7' : 'w-6 h-6'} />
          </TouchHoldButton>
          <div
            className={`${
              isTablet ? 'w-8 h-8' : 'w-7 h-7'
            } rounded-full bg-zinc-900/90 border border-zinc-700/80`}
            aria-hidden="true"
          />
          <TouchHoldButton
            id="touch-dpad-right"
            label="Right"
            ariaLabel="Turn Right"
            className={`${dpadBtnSize} rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white flex items-center justify-center shadow-md`}
            onPressStart={() => {
              onUnlockAudio?.();
              onHoldDirection('right', true);
            }}
            onPressEnd={() => onHoldDirection('right', false)}
          >
            <ArrowRight className={isTablet ? 'w-7 h-7' : 'w-6 h-6'} />
          </TouchHoldButton>

          <div />
          <TouchHoldButton
            id="touch-dpad-down"
            label="Down"
            ariaLabel="Move Backward"
            className={`${dpadBtnSize} rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white flex items-center justify-center shadow-md`}
            onPressStart={() => {
              onUnlockAudio?.();
              onHoldDirection('backward', true);
            }}
            onPressEnd={() => onHoldDirection('backward', false)}
          >
            <ArrowDown className={isTablet ? 'w-7 h-7' : 'w-6 h-6'} />
          </TouchHoldButton>
          <div />
        </div>

        {/* Center Info Badge on Tablet Arcade Layout */}
        {isTablet && (
          <div className="flex flex-col items-center justify-center text-center px-3 py-2 rounded-xl bg-zinc-900/70 border border-zinc-800 min-w-[140px]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-pink-400 font-bold">
              {gameState.movementMode}
            </span>
            <span className="text-xs font-bold text-stone-200 truncate max-w-[150px]">
              {gameState.ridingAnimal}
            </span>
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
              {gameState.viewMode} View
            </span>
          </div>
        )}

        {/* Right Pad: Tactile Arcade Action Buttons */}
        <div
          id="touch-action-cluster"
          className="grid grid-cols-2 gap-2"
          role="group"
          aria-label="Action Buttons"
        >
          <button
            id="touch-btn-bark"
            type="button"
            aria-label="Bark"
            onPointerDown={triggerAction(onBark)}
            className={`${actionBtnSize} px-3 rounded-2xl bg-pink-600 hover:bg-pink-500 border-2 border-pink-400 text-white font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-pink-900/30 active:scale-95`}
          >
            <Volume2 className="w-4 h-4" />
            <span>Bark</span>
          </button>

          <button
            id="touch-btn-interact"
            type="button"
            aria-label="Interact"
            onPointerDown={triggerAction(onInteract)}
            className={`${actionBtnSize} px-3 rounded-2xl bg-amber-600 hover:bg-amber-500 border-2 border-amber-300 text-black font-black uppercase tracking-wider flex items-center justify-center shadow-lg shadow-amber-900/30 active:scale-95`}
          >
            <span>Interact</span>
          </button>

          <button
            id="touch-btn-jump-primary"
            type="button"
            aria-label={isNearToy || gameState.isToyReady ? 'A: Interact or Jump' : 'A: Jump'}
            onPointerDown={triggerAction(isNearToy || gameState.isToyReady ? onJumpOrInteract : onJumpOnly)}
            className={`col-span-2 ${
              isTablet ? 'h-14 text-sm' : 'h-12 text-xs'
            } px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 border-2 border-emerald-300 text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 active:scale-95`}
          >
            <span>{isNearToy || gameState.isToyReady ? 'A • Jump / Interact' : 'A • Jump'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};

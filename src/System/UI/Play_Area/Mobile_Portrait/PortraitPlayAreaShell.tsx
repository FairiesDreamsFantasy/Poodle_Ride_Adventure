/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Mobile_Portrait/PortraitPlayAreaShell.tsx
 *
 * Scientific Non-Scrolling Portrait Play Area Shell for Phones & Tablets.
 *
 * Architectural Mandates Enforced:
 * 1. Landscape orientation is untouched; this shell only mounts in phone_portrait / tablet_portrait.
 * 2. HUD is strictly positioned ABOVE the canvas (v0.9.9.7 / AGENTS.md preservation).
 * 3. "Poodle Ride Adventure" return-to-landing button is positioned at the LEFT of the collapsible menu bar.
 * 4. Default canvas mode is 'retro_upper_landscape' with a dedicated mode switch to 'full_vertical'.
 * 5. Non-scrolling play area (h-[100dvh] overflow-hidden touch-none) so controls never require scrolling.
 * 6. Zero speaker grills on tablet arcade layouts.
 * 7. Touchscreen controls automatically hide when a keyboard or game controller is connected, and return
 *    when disconnected or restored.
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Monitor,
  Smartphone,
  Pause,
  Play,
  X,
  Hand,
  Gamepad2,
  Keyboard,
  Rabbit as DogIcon,
} from 'lucide-react';
import type { GameState } from '../../../AI/In-Game/Logic/GameLogic';
import { DIRECTIONS } from '../../../Engine/Core/Constants';
import {
  getMeasurementDescription,
  getSpeedDescription,
} from '../../../Engine/Science/Physics/Measurements';
import {
  CourseGraphEngine,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
} from '../../../Engine/Computer_Science/Course_Graph';
import type { SynthMode } from '../../../../types';
import {
  DEFAULT_PORTRAIT_CANVAS_MODE,
  PortraitCanvasScreenMode,
  resolvePortraitCanvasFrame,
} from '../../../AI/In-Game/Category/UI/Play_Area/Mobile_Portrait';
import type { ActiveInputModality } from '../../../Keyboards_and_Controllers/Touchscreen/InputModalityDetector';
import {
  TouchControlDeck,
  TouchDirectionKey,
} from '../../../Keyboards_and_Controllers/Touchscreen/TouchControlDeck';
import type { ControllerBrand } from '../../../Keyboards_and_Controllers/Game_Controllers';
import FloorFoyerGrid from '../../../Engine/Mathematics/Grid/Floor_Foyer_Grid';

// Reuse existing Menu Bar dropdown modules (zero duplicated menu logic)
import { LayoutsMenu } from '../Main/Menu_Bar/Layouts';
import { SoundMenu } from '../Main/Menu_Bar/Sound';
import { AccessibilityMenu } from '../Main/Menu_Bar/Accessibility';
import { VisualsMenu } from '../Main/Menu_Bar/Visuals';
import { ViewMenu } from '../Main/Menu_Bar/View';
import { ToolboxMenu } from '../Main/Menu_Bar/Toolbox';

export interface MobilePortraitPlayAreaProps {
  variant: 'phone' | 'tablet';
  canvasRef: React.RefObject<HTMLCanvasElement>;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  gameWidth: number;
  gameHeight: number;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  isNearToy: boolean;
  selectedSynth: SynthMode;
  onUpdateSynth: (synth: SynthMode) => void;
  onToggleMute: () => void;
  onToggleSurroundSound: () => void;
  onUpdateNotifications: (notifs: GameState['notifications']) => void;
  onUpdateVisualPrefs: (pref: GameState['visualPrefs']) => void;
  onUpdateResolutionPref?: (res: GameState['resolutionPref']) => void;
  onUpdateKeyboardLayout: (layout: GameState['keyboardLayout']) => void;
  onToggleCoordinates: () => void;
  onToggleDiagnostics: () => void;
  onToggleGrid: () => void;
  onOpenKeyboardModal: () => void;
  onOpenTouchModal: () => void;
  onGoToLanding: () => void;
  onTogglePause: () => void;
  onToyRideChoice: (choice: boolean) => void;
  onCanvasMounted?: () => void;
  // Input modality state
  activeModality: ActiveInputModality;
  shouldShowTouchControls: boolean;
  isGamepadConnected: boolean;
  gamepadBrand: ControllerBrand;
  onRestoreTouchControls: () => void;
  // Touch actions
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
  onToggleViewMode: () => void;
  onToggleInventory: () => void;
  onReadHUD: () => void;
  onCycleGait: () => void;
  onInspectArea: () => void;
  onOpenPoodleSelection: () => void;
}

export const PortraitPlayAreaShell: React.FC<MobilePortraitPlayAreaProps> = ({
  variant,
  canvasRef,
  gameState,
  setGameState,
  gameWidth,
  gameHeight,
  showGrid,
  setShowGrid,
  isNearToy,
  selectedSynth,
  onUpdateSynth,
  onToggleMute,
  onToggleSurroundSound,
  onUpdateNotifications,
  onUpdateVisualPrefs,
  onUpdateResolutionPref,
  onUpdateKeyboardLayout,
  onToggleCoordinates,
  onToggleDiagnostics,
  onToggleGrid,
  onOpenKeyboardModal,
  onOpenTouchModal,
  onGoToLanding,
  onTogglePause,
  onToyRideChoice,
  onCanvasMounted,
  activeModality,
  shouldShowTouchControls,
  isGamepadConnected,
  gamepadBrand,
  onRestoreTouchControls,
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
  onToggleViewMode,
  onToggleInventory,
  onReadHUD,
  onCycleGait,
  onInspectArea,
  onOpenPoodleSelection,
}) => {
  const isTablet = variant === 'tablet';
  const [screenMode, setScreenMode] = useState<PortraitCanvasScreenMode>(
    DEFAULT_PORTRAIT_CANVAS_MODE
  );
  const [isMenuBarExpanded, setIsMenuBarExpanded] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    onCanvasMounted?.();
  }, [onCanvasMounted]);

  const toggleMenu = (menu: string) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const toggleScreenMode = () => {
    onUnlockAudio?.();
    setScreenMode((prev) =>
      prev === 'retro_upper_landscape' ? 'full_vertical' : 'retro_upper_landscape'
    );
  };

  const frame = resolvePortraitCanvasFrame(
    screenMode,
    isTablet,
    shouldShowTouchControls
  );

  const m = (val: number, type: 'distance' | 'longDistance' | 'smallDistance' | 'height') =>
    getMeasurementDescription(val, gameState.measurementSystem, type);

  const scientificSpeed = getSpeedDescription(gameState.speed, gameState.measurementSystem);
  const facingDir = DIRECTIONS[Math.round(gameState.rotation / 45) % 8] || 'North';

  const positionLabel = CourseGraphEngine.hasDistanceSpine(gameState.area)
    ? `${m(Math.round(gameState.pathDistanceFeet ?? 0), 'distance')} / ${m(
        CourseGraphEngine.getTrackLengthFeet(gameState.area) ??
          CourseGraphEngine.getSegment(gameState.area)?.lengthFeet ??
          0,
        'distance'
      )}`
    : `${m(Math.round(gameState.gridX), 'distance')}, ${m(Math.round(gameState.gridY), 'distance')}`;

  return (
    <div
      id={`mobile-portrait-play-area-${variant}`}
      data-layout-variant={variant}
      data-screen-mode={screenMode}
      data-input-modality={activeModality}
      className="h-[100dvh] w-full overflow-hidden flex flex-col bg-black text-white font-sans select-none touch-none"
    >
      {/* 1. COLLAPSIBLE TOP MENU BAR — "Poodle Ride Adventure" strictly on the LEFT */}
      <header
        id="portrait-menu-bar-shell"
        className="w-full shrink-0 bg-zinc-950/95 border-b border-pink-900/50 z-50"
      >
        <div
          className={`flex items-center justify-between gap-2 ${
            isTablet ? 'px-4 py-2' : 'px-2.5 py-1.5'
          }`}
        >
          {/* LEFT: "Poodle Ride Adventure" return-to-landing button */}
          <button
            id="portrait-landing-home-btn"
            type="button"
            onClick={onGoToLanding}
            aria-label="Poodle Ride Adventure — Return to Landing Page"
            title="Return to Landing Page"
            className={`flex items-center gap-2 rounded-xl bg-pink-600/20 hover:bg-pink-600/35 border border-pink-500/60 text-pink-300 font-black italic uppercase tracking-tight active:scale-95 transition-all shrink-0 cursor-pointer ${
              isTablet ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-[11px]'
            }`}
          >
            <DogIcon className={isTablet ? 'w-4 h-4 text-pink-400' : 'w-3.5 h-3.5 text-pink-400'} />
            <span className="truncate max-w-[165px] sm:max-w-none">Poodle Ride Adventure</span>
          </button>

          {/* RIGHT: Mode Switch + Restore Touch (if keyboard-hidden) + Pause/Resume + Collapse/Expand Menu */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Retro Screen <-> Full Vertical Mode Switch */}
            <button
              id="portrait-screen-mode-switch"
              type="button"
              onClick={toggleScreenMode}
              aria-label={`Switch portrait screen mode. Currently ${frame.modeLabel}`}
              title="Toggle Retro Upper Screen / Full Vertical Screen"
              className={`flex items-center gap-1 rounded-lg border border-pink-700/60 bg-zinc-900 hover:bg-zinc-800 text-pink-200 font-bold uppercase tracking-wider active:scale-95 cursor-pointer ${
                isTablet ? 'px-3 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'
              }`}
            >
              {screenMode === 'retro_upper_landscape' ? (
                <Monitor className="w-3.5 h-3.5 text-pink-400" />
              ) : (
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>{screenMode === 'retro_upper_landscape' ? 'Retro' : 'Vertical'}</span>
            </button>

            {/* Input Modality Indicator / Touch Restore when hidden by keyboard */}
            {!shouldShowTouchControls && !isGamepadConnected && (
              <button
                id="portrait-restore-touch-btn"
                type="button"
                onClick={() => {
                  onUnlockAudio?.();
                  onRestoreTouchControls();
                }}
                aria-label="Show Touchscreen Controls"
                title="Keyboard active — tap to show Touchscreen Controls"
                className={`flex items-center gap-1 rounded-lg border border-amber-500/60 bg-amber-950/50 hover:bg-amber-900/50 text-amber-200 font-bold uppercase tracking-wider active:scale-95 cursor-pointer ${
                  isTablet ? 'px-2.5 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'
                }`}
              >
                <Hand className="w-3.5 h-3.5 text-amber-300" />
                <span>Touch</span>
              </button>
            )}

            {isGamepadConnected && (
              <span
                id="portrait-gamepad-active-badge"
                aria-label={`${gamepadBrand} game controller connected`}
                className={`flex items-center gap-1 rounded-lg border border-emerald-600/60 bg-emerald-950/60 text-emerald-300 font-bold uppercase tracking-wider ${
                  isTablet ? 'px-2.5 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{gamepadBrand}</span>
              </span>
            )}

            {/* Quick Pause / Resume always reachable even when touch deck is hidden */}
            {!shouldShowTouchControls && (
              <button
                id="portrait-topbar-pause-btn"
                type="button"
                onClick={() => {
                  onUnlockAudio?.();
                  onTogglePause();
                }}
                aria-label={gameState.isPaused ? 'Resume Game' : 'Pause Game'}
                className={`flex items-center gap-1 rounded-lg border font-bold uppercase tracking-wider active:scale-95 cursor-pointer ${
                  gameState.isPaused
                    ? 'bg-emerald-600 border-emerald-400 text-white'
                    : 'bg-zinc-900 border-emerald-700/60 text-emerald-300'
                } ${isTablet ? 'px-3 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'}`}
              >
                {gameState.isPaused ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
                <span>{gameState.isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            {/* Collapsible Menu Bar Toggle */}
            <button
              id="portrait-menu-collapse-toggle"
              type="button"
              aria-expanded={isMenuBarExpanded}
              aria-label={isMenuBarExpanded ? 'Collapse Menu Bar' : 'Expand Menu Bar'}
              onClick={() => {
                setIsMenuBarExpanded((prev) => {
                  if (prev) setOpenMenu(null);
                  return !prev;
                });
              }}
              className={`flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-bold uppercase tracking-wider active:scale-95 cursor-pointer ${
                isTablet ? 'px-3 py-1.5 text-xs' : 'px-2 py-1 text-[10px]'
              }`}
            >
              <span>Menu</span>
              {isMenuBarExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Secondary Menu Strip (Zero vertical scroll bloat when collapsed) */}
        {isMenuBarExpanded && (
          <div
            id="portrait-expanded-menu-strip"
            className={`w-full border-t border-zinc-800/80 bg-black/90 flex flex-wrap items-center justify-center gap-1.5 ${
              isTablet ? 'px-4 py-2' : 'px-2 py-1.5'
            }`}
          >
            <LayoutsMenu
              gameState={gameState}
              onUpdateKeyboardLayout={onUpdateKeyboardLayout}
              isOpen={openMenu === 'layouts'}
              onToggleOpen={() => toggleMenu('layouts')}
            />
            <SoundMenu
              gameState={gameState}
              onToggleMute={onToggleMute}
              selectedSynth={selectedSynth}
              onUpdateSynth={onUpdateSynth}
              onToggleSurroundSound={onToggleSurroundSound}
              isOpen={openMenu === 'sound'}
              onToggleOpen={() => toggleMenu('sound')}
            />
            <AccessibilityMenu
              gameState={gameState}
              onUpdateNotifications={onUpdateNotifications}
              onUpdateGameState={setGameState}
              isOpen={openMenu === 'accessibility'}
              onToggleOpen={() => toggleMenu('accessibility')}
            />
            <VisualsMenu
              gameState={gameState}
              onUpdateVisualPrefs={onUpdateVisualPrefs}
              onUpdateResolutionPref={onUpdateResolutionPref}
              isOpen={openMenu === 'visuals'}
              onToggleOpen={() => toggleMenu('visuals')}
            />
            <ViewMenu
              gameState={gameState}
              showGrid={showGrid}
              onToggleGrid={onToggleGrid}
              onToggleCoordinates={onToggleCoordinates}
              onOpenKeyboardModal={onOpenKeyboardModal}
              onOpenTouchModal={onOpenTouchModal}
              isPhoneOrTablet={true}
              onUpdateGameState={setGameState}
              isOpen={openMenu === 'view'}
              onToggleOpen={() => toggleMenu('view')}
            />
            <ToolboxMenu
              gameState={gameState}
              onToggleDiagnostics={onToggleDiagnostics}
              isOpen={openMenu === 'toolbox'}
              onToggleOpen={() => toggleMenu('toolbox')}
            />
            <button
              id="portrait-menu-touch-commands-shortcut"
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenTouchModal();
              }}
              className="px-2.5 py-1 text-[11px] font-mono rounded border border-pink-700/70 bg-pink-950/40 text-pink-200 hover:bg-pink-900/50 uppercase flex items-center gap-1 cursor-pointer"
            >
              <Hand className="w-3 h-3 text-pink-400" />
              <span>Touch Commands</span>
            </button>
          </div>
        )}
      </header>

      {/* 2. HUD STRICTLY ABOVE CANVAS (v0.9.9.7 / AGENTS.md Preservation) */}
      <section
        id="portrait-hud-above-canvas"
        aria-label="Game Status HUD"
        className={`w-full shrink-0 bg-stone-950/95 border-b border-stone-800 font-mono ${
          isTablet ? 'px-5 py-2 text-xs' : 'px-2.5 py-1.5 text-[10px]'
        }`}
      >
        <div className="max-w-[960px] mx-auto grid grid-cols-4 gap-2 items-center">
          <div className="min-w-0">
            <p className="text-stone-500 uppercase text-[9px] leading-none mb-0.5">Location</p>
            <p className="text-white font-bold truncate">{gameState.area}</p>
          </div>

          <div className="min-w-0">
            <p className="text-stone-500 uppercase text-[9px] leading-none mb-0.5">
              {CourseGraphEngine.hasDistanceSpine(gameState.area) ? 'Track' : 'Pos (X,Y)'}
            </p>
            <p className="text-white font-bold truncate">{positionLabel}</p>
          </div>

          <div className="min-w-0">
            <p className="text-stone-500 uppercase text-[9px] leading-none mb-0.5">Speed / Gait</p>
            <p className="text-pink-300 font-bold truncate">
              {scientificSpeed}
              {CourseGraphEngine.isTrackSegment(gameState.area)
                ? ` · L${laneToNumber(clampLaneIndex(gameState.currentLane ?? 0))}`
                : ''}
            </p>
          </div>

          <div className="min-w-0 text-right">
            <p className="text-stone-500 uppercase text-[9px] leading-none mb-0.5">Facing</p>
            <p className="text-emerald-300 font-bold truncate">
              {facingDir}
              {CourseGraphEngine.isTrackSegment(gameState.area)
                ? ` (${laneToLabel(clampLaneIndex(gameState.currentLane ?? 0))})`
                : ''}
            </p>
          </div>
        </div>

        {gameState.showDiagnostics && (
          <div className="max-w-[960px] mx-auto mt-1 pt-1 border-t border-white/10 flex items-center justify-between text-[9px] text-stone-400">
            <span>State: {gameState.isPaused ? 'PAUSED' : 'ACTIVE'}</span>
            <span>Units: {gameState.measurementSystem}</span>
            <span className="flex items-center gap-1">
              {activeModality === 'keyboard' && <Keyboard className="w-3 h-3" />}
              {activeModality === 'gamepad' && <Gamepad2 className="w-3 h-3" />}
              {activeModality === 'touchscreen' && <Hand className="w-3 h-3" />}
              <span>{activeModality.toUpperCase()}</span>
            </span>
          </div>
        )}
      </section>

      {/* 3. PORTRAIT CANVAS STAGE (Retro Upper-Landscape OR Full-Vertical; ZERO Speaker Grills) */}
      <main
        id="portrait-canvas-stage"
        className={`flex-1 min-h-0 w-full flex flex-col items-center ${
          screenMode === 'retro_upper_landscape'
            ? isTablet
              ? 'justify-start pt-4 px-5 pb-2 bg-gradient-to-b from-zinc-950 via-black to-zinc-950'
              : 'justify-start pt-2 px-2 pb-1 bg-gradient-to-b from-zinc-950 via-black to-zinc-950'
            : isTablet
            ? 'justify-center p-2 bg-black'
            : 'justify-center p-1 bg-black'
        }`}
      >
        <div
          role="application"
          aria-label="Poodle Ride Adventure Portrait Play Area"
          className={`${frame.wrapperClassName} relative flex items-center justify-center`}
        >
          <canvas
            id="game-canvas"
            ref={canvasRef}
            width={gameWidth}
            height={gameHeight}
            role="application"
            className={frame.canvasClassName}
            style={{
              filter:
                gameState.visualPrefs === '3DPlus'
                  ? 'drop-shadow(0 0 10px rgba(255, 120, 180, 0.45)) saturate(1.05) brightness(1.02)'
                  : undefined,
            }}
            tabIndex={0}
            aria-label="Poodle Ride Adventure Play Area"
          />

          {/* Pause Overlay */}
          {gameState.isPaused && (
            <div className="absolute inset-0 z-[60] bg-black/70 backdrop-blur-md flex flex-col items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-neutral-900 border-4 border-emerald-600 rounded-3xl shadow-2xl text-center w-full ${
                  isTablet ? 'max-w-sm p-8' : 'max-w-[270px] p-5'
                }`}
              >
                <div className="mb-4 flex justify-center">
                  <div className="p-4 bg-emerald-600/20 rounded-full">
                    <Pause className={isTablet ? 'w-12 h-12 text-emerald-500' : 'w-8 h-8 text-emerald-500'} />
                  </div>
                </div>
                <h2
                  className={`font-black text-white italic uppercase tracking-tighter mb-2 ${
                    isTablet ? 'text-3xl' : 'text-2xl'
                  }`}
                >
                  Game Paused
                </h2>
                <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-5">
                  Tap Resume or Press Start / Shift-8
                </p>
                <button
                  id="portrait-overlay-resume-btn"
                  type="button"
                  onClick={onTogglePause}
                  className="w-full py-3.5 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-500 transition-all active:scale-95 shadow-lg shadow-emerald-900/40"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Resume Adventure</span>
                </button>
              </motion.div>
            </div>
          )}

          {/* Toy / Story Book Prompt Overlay */}
          {gameState.isToyReady && !gameState.isRidingToy && (
            <div className="absolute inset-x-0 bottom-3 flex flex-col items-center z-40 px-3">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/92 backdrop-blur px-5 py-4 rounded-2xl border-2 border-pink-500 shadow-2xl text-center max-w-sm w-full"
              >
                <p className="text-white font-bold text-sm mb-4 leading-snug">
                  {isNearToy
                    ? 'HOP ON THIS TOY (requires to complete at least 7 courses). Would you like to ride it?'
                    : 'There is a story book here on a stand. Would you like to read it?'}
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    type="button"
                    onClick={() => onToyRideChoice(true)}
                    className="min-h-[44px] px-7 py-2 bg-[#ff5722] text-white rounded-full font-black uppercase tracking-widest active:scale-95 shadow-lg"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => onToyRideChoice(false)}
                    className="min-h-[44px] px-7 py-2 bg-[#add8e6] text-black rounded-full font-black uppercase tracking-widest active:scale-95 shadow-lg"
                  >
                    No
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {/* Floor Grid Map Overlay */}
          <AnimatePresence>
            {showGrid && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                className="absolute inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-sm"
              >
                <div className="relative max-w-full max-h-full">
                  <button
                    type="button"
                    onClick={() => setShowGrid(false)}
                    aria-label="Close Map"
                    className="absolute -top-3 -right-3 w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-pink-500 z-[60]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <FloorFoyerGrid
                    playerX={gameState.gridX}
                    playerY={gameState.gridY}
                    area={gameState.area}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Retro Upper-Landscape Framing Caption on Tablet (Strictly NO speaker grills) */}
        {screenMode === 'retro_upper_landscape' && isTablet && !shouldShowTouchControls && (
          <div className="mt-4 px-5 py-2.5 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 text-center max-w-md">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400">
              {isGamepadConnected
                ? `${gamepadBrand.toUpperCase()} Controller Active • Press A to Jump or Interact`
                : 'Physical Keyboard Active • Touch Deck Auto-Hidden'}
            </p>
          </div>
        )}
      </main>

      {/* 4. SCIENTIFIC TOUCHSCREEN CONTROL DECK (Auto-hidden on Keyboard or Game Controller) */}
      {shouldShowTouchControls && (
        <TouchControlDeck
          variant={variant}
          gameState={gameState}
          isNearToy={isNearToy}
          onUnlockAudio={onUnlockAudio}
          onHoldDirection={onHoldDirection}
          onReleaseAllDirections={onReleaseAllDirections}
          onJumpOrInteract={onJumpOrInteract}
          onJumpOnly={onJumpOnly}
          onInteract={onInteract}
          onBark={onBark}
          onPet={onPet}
          onLean={onLean}
          onCollar={onCollar}
          onTogglePause={onTogglePause}
          onToggleViewMode={onToggleViewMode}
          onToggleInventory={onToggleInventory}
          onReadHUD={onReadHUD}
          onCycleGait={onCycleGait}
          onInspectArea={onInspectArea}
          onOpenPoodleSelection={onOpenPoodleSelection}
        />
      )}
    </div>
  );
};

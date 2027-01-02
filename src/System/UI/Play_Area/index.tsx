/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { Suspense, lazy, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { InterstitialAdPolicyEngine } from '@/src/System/AI/In-Game/Category/UI/Ads/Policy';
import { SoundManager } from '@/src/System/Sound/SoundManager';
import { CentralizedTTS, OnboardScreenReader } from '@/src/System/AI/In-Game/Category/Sound/TTS';
import { isInterstitialAdExemptDistro, isOfflineDistroMode } from '@/src/System/Utilities/offlineDistro';
import { manageDoorProximity } from '@/src/System/UI/Play_Area/General/DoorManager';
import {
  GameState,
  INITIAL_STATE,
  DIRECTIONS,
  GAME_WIDTH,
  GAME_HEIGHT,
  SynthMode
} from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  attachGameKeyboardListeners,
  evaluatePlayAreaActivity,
  evaluateOrientationAndStrafing,
  evaluateStoryBookProximity,
  executePoodleJump,
  executePoodleRotate,
  executeToyRideChoice,
  pollObstacleProximityBeep,
  runPlayAreaMovementTick,
  scheduleAutomationSequenceStep,
  startPlayAreaSession,
  syncCoinsForArea,
  syncStoryBookPoodleAutoSwitch,
  syncToyAndBookAnnouncements
} from '@/src/System/AI/In-Game/Category/UI/Play_Area';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { formulateAreaMetrics as formulateArenaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { checkCollision } from '@/src/System/Engine/Core/C/Collision';
import { checkAnnouncementFlags } from '@/src/System/Engine/Core/Announcement';
import { detectHardwareProfile } from '@/src/System/HardwareOptimization';
import { PlayAreaMenuBar, GameView, HUD, Diagnostics } from '@/src/System/Registry/UI/Play_Area';
import { PlayAreaHeader } from '@/src/System/UI/Play_Area/Header';
import { PlayAreaFooter } from '@/src/System/UI/Play_Area/Footer';
import { SystemTheme, ThemeProvider } from '@/src/System/Theme';
import { getMeasurementDescription, getSpeedDescription, convertText } from '@/src/System/Engine/Science/Physics/Measurements';
import { checkCourseTransition } from '@/src/System/Levels/CourseManager';
import { generateObstacles, checkObstacleCollision } from '@/src/System/Building_Blocks/Obstacles/ObstacleManager';
import { BitMode } from '@/src/types';
import { generateCoins, checkCoinCollection } from '@/src/System/Items/Coins';
import { getWallDescription } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PoodleLandingPage } from '@/src/System/UI/Landing_Page';
import { triggerAmbientSounds } from '@/src/System/Engine/Audio/Ambient';
import { handleGoatSchedule } from '@/src/System/Engine/Audio/GoatSchedule';
import { GeneralDOM, DOMEngine } from '@/src/System/DOM';
import { MultipleChoiceOverlay } from '@/src/System/UI/Play_Area/Components/MultipleChoiceOverlay';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import {
  PoodleRideProps,
  MovementContext,
  handleMoveForward,
  handleMoveReverse,
  bark as poodleBark,
  pet as poodlePet,
  lean as poodleLean,
  collar as poodleCollar
} from '@/src/System/UI/Play_Area/Main/General';

import {
  useMobilePortraitLayout,
} from '@/src/System/AI/In-Game/Category/UI/Play_Area/Mobile_Portrait';
import {
  useInputModalityController,
} from '@/src/System/Keyboards_and_Controllers/Touchscreen/InputModalityDetector';
import type {
  TouchDirectionKey,
} from '@/src/System/Keyboards_and_Controllers/Touchscreen/TouchControlDeck';
import {
  GameControllerManager,
  resolveGamepadAButtonRole,
} from '@/src/System/Keyboards_and_Controllers/Game_Controllers';
import {
  cycleCedellaAdjustableGait,
  resetGallopRunUpState,
} from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';
import {
  DirectionalInputArbiter,
} from '@/src/System/Keyboards_and_Controllers/Keyboard/Common/KeyNormalizer';

// Scientific on-demand code-splitting: keep heavy non-active screens, modals, portrait touch UI,
// and the 44+ Manor canvas renderer pipeline out of iPadOS WebKit RAM until actually mounted.
const MobilePortraitPlayArea = lazy(() =>
  import('@/src/System/UI/Play_Area/Mobile_Portrait/MobilePortraitPlayArea').then((m) => ({
    default: m.MobilePortraitPlayArea,
  }))
);
const TouchCommandsModal = lazy(() =>
  import('@/src/System/Modal/Touch_Commands').then((m) => ({
    default: m.TouchCommandsModal,
  }))
);
const InterstitialAd = lazy(() =>
  import('@/src/System/AI/In-Game/Category/UI/Ads/Interstitial').then((m) => ({
    default: m.InterstitialAd,
  }))
);
const PoodleSelectionMenu = lazy(() =>
  import('@/src/System/UI/Animal_Selection').then((m) => ({
    default: m.PoodleSelectionMenu,
  }))
);
const KeyboardCommandsModal = lazy(() =>
  import('@/src/System/Modal/Keyboard_Commands').then((m) => ({
    default: m.KeyboardCommandsModal,
  }))
);
const InventoryMenu = lazy(() =>
  import('@/src/System/UI/Inventory/Menu').then((m) => ({
    default: m.InventoryMenu,
  }))
);
const RiderSelectionScreen = lazy(() =>
  import('@/src/System/UI/Rider_Selection_Screen').then((m) => ({
    default: m.RiderSelectionScreen,
  }))
);
const InitialMountSelectionScreen = lazy(() =>
  import('@/src/System/UI/Initial_Mount_Selection_Screen').then((m) => ({
    default: m.InitialMountSelectionScreen,
  }))
);
const FinalScore = lazy(() =>
  import('@/src/System/UI/Play_Area/Final_Score').then((m) => ({
    default: m.FinalScore,
  }))
);

type CanvasRendererFn = typeof import('@/src/System/AI/In-Game/Category/Visuals/Canvas').renderCanvasFrame;
let cachedRenderCanvasFrame: CanvasRendererFn | null = null;
let pendingCanvasRendererLoad: Promise<CanvasRendererFn> | null = null;

function loadCanvasRenderer(): Promise<CanvasRendererFn> {
  if (cachedRenderCanvasFrame) {
    return Promise.resolve(cachedRenderCanvasFrame);
  }
  if (!pendingCanvasRendererLoad) {
    pendingCanvasRendererLoad = import('@/src/System/AI/In-Game/Category/Visuals/Canvas').then((m) => {
      cachedRenderCanvasFrame = m.renderCanvasFrame;
      return m.renderCanvasFrame;
    });
  }
  return pendingCanvasRendererLoad;
}

const audio = new SoundManager();

export default function PoodleRideAdventure({ isEmbedded = false, onBack, onOpenDownloads }: PoodleRideProps) {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const gameStateRef = useRef<GameState>(gameState);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const offlineDistro = isOfflineDistroMode();
  const interstitialAdExempt = isInterstitialAdExemptDistro();
  const [srAnnouncement, setSrAnnouncement] = useState<{ message: string; priority: 'polite' | 'assertive' }>({
    message: '',
    priority: 'polite',
  });
  const lastSrAnnouncementRef = useRef<{ message: string; at: number }>({ message: '', at: 0 });

  const emitSrAnnouncement = useCallback((text: string, priority: 'polite' | 'assertive' = 'polite') => {
    const trimmed = (text || '').trim();
    if (!trimmed) {
      lastSrAnnouncementRef.current = { message: '', at: 0 };
      setSrAnnouncement((prev) => (prev.message ? { message: '', priority: 'polite' } : prev));
      return;
    }
    const now = Date.now();
    if (
      trimmed === lastSrAnnouncementRef.current.message &&
      now - lastSrAnnouncementRef.current.at < 300
    ) {
      return;
    }
    lastSrAnnouncementRef.current = { message: trimmed, at: now };
    setSrAnnouncement({ message: trimmed, priority });
  }, []);

  useEffect(() => {
    if (gameState.ttsLanguage) {
      CentralizedTTS.setLanguage(gameState.ttsLanguage);
    }
  }, [gameState.ttsLanguage]);

  useEffect(() => {
    return CentralizedTTS.subscribeScreenReader((message, priority) => {
      emitSrAnnouncement(message, priority);
    });
  }, [emitSrAnnouncement]);

  const announceToScreenReader = useCallback((text: string, force: boolean = false) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const state = gameStateRef.current;
    // Deliver to local onboard screen reader (e.g. Orca on Linux Mint MATE/LMDE or ChromeVox)
    // ONLY when local TTS mode is active, built-in TTS is OFF, or explicitly forced after stopping Web Speech.
    if (force || !state.isTTSEnabled || state.isLocalTTSEnabled) {
      if (force) {
        CentralizedTTS.stop();
      }
      emitSrAnnouncement(trimmed, 'polite');
    }
  }, [emitSrAnnouncement]);

  const speak = useCallback((text: string, lang?: any, force: boolean = false) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const state = gameStateRef.current;
    if (state.isLocalTTSEnabled && !force) {
      CentralizedTTS.stop();
      emitSrAnnouncement(trimmed, 'polite');
      return;
    }
    if (state.isTTSEnabled || force) {
      // Strictly single-channel: clear onboard SR live region whenever built-in Web Speech speaks
      emitSrAnnouncement('', 'polite');
      const targetLang = lang && lang !== 'EN_US' ? lang : (state.ttsLanguage || CentralizedTTS.getLanguage());
      audio.speak(trimmed, targetLang);
    } else {
      CentralizedTTS.stop();
      emitSrAnnouncement(trimmed, 'polite');
    }
  }, [emitSrAnnouncement]);

  const m = useCallback((value: number, type: 'distance' | 'longDistance' | 'smallDistance' | 'height') => {
    return getMeasurementDescription(value, gameStateRef.current.measurementSystem, type);
  }, []);

  const mt = useCallback((text: string) => {
    return convertText(text, gameStateRef.current.measurementSystem);
  }, []);

  const readHUD = useCallback(() => {
    const state = gameStateRef.current;
    const speedInfo = getSpeedDescription(state.speed, state.measurementSystem);
    const posOrDist = CourseGraphEngine.hasDistanceSpine(state.area)
      ? `Track Distance: ${m(Math.round(state.pathDistanceFeet ?? 0), 'distance')} of ${m(CourseGraphEngine.getTrackLengthFeet(state.area) ?? formulateArenaMetrics(state.area).height, 'distance')}`
      : `Position: ${m(Math.round(state.gridX), 'distance')} X, ${m(Math.round(state.gridY), 'distance')} Y`;
    const msg = `HUD Status: Current Location: ${state.area}. ${posOrDist}. Heading: ${DIRECTIONS[Math.round(state.rotation / 45) % 8]}. Movement Mode: ${state.movementMode}. Current Speed: ${speedInfo}.`;
    speak(mt(msg));
  }, [m, mt, speak]);

  const [navigationScreen, setNavigationScreen] = useState<'landing' | 'rider_selection' | 'mount_selection' | 'playing'>('landing');
  const showLanding = navigationScreen !== 'playing';
  const setShowLanding = useCallback((value: React.SetStateAction<boolean>) => {
    setNavigationScreen(prev => {
      const nextBool = typeof value === 'function' ? value(prev !== 'playing') : value;
      return nextBool ? 'landing' : 'playing';
    });
  }, []);
  const [pendingViewMode, setPendingViewMode] = useState<'Rider' | 'POV'>('Rider');
  const [selectedRiderName, setSelectedRiderName] = useState<string>('Fairy-Rider');
  const [selectedMountName, setSelectedMountName] = useState<string>('Abigay Rose Kone');
  const [selectedMountCategory, setSelectedMountCategory] = useState<'Crafted' | 'Classic' | 'Uncategorized' | 'Custom'>('Crafted');
  const [showGrid, setShowGrid] = useState(false);
  const [selectedBitMode] = useState<BitMode>('64-bit');
  const [isKeyboardModalOpen, setIsKeyboardModalOpen] = useState(false);
  const [isTouchModalOpen, setIsTouchModalOpen] = useState(false);
  const [canvasMountEpoch, setCanvasMountEpoch] = useState(0);
  const handlePortraitCanvasMounted = useCallback(() => {
    setCanvasMountEpoch((prev) => prev + 1);
  }, []);

  const portraitLayout = useMobilePortraitLayout();
  const inputModality = useInputModalityController(portraitLayout.isPhoneOrTablet);
  const isMobilePortraitActive =
    !isEmbedded && (portraitLayout.isPhonePortrait || portraitLayout.isTabletPortrait);

  const gameContainerRef = useRef<HTMLElement>(null);
  const [showAd, setShowAd] = useState(false);
  const [selectedSynth, setSelectedSynth] = useState<SynthMode>('Classic');
  const [pendingState, setPendingState] = useState<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const playAreaState = evaluatePlayAreaActivity({
      showLanding,
      isGameOver: gameState.isGameOver,
      isLevelComplete: gameState.isLevelComplete,
      showAd,
      isInventoryOpen: gameState.isInventoryOpen,
      isPoodleSelectionOpen: gameState.isPoodleSelectionOpen,
      isPaused: gameState.isPaused,
      isKeyboardModalOpen,
      isStorybookOpen: gameState.isStorybookOpen
    });
    const isGameplayActive = !playAreaState.suppressWorldMovement && playAreaState.canRenderWorld;

    if (isGameplayActive) {
      const focus = () => {
        GeneralDOM.triggerFocusMode('game-canvas');
      };

      const timer1 = setTimeout(focus, 150);
      const timer2 = setTimeout(focus, 600);
      const timer3 = setTimeout(focus, 1000);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [
    showLanding,
    gameState.isGameOver,
    gameState.isLevelComplete,
    showAd,
    gameState.isInventoryOpen,
    gameState.isPoodleSelectionOpen,
    gameState.isPaused,
    isKeyboardModalOpen,
    gameState.isStorybookOpen
  ]);

  const isMuted = gameState.isMuted;
  const setIsMuted = (muted: boolean) => {
    setGameState(prev => ({ ...prev, isMuted: muted }));
    audio.setMuted(muted);
  };

  const movementRequestRef = useRef<number>(0);
  const renderRequestRef = useRef<number>(0);
  const ambientIntervalRef = useRef<any>(null);
  const keysPressed = useRef<Set<string>>(new Set());
  const inputArbiter = useRef<DirectionalInputArbiter>(new DirectionalInputArbiter());
  const barkIntervalRef = useRef<any>(null);
  const lastMoveTime = useRef<number>(0);
  const lastRotateTime = useRef<number>(0);
  const lastFrameTime = useRef<number>(0);
  const lastReactUpdateTime = useRef<number>(0);
  const prevAreaRef = useRef<string | null>(null);
  const lastAnnouncedJoystickAngle = useRef<number | null>(null);
  const lastJoystickRotationTime = useRef<number>(0);
  const lastRenderTime = useRef<number>(0);
  const hardwareProfile = useRef(detectHardwareProfile());
  const lastKeyTime = useRef<{ [key: string]: number }>({});
  const aTapCount = useRef<number>(0);
  const aTapTimeout = useRef<any>(null);
  const aShiftTapCount = useRef<number>(0);
  const aShiftTapTimeout = useRef<any>(null);

  const { isNearToy, isNearBook } = evaluateStoryBookProximity(gameState);

  useEffect(() => {
    syncToyAndBookAnnouncements(
      { isNearToy, isNearBook },
      gameState,
      setGameState,
      { speak, announceToScreenReader, mt }
    );
  }, [
    isNearToy,
    isNearBook,
    gameState.isRidingToy,
    gameState.isToyReady,
    gameState.hasAnnouncedToyPedestal,
    speak,
    announceToScreenReader,
    mt
  ]);

  useEffect(() => {
    syncStoryBookPoodleAutoSwitch(gameState, setGameState, {
      speak,
      announceToScreenReader
    });
  }, [
    gameState.area,
    gameState.ridingAnimal,
    gameState.previousRidingAnimal,
    gameState.isPoodleAutoSwitched,
    speak,
    announceToScreenReader
  ]);

  useEffect(() => {
    if (gameState.isPlaying) {
      DOMEngine.ensureCanvasAccessibility('game-canvas', 'Poodle Ride Adventure Play Area');
      GeneralDOM.triggerFocusMode('game-canvas');
    }
  }, [gameState.isPlaying]);

  const handleToggleSurroundSound = () => {
    setGameState(prev => {
      const next = !prev.isSurroundSoundEnabled;
      speak(`Surround sound ${next ? 'enabled' : 'disabled'}.`);
      return { ...prev, isSurroundSoundEnabled: next };
    });
  };

  const handleToyRideChoice = useCallback((ride: boolean) => {
    executeToyRideChoice(ride, gameStateRef.current, setGameState, audio, { speak });
  }, [speak]);

  const handleSetSynth = useCallback((synth: SynthMode) => {
    setSelectedSynth(synth);
    setGameState(prev => ({ ...prev, synthMode: synth }));
    audio.setSynthMode(synth);
    const msg = `Synthesizer set to ${synth}.`;
    speak(msg);
    announceToScreenReader(msg);
  }, [speak, announceToScreenReader]);

  const startGame = (
    isPositioning: boolean = false,
    viewMode: 'Rider' | 'POV' = 'Rider',
    riderName?: string,
    ridingAnimal?: string,
    barkType?: 'Generic' | 'BOW'
  ) => {
    startPlayAreaSession({
      isPositioning,
      viewMode,
      selectedSynth,
      selectedCharacterName: riderName || selectedRiderName,
      selectedRidingAnimal: ridingAnimal || selectedMountName,
      selectedBarkType: barkType,
      currentState: gameStateRef.current,
      gameStateRef,
      setGameState,
      setShowLanding,
      audio,
      speak,
      announceToScreenReader
    });
  };

  // Obstacle proximity beep scheduler
  useEffect(() => {
    if (gameState.isPlaying && !isMuted && !showAd) {
      const interval = setInterval(() => {
        pollObstacleProximityBeep(gameStateRef.current, audio);
      }, 500);
      return () => clearInterval(interval);
    }
  }, [gameState.isPlaying, isMuted, showAd]);

  // Ambient sound mixing
  useEffect(() => {
    if (gameState.isPlaying && !isMuted && !showAd) {
      ambientIntervalRef.current = setInterval(() => {
        triggerAmbientSounds(gameStateRef.current, audio);
      }, 3000);
    } else if (ambientIntervalRef.current) {
      clearInterval(ambientIntervalRef.current);
    }
    return () => {
      if (ambientIntervalRef.current) clearInterval(ambientIntervalRef.current);
    };
  }, [gameState.isPlaying, isMuted, showAd]);

  // Music management
  useEffect(() => {
    if (gameState.isPlaying && !isMuted && !showAd) {
      if (gameState.area === 'Soca_Path') {
        audio.startSocaMusic();
      } else {
        audio.stopSocaMusic();
      }
    } else {
      audio.stopSocaMusic();
    }
    return () => audio.stopSocaMusic();
  }, [gameState.isPlaying, gameState.area, isMuted, showAd]);

  // Proximity-based Door Management
  useEffect(() => {
    if (!gameState.isPlaying || showAd) return;

    const interval = setInterval(() => {
      const updates = manageDoorProximity(gameStateRef.current, audio);
      if (Object.keys(updates).length > 0) {
        setGameState(prev => ({ ...prev, ...updates }));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState.isPlaying, gameState.area, showAd]);

  // Core Poodle Actions (Modular)
  const bark = useCallback((msg?: string, isCore?: boolean, count?: number, area?: string) => {
    return poodleBark(gameStateRef, audio, speak, announceToScreenReader, msg, isCore, count, area);
  }, [speak, announceToScreenReader]);

  const pet = useCallback(() => {
    return poodlePet(gameStateRef, setGameState, audio, speak);
  }, [speak]);

  const lean = useCallback(() => {
    return poodleLean(gameStateRef, setGameState, audio, speak);
  }, [speak]);

  const collar = useCallback(() => {
    return poodleCollar(gameStateRef, setGameState, audio, speak);
  }, [speak]);

  const movementCtx: MovementContext = useMemo(() => ({
    gameStateRef,
    audio,
    speak,
    announceToScreenReader,
    setGameState,
    keysPressed,
    lastMoveTime,
    bark,
    checkCollision,
    checkCourseTransition,
    generateObstacles,
    generateCoins,
    checkObstacleCollision,
    checkCoinCollection,
    checkAnnouncementFlags,
    getWallDescription,
    mt,
    setPendingState,
    setShowAd
  }), [speak, announceToScreenReader, bark, mt]);

  // Ensure held movement keys are never left stuck across ads, pause, or modal overlays
  useEffect(() => {
    if (
      showAd ||
      gameState.isPaused ||
      gameState.isInventoryOpen ||
      gameState.isPoodleSelectionOpen ||
      gameState.isStorybookOpen ||
      isKeyboardModalOpen ||
      isTouchModalOpen ||
      !gameState.isPlaying
    ) {
      inputArbiter.current.clearAll(keysPressed.current);
      if (gameStateRef.current.speed !== 0 && !gameStateRef.current.targetSpeed) {
        gameStateRef.current = { ...gameStateRef.current, speed: 0 };
        setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
      }
    }
  }, [
    showAd,
    gameState.isPaused,
    gameState.isInventoryOpen,
    gameState.isPoodleSelectionOpen,
    gameState.isStorybookOpen,
    isKeyboardModalOpen,
    isTouchModalOpen,
    gameState.isPlaying,
  ]);

  const moveForward = useCallback((isTappedOverride?: boolean, strafeDir?: 'Left' | 'Right', moveAngleOverride?: number, isReverseMode?: boolean) => {
    return handleMoveForward(movementCtx, isTappedOverride, strafeDir, moveAngleOverride, isReverseMode);
  }, [movementCtx]);

  const moveReverse = useCallback(() => {
    return handleMoveReverse(movementCtx);
  }, [movementCtx]);

  const rotate = useCallback((delta: number) => {
    executePoodleRotate(delta, {
      gameStateRef,
      lastRotateTime,
      setGameState,
      speak,
      announceToScreenReader,
      moveForward
    });
  }, [speak, announceToScreenReader, moveForward]);

  const jump = useCallback(() => {
    executePoodleJump({
      gameStateRef,
      keysPressed,
      setGameState,
      audio,
      speak,
      announceToScreenReader,
      checkCollision,
      bark,
      mt
    });
  }, [speak, announceToScreenReader, bark, mt]);

  // Modular Keyboard Listener
  useEffect(() => {
    return attachGameKeyboardListeners({
      gameStateRef,
      setGameState,
      keysPressed,
      inputArbiter,
      lastKeyTime,
      barkIntervalRef,
      audio,
      speak,
      announceToScreenReader,
      actions: {
        bark,
        pet,
        lean,
        collar,
        jump,
        readHUD,
        setShowGrid,
        handleSetSynth
      },
      aTapCount,
      aTapTimeout,
      aShiftTapCount,
      aShiftTapTimeout
    });
  }, [speak, announceToScreenReader, jump, bark, pet, lean, collar, readHUD, handleSetSynth]);

  // Unified Touchscreen & Game Controller Action Handlers (Zero duplicated physics/gameplay logic)
  const handleHoldDirection = useCallback((dir: TouchDirectionKey, pressed: boolean) => {
    const codeMap: Record<TouchDirectionKey, string> = {
      forward: 'ArrowUp',
      backward: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    };
    const code = codeMap[dir];
    inputArbiter.current.setChannelCode('touch', code, pressed, keysPressed.current);
    if (!pressed && !inputArbiter.current.hasAnyMovementHeld()) {
      const state = gameStateRef.current;
      if (state.speed !== 0 && !state.targetSpeed) {
        gameStateRef.current = { ...state, speed: 0 };
        setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
      }
    }
  }, []);

  const handleReleaseAllDirections = useCallback(() => {
    inputArbiter.current.clearChannel('touch', keysPressed.current);
    if (!inputArbiter.current.hasAnyMovementHeld()) {
      const state = gameStateRef.current;
      if (state.speed !== 0 && !state.targetSpeed) {
        gameStateRef.current = { ...state, speed: 0 };
        setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
      }
    }
  }, []);

  const handleUnifiedInteract = useCallback(() => {
    const state = gameStateRef.current;
    if (state.isToyReady && !state.isRidingToy) {
      handleToyRideChoice(true);
      return;
    }
    // Dispatch synthetic non-trusted KeyE so all arena interactions execute identically
    // without falsely marking a physical keyboard as connected (e.isTrusted === false).
    if (typeof window !== 'undefined') {
      const target = document.getElementById('game-canvas') || window;
      target.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e', bubbles: true }));
    }
  }, [handleToyRideChoice]);

  const handleJumpOrInteract = useCallback(() => {
    const state = gameStateRef.current;
    const { isNearToy: nearToyNow } = evaluateStoryBookProximity(state);
    const role = resolveGamepadAButtonRole(state, nearToyNow);
    if (role === 'INTERACT') {
      handleUnifiedInteract();
    } else {
      jump();
    }
  }, [handleUnifiedInteract, jump]);

  const handleTogglePause = useCallback(() => {
    setGameState(prev => {
      const nextPaused = !prev.isPaused;
      speak(nextPaused ? 'Game Paused.' : 'Game Resumed.');
      return { ...prev, isPaused: nextPaused };
    });
  }, [speak]);

  const handleToggleViewMode = useCallback(() => {
    setGameState(prev => {
      const nextMode = prev.viewMode === 'Rider' ? 'POV' : 'Rider';
      speak(`View mode switched to ${nextMode}.`);
      return { ...prev, viewMode: nextMode };
    });
  }, [speak]);

  const handleToggleInventory = useCallback(() => {
    setGameState(prev => {
      const nextOpen = !prev.isInventoryOpen;
      speak(nextOpen ? 'Inventory opened.' : 'Inventory closed.');
      return { ...prev, isInventoryOpen: nextOpen };
    });
  }, [speak]);

  const handleCycleGait = useCallback(() => {
    const state = gameStateRef.current;
    if (state.isInventoryOpen || state.isPoodleSelectionOpen) return;
    const decision = cycleCedellaAdjustableGait(state.movementMode, state.ridingAnimal);
    if (!decision.allowed) {
      speak(`Movement mode remains ${state.movementMode}.`);
      return;
    }
    setGameState(prev => ({
      ...prev,
      movementMode: decision.nextMode,
      ...(decision.resetGallopRunUp ? resetGallopRunUpState() : {}),
    }));
    const msg = decision.announcement ?? `Movement mode toggled to ${decision.nextMode}.`;
    speak(msg);
    announceToScreenReader(msg);
  }, [speak, announceToScreenReader]);

  const handleInspectArea = useCallback(() => {
    if (typeof window !== 'undefined') {
      const target = document.getElementById('game-canvas') || window;
      target.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v', bubbles: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyV', key: 'v', bubbles: true }));
    }
  }, []);

  const handleOpenPoodleSelection = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      isPoodleSelectionOpen: !prev.isPoodleSelectionOpen,
    }));
  }, []);

  const handleCancelOrBack = useCallback(() => {
    const state = gameStateRef.current;
    if (state.isToyReady && !state.isRidingToy) {
      handleToyRideChoice(false);
    } else if (state.isInventoryOpen) {
      setGameState(prev => ({ ...prev, isInventoryOpen: false }));
    } else if (state.isPoodleSelectionOpen) {
      setGameState(prev => ({ ...prev, isPoodleSelectionOpen: false }));
    }
  }, [handleToyRideChoice]);

  // Scientific Web Gamepad Manager (Xbox, Nintendo, PlayStation, HID — dual Jump+Interact "A" button)
  useEffect(() => {
    if (showLanding || showAd || gameState.isGameOver || gameState.isLevelComplete) return;

    const gamepadManager = new GameControllerManager({
      getGameState: () => gameStateRef.current,
      isNearToy: () => evaluateStoryBookProximity(gameStateRef.current).isNearToy,
      onJump: jump,
      onInteract: handleUnifiedInteract,
      onBark: () => bark('The poodle barks elegantly.', true),
      onPet: pet,
      onLean: lean,
      onCollar: collar,
      onToggleViewMode: handleToggleViewMode,
      onTogglePause: handleTogglePause,
      onToggleInventory: handleToggleInventory,
      onReadHUD: readHUD,
      onCycleGait: handleCycleGait,
      onCancelOrBack: handleCancelOrBack,
      onMovementAxesChange: (axes) => {
        inputArbiter.current.setChannelCardinals('gamepad', axes, keysPressed.current);
        if (!inputArbiter.current.hasAnyMovementHeld()) {
          const state = gameStateRef.current;
          if (state.speed !== 0 && !state.targetSpeed) {
            gameStateRef.current = { ...state, speed: 0 };
            setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
          }
        }
      },
    });

    gamepadManager.start();
    return () => gamepadManager.stop();
  }, [
    showLanding,
    showAd,
    gameState.isGameOver,
    gameState.isLevelComplete,
    jump,
    handleUnifiedInteract,
    bark,
    pet,
    lean,
    collar,
    handleToggleViewMode,
    handleTogglePause,
    handleToggleInventory,
    readHUD,
    handleCycleGait,
    handleCancelOrBack,
  ]);

  // Area Coin Population
  useEffect(() => {
    syncCoinsForArea(gameState.area, gameState.coins, setGameState);
  }, [gameState.area]);

  // Scientific Environmental Reverb Synchronization on Area Entry/Transition
  useEffect(() => {
    if (!gameState.isPlaying) return;
    audio.syncAreaReverb?.(gameState.area, gameStateRef.current.gridX, gameStateRef.current.gridY);
  }, [gameState.isPlaying, gameState.area]);

  // Unified Graph-Based Automated Compass Steering & 3-Lane Orientation Predictor
  useEffect(() => {
    evaluateOrientationAndStrafing({
      gameState,
      prevAreaRef,
      setGameState,
      speak,
      announceToScreenReader
    });
  }, [gameState.area, gameState.isPlaying, speak, announceToScreenReader]);

  // Time tracking for Active Course Tracks
  useEffect(() => {
    let interval: any;
    if (gameState.isPlaying && !showAd) {
      interval = setInterval(() => {
        const state = gameStateRef.current;
        if (CourseGraphEngine.isTrackSegment(state.area)) {
          setGameState(prev => ({ ...prev, timeElapsed: prev.timeElapsed + 1 }));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isPlaying, showAd]);

  // Goat sound interval logic
  useEffect(() => {
    if (!gameState.isPlaying || showAd) return;

    DiagnosticManager.log('Game started. Diagnostic system active.', 'info');

    const interval = setInterval(() => {
      handleGoatSchedule(gameStateRef.current.area, audio, announceToScreenReader);
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState.isPlaying, showAd, announceToScreenReader]);

  // Modular Movement Loop
  useEffect(() => {
    if (!gameState.isPlaying || showAd) return;

    const movementLoopCtx = {
      gameStateRef,
      setGameState,
      keysPressed,
      lastFrameTime,
      lastMoveTime,
      lastRotateTime,
      lastJoystickRotationTime,
      lastAnnouncedJoystickAngle,
      lastReactUpdateTime,
      audio,
      speak,
      announceToScreenReader,
      mt,
      moveForward,
      moveReverse,
      rotate,
      bark
    };

    const loop = (time: number) => {
      runPlayAreaMovementTick(time, movementLoopCtx);
      movementRequestRef.current = requestAnimationFrame(loop);
    };

    movementRequestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(movementRequestRef.current);
  }, [gameState.isPlaying, gameState.isPositioningEnabled, showAd, moveForward, moveReverse, rotate, bark, speak, announceToScreenReader, mt]);

  // Automation Sequence Handler
  useEffect(() => {
    return scheduleAutomationSequenceStep(
      gameState.area,
      gameState.automationStep,
      setGameState,
      keysPressed,
      speak
    );
  }, [gameState.automationStep, gameState.area, jump, speak]);

  // Modular Canvas Render Loop (loads the 44+ Manor visual renderer chunk on-demand only when gameplay canvas mounts)
  useEffect(() => {
    if (showLanding || showAd || gameState.isGameOver || gameState.isLevelComplete) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx =
      canvas.getContext('2d', { alpha: false, desynchronized: true }) ||
      canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;

    const startLoop = (renderFn: CanvasRendererFn) => {
      if (cancelled) return;
      const renderTick = (time: number) => {
        if (cancelled) return;
        renderFn(
          {
            canvas,
            ctx,
            time,
            hardwareProfile,
            gameStateRef,
            lastRenderTime,
            renderRequestRef
          },
          () => {
            if (!cancelled) {
              renderRequestRef.current = requestAnimationFrame(renderTick);
            }
          }
        );
      };
      renderRequestRef.current = requestAnimationFrame(renderTick);
    };

    if (cachedRenderCanvasFrame) {
      startLoop(cachedRenderCanvasFrame);
    } else {
      loadCanvasRenderer()
        .then((renderFn) => startLoop(renderFn))
        .catch((err) => console.error('Failed to load canvas renderer chunk:', err));
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(renderRequestRef.current);
    };
  }, [
    gameState.isStarted,
    showLanding,
    showAd,
    gameState.isGameOver,
    gameState.isLevelComplete,
    portraitLayout.layoutMode,
    canvasMountEpoch,
  ]);

  const handleUpdateNotifications = (notifs: GameState['notifications']) => {
    setGameState(prev => ({
      ...prev,
      notifications: notifs,
      isVisualDescriptionEnabled: !!(notifs as any).visualDescription
    }));
  };

  const handleUpdateVisualPrefs = (pref: GameState['visualPrefs']) => {
    setGameState(prev => ({ ...prev, visualPrefs: pref }));
    speak(`Visual preference set to ${pref}`);
  };

  const handleUpdateResolutionPref = (res: GameState['resolutionPref']) => {
    setGameState(prev => ({ ...prev, resolutionPref: res }));
    const label = res === 'SD' ? 'Standard Definition' : res === 'UHD' ? 'Ultra High Definition' : 'High Definition';
    speak(`Resolution preference set to ${label}`);
  };

  const handleUpdateKeyboardLayout = (layout: GameState['keyboardLayout']) => {
    setGameState(prev => ({ ...prev, keyboardLayout: layout }));
    speak(`Keyboard layout set to ${layout}`);
  };

  if (showAd && !interstitialAdExempt) {
    const targetArea = pendingState?.nextArea || pendingState?.area;
    const adLevel =
      pendingState?.adLevelTheme ||
      InterstitialAdPolicyEngine.resolveThemeForArea(targetArea, pendingState?.type);
    return (
      <Suspense fallback={<div className="fixed inset-0 z-[10000] bg-black" />}>
        <InterstitialAd
          levelTheme={adLevel}
          dynamicArenaTheme={pendingState?.dynamicArenaTheme}
          isTTSEnabled={gameState.isTTSEnabled && !gameState.isLocalTTSEnabled && !isMuted}
          onClose={() => {
            audio.unlock?.();
            if (pendingState) {
              if (pendingState.type === 'START_GAME') {
                startGame(
                  pendingState.isBeta,
                  pendingState.viewMode,
                  pendingState.characterName,
                  pendingState.ridingAnimal,
                  pendingState.poodleBarkType
                );
              } else {
                const {
                  adLevelTheme: _ignoredTheme,
                  dynamicArenaTheme: _ignoredDynamicTheme,
                  type: _ignoredType,
                  ...nextStatePatch
                } = pendingState;
                setGameState(prev => {
                  const merged: GameState = {
                    ...prev,
                    ...nextStatePatch,
                    showInterstitialAd: false,
                    currentAdLevel: nextStatePatch.currentAdLevel ?? prev.currentAdLevel ?? 0
                  };
                  gameStateRef.current = merged;
                  return merged;
                });
              }
              setPendingState(null);
            }
            setShowAd(false);
            setTimeout(() => GeneralDOM.triggerFocusMode('game-canvas'), 100);
          }}
        />
      </Suspense>
    );
  }

  if (gameState.isGameOver) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <FinalScore
          score={gameState.score}
          onRestart={() => {
            audio.unlock?.();
            const isClassicMount =
              selectedMountCategory === 'Classic' ||
              selectedMountName === 'Classic White Poodle' ||
              selectedMountName === 'White Poodle';
            const initialBarkType: 'Generic' | 'BOW' = isClassicMount ? 'Generic' : 'BOW';
            const adDecision = InterstitialAdPolicyEngine.evaluatePreGameplay('RESTART');
            if (adDecision.shouldShowAd) {
              setPendingState({
                type: 'START_GAME',
                isBeta: false,
                viewMode: pendingViewMode,
                characterName: selectedRiderName,
                ridingAnimal: selectedMountName,
                poodleBarkType: initialBarkType,
                adLevelTheme: adDecision.levelTheme,
                currentAdLevel: adDecision.targetAdLevel
              });
              setShowAd(true);
            } else {
              startGame(false, pendingViewMode, selectedRiderName, selectedMountName, initialBarkType);
            }
          }}
          onHome={() => {
            setNavigationScreen('landing');
            setGameState(INITIAL_STATE);
          }}
        />
      </Suspense>
    );
  }

  if (navigationScreen === 'landing' && !isEmbedded) {
    return (
      <>
        <PoodleLandingPage
          onStart={(selectedViewMode: 'Rider' | 'POV') => {
            audio.unlock?.();
            setPendingViewMode(selectedViewMode);
            setNavigationScreen('rider_selection');
          }}
          onBack={onBack}
          onOpenKeyboardModal={() => setIsKeyboardModalOpen(true)}
          onOpenTouchModal={() => setIsTouchModalOpen(true)}
          isPhoneOrTablet={portraitLayout.isPhoneOrTablet}
          onOpenDownloads={onOpenDownloads}
          isExternalModalOpen={isKeyboardModalOpen || isTouchModalOpen}
        />
        {isKeyboardModalOpen && (
          <Suspense fallback={null}>
            <KeyboardCommandsModal
              isOpen={isKeyboardModalOpen}
              onClose={() => setIsKeyboardModalOpen(false)}
              activeLayout={gameState.keyboardLayout}
            />
          </Suspense>
        )}
        {isTouchModalOpen && (
          <Suspense fallback={null}>
            <TouchCommandsModal
              isOpen={isTouchModalOpen}
              onClose={() => setIsTouchModalOpen(false)}
            />
          </Suspense>
        )}
      </>
    );
  }

  if (navigationScreen === 'rider_selection' && !isEmbedded) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <RiderSelectionScreen
          selectedRiderNameOrId={selectedRiderName}
          onSelectRider={(rider) => setSelectedRiderName(rider.name)}
          onNext={() => {
            audio.unlock?.();
            setNavigationScreen('mount_selection');
          }}
          onBackToLanding={() => setNavigationScreen('landing')}
        />
      </Suspense>
    );
  }

  if (navigationScreen === 'mount_selection' && !isEmbedded) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <InitialMountSelectionScreen
          selectedMountNameOrId={selectedMountName}
          selectedRiderName={selectedRiderName}
          audio={audio}
          onSelectMount={(mount) => {
            setSelectedMountName(mount.name);
            setSelectedMountCategory(mount.category);
          }}
          onGoBack={() => setNavigationScreen('rider_selection')}
          onBackToLanding={() => setNavigationScreen('landing')}
          onRideNow={() => {
            audio.unlock?.();
            const isClassicMount =
              selectedMountCategory === 'Classic' ||
              selectedMountName === 'Classic White Poodle' ||
              selectedMountName === 'White Poodle';
            const chosenBarkType: 'Generic' | 'BOW' = isClassicMount ? 'Generic' : 'BOW';
            setNavigationScreen('playing');
            const adDecision = InterstitialAdPolicyEngine.evaluatePreGameplay('RIDE_NOW');
            if (adDecision.shouldShowAd) {
              setPendingState({
                type: 'START_GAME',
                isBeta: false,
                viewMode: pendingViewMode,
                characterName: selectedRiderName,
                ridingAnimal: selectedMountName,
                poodleBarkType: chosenBarkType,
                adLevelTheme: adDecision.levelTheme,
                currentAdLevel: adDecision.targetAdLevel
              });
              setShowAd(true);
            } else {
              startGame(false, pendingViewMode, selectedRiderName, selectedMountName, chosenBarkType);
            }
          }}
        />
      </Suspense>
    );
  }

  if (gameState.isLevelComplete) {
    if (gameState.hasNextLevel) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-sans text-center">
          <div style={{ textAlign: 'center', verticalAlign: 'top', display: 'block', color: 'orange', backgroundColor: '#000000', borderWidth: '0px', padding: '3px', width: '99%', maxWidth: '99%' }}>
            <h1 className="text-5xl font-black uppercase italic mb-6">Great Work!</h1>
            <p className="text-xl mb-4">You passed the staging level, and you are ready to begin your adventure on the next level.</p>
            <p className="text-2xl font-bold mb-4">Score: {gameState.score}</p>
            <p className="text-lg mb-8">This is an example of scoring as you play this game.</p>
            <button
              onClick={() => {
                const nextPatch = {
                  isLevelComplete: false,
                  area: 'Soca_Path' as const,
                  level: 'Floor' as const,
                  gridX: Math.floor(formulateArenaMetrics('Soca_Path').width / 2),
                  gridY: 1,
                  direction: 'North' as const,
                  score: gameState.score + 1000
                };
                const adDecision = InterstitialAdPolicyEngine.evaluateAreaTransition({
                  fromArea: gameState.area,
                  toArea: 'Soca_Path',
                  gameMode: 'main-game',
                  isLevelComplete: true
                });
                if (adDecision.shouldShowAd) {
                  setPendingState({
                    ...nextPatch,
                    adLevelTheme: adDecision.levelTheme,
                    currentAdLevel: adDecision.targetAdLevel
                  });
                  setShowAd(true);
                } else {
                  setGameState(prev => ({
                    ...prev,
                    ...nextPatch,
                    score: prev.score + 1000
                  }));
                }
                speak('Starting next level. You are now on the Soca Path.');
              }}
              className="px-8 py-3 bg-emerald-600 text-white rounded-full font-bold text-lg hover:bg-emerald-500 transition-all active:scale-95"
            >
              Next Level
            </button>
          </div>
        </div>
      );
    } else {
      return (
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          <FinalScore
            score={gameState.score}
            onRestart={() => {
              audio.unlock?.();
              setGameState(INITIAL_STATE);
              const adDecision = InterstitialAdPolicyEngine.evaluatePreGameplay('RESTART');
              if (adDecision.shouldShowAd) {
                setPendingState({
                  type: 'START_GAME',
                  isBeta: false,
                  viewMode: pendingViewMode,
                  characterName: selectedRiderName,
                  ridingAnimal: selectedMountName,
                  adLevelTheme: adDecision.levelTheme,
                  currentAdLevel: adDecision.targetAdLevel
                });
                setShowAd(true);
              } else {
                startGame(false, pendingViewMode, selectedRiderName, selectedMountName);
              }
            }}
            onHome={() => {
              setShowLanding(true);
              setGameState(INITIAL_STATE);
            }}
          />
        </Suspense>
      );
    }
  }

  if (isMobilePortraitActive) {
    return (
      <>
        <Suspense fallback={<div className="h-[100dvh] w-full bg-black" />}>
          <MobilePortraitPlayArea
            variant={portraitLayout.isTabletPortrait ? 'tablet' : 'phone'}
            canvasRef={canvasRef}
            gameState={gameState}
            setGameState={setGameState}
            gameWidth={GAME_WIDTH}
            gameHeight={GAME_HEIGHT}
            showGrid={showGrid}
            setShowGrid={setShowGrid}
            isNearToy={isNearToy}
            selectedSynth={selectedSynth}
            onUpdateSynth={handleSetSynth}
            onToggleMute={() => setIsMuted(!isMuted)}
            onToggleSurroundSound={handleToggleSurroundSound}
            onUpdateNotifications={handleUpdateNotifications}
            onUpdateVisualPrefs={handleUpdateVisualPrefs}
            onUpdateResolutionPref={handleUpdateResolutionPref}
            onUpdateKeyboardLayout={handleUpdateKeyboardLayout}
            onToggleCoordinates={() =>
              setGameState(prev => ({ ...prev, useCoordinates: !prev.useCoordinates }))
            }
            onToggleDiagnostics={() =>
              setGameState(prev => ({ ...prev, showDiagnostics: !prev.showDiagnostics }))
            }
            onToggleGrid={() => setShowGrid(!showGrid)}
            onOpenKeyboardModal={() => setIsKeyboardModalOpen(true)}
            onOpenTouchModal={() => setIsTouchModalOpen(true)}
            onGoToLanding={() => {
              handleReleaseAllDirections();
              setShowLanding(true);
              setGameState(INITIAL_STATE);
            }}
            onTogglePause={handleTogglePause}
            onToyRideChoice={handleToyRideChoice}
            onCanvasMounted={handlePortraitCanvasMounted}
            activeModality={inputModality.activeModality}
            shouldShowTouchControls={inputModality.shouldShowTouchControls}
            isGamepadConnected={inputModality.isGamepadConnected}
            gamepadBrand={inputModality.gamepadBrand}
            onRestoreTouchControls={inputModality.restoreTouchControls}
            onUnlockAudio={() => audio.unlock?.()}
            onHoldDirection={handleHoldDirection}
            onReleaseAllDirections={handleReleaseAllDirections}
            onJumpOrInteract={handleJumpOrInteract}
            onJumpOnly={jump}
            onInteract={handleUnifiedInteract}
            onBark={() => bark('The poodle barks elegantly.', true)}
            onPet={pet}
            onLean={lean}
            onCollar={collar}
            onToggleViewMode={handleToggleViewMode}
            onToggleInventory={handleToggleInventory}
            onReadHUD={readHUD}
            onCycleGait={handleCycleGait}
            onInspectArea={handleInspectArea}
            onOpenPoodleSelection={handleOpenPoodleSelection}
          />
        </Suspense>

        <MultipleChoiceOverlay
          choices={gameState.choices}
          onSelect={(choice, index) => {
            speak(`Choice ${index + 1}: ${choice} selected.`);
          }}
        />

        {isKeyboardModalOpen && (
          <Suspense fallback={null}>
            <KeyboardCommandsModal
              isOpen={isKeyboardModalOpen}
              onClose={() => setIsKeyboardModalOpen(false)}
              activeLayout={gameState.keyboardLayout}
            />
          </Suspense>
        )}

        {isTouchModalOpen && (
          <Suspense fallback={null}>
            <TouchCommandsModal
              isOpen={isTouchModalOpen}
              onClose={() => setIsTouchModalOpen(false)}
            />
          </Suspense>
        )}

        {gameState.isInventoryOpen && (
          <Suspense fallback={null}>
            <InventoryMenu state={gameState} />
          </Suspense>
        )}

        <AnimatePresence>
          {gameState.isPoodleSelectionOpen && (
            <Suspense fallback={null}>
              <PoodleSelectionMenu
                state={gameState}
                setGameState={setGameState}
                speak={(m) => speak(m)}
                audio={audio}
              />
            </Suspense>
          )}
        </AnimatePresence>

        <OnboardScreenReader message={srAnnouncement.message} priority={srAnnouncement.priority} />
      </>
    );
  }

  return (
    <ThemeProvider>
      <SystemTheme
        headerComponent={
          !offlineDistro && !isEmbedded && gameState.isHeaderVisible ? (
            <PlayAreaHeader
              setGameState={setGameState}
              onGoToLanding={() => {
                setShowLanding(true);
                setGameState(INITIAL_STATE);
              }}
            />
          ) : null
        }
        menuBarComponent={
          <PlayAreaMenuBar
            onGoToLanding={() => { setShowLanding(true); setGameState(INITIAL_STATE); }}
            isHeaderVisible={offlineDistro ? false : gameState.isHeaderVisible}
            setGameState={setGameState}
            gameState={gameState}
            onToggleMute={() => setIsMuted(!isMuted)}
            selectedSynth={selectedSynth}
            onUpdateSynth={handleSetSynth}
            onUpdateNotifications={handleUpdateNotifications}
            onUpdateVisualPrefs={handleUpdateVisualPrefs}
            onUpdateResolutionPref={handleUpdateResolutionPref}
            onUpdateKeyboardLayout={handleUpdateKeyboardLayout}
            onToggleCoordinates={() => setGameState(prev => ({ ...prev, useCoordinates: !prev.useCoordinates }))}
            onToggleDiagnostics={() => setGameState(prev => ({ ...prev, showDiagnostics: !prev.showDiagnostics }))}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid(!showGrid)}
            onOpenKeyboardModal={() => setIsKeyboardModalOpen(true)}
            onOpenTouchModal={() => setIsTouchModalOpen(true)}
            isPhoneOrTablet={portraitLayout.isPhoneOrTablet}
            onToggleSurroundSound={handleToggleSurroundSound}
          />
        }
        hudComponent={<HUD gameState={gameState} />}
        diagnosticsComponent={<Diagnostics gameState={gameState} />}
        gameViewComponent={
          <div
            ref={gameContainerRef as any}
            className={
              offlineDistro
                ? 'w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center'
                : 'w-full flex flex-col items-center'
            }
          >
            <GameView
              canvasRef={canvasRef}
              gameState={gameState}
              isEmbedded={isEmbedded}
              showGrid={showGrid}
              setShowGrid={setShowGrid}
              onTogglePause={handleTogglePause}
              onToyRideChoice={handleToyRideChoice}
              isNearToy={isNearToy}
              gameWidth={GAME_WIDTH}
              gameHeight={GAME_HEIGHT}
            />
          </div>
        }
        footerComponent={offlineDistro ? null : <PlayAreaFooter />}
      />

      <MultipleChoiceOverlay
        choices={gameState.choices}
        onSelect={(choice, index) => {
          speak(`Choice ${index + 1}: ${choice} selected.`);
        }}
      />

      {isKeyboardModalOpen && (
        <Suspense fallback={null}>
          <KeyboardCommandsModal
            isOpen={isKeyboardModalOpen}
            onClose={() => setIsKeyboardModalOpen(false)}
            activeLayout={gameState.keyboardLayout}
          />
        </Suspense>
      )}

      {isTouchModalOpen && (
        <Suspense fallback={null}>
          <TouchCommandsModal
            isOpen={isTouchModalOpen}
            onClose={() => setIsTouchModalOpen(false)}
          />
        </Suspense>
      )}

      {gameState.isInventoryOpen && (
        <Suspense fallback={null}>
          <InventoryMenu state={gameState} />
        </Suspense>
      )}

      <AnimatePresence>
        {gameState.isPoodleSelectionOpen && (
          <Suspense fallback={null}>
            <PoodleSelectionMenu
              state={gameState}
              setGameState={setGameState}
              speak={(m) => speak(m)}
              audio={audio}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <OnboardScreenReader message={srAnnouncement.message} priority={srAnnouncement.priority} />
    </ThemeProvider>
  );
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { InterstitialAd, InterstitialAdPolicyEngine } from '@/src/System/AI/In-Game/Category/UI/Ads';
import { SoundManager } from '@/src/System/Sound/SoundManager';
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
import { renderCanvasFrame } from '@/src/System/AI/In-Game/Category/Visuals/Canvas';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { formulateAreaMetrics as formulateArenaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { PoodleSelectionMenu } from '@/src/System/UI/Animal_Selection';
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
import { KeyboardCommandsModal } from '@/src/System/Modal';
import { BitMode } from '@/src/types';
import { InventoryMenu } from '@/src/System/Registry/UI/Inventory';
import { generateCoins, checkCoinCollection } from '@/src/System/Items/Coins';
import { getWallDescription } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PoodleLandingPage } from '@/src/System/UI/Landing_Page';
import { RiderSelectionScreen } from '@/src/System/UI/Rider_Selection_Screen';
import { InitialMountSelectionScreen, findInitialMountByName } from '@/src/System/UI/Initial_Mount_Selection_Screen';
import { FinalScore } from '@/src/System/UI/Play_Area/Final_Score';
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

const audio = new SoundManager();

export default function PoodleRideAdventure({ isEmbedded = false, onBack, onOpenDownloads }: PoodleRideProps) {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const gameStateRef = useRef<GameState>(gameState);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const speak = useCallback((text: string, lang: any = 'EN_En-RP', force: boolean = false) => {
    if (gameStateRef.current.isTTSEnabled || force) {
      audio.speak(text, lang || gameStateRef.current.ttsLanguage || 'EN_En-RP');
    }
  }, []);

  const announceToScreenReader = useCallback((_text: string, _force: boolean = false) => {
    // Visual announcement system removed as per requested audit.
    // Audio-based TTS system handles all necessary announcements.
  }, []);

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
    speak(mt(msg), 'EN_US');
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
  const [showGrid, setShowGrid] = useState(false);
  const [selectedBitMode] = useState<BitMode>('64-bit');
  const [isKeyboardModalOpen, setIsKeyboardModalOpen] = useState(false);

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
      speak(`Surround sound ${next ? 'enabled' : 'disabled'}.`, 'EN_US');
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
    speak(msg, 'EN_US');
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
      setGameState,
      setShowLanding,
      audio,
      speak,
      announceToScreenReader
    });
  };

  // Obstacle proximity beep scheduler
  useEffect(() => {
    if (gameState.isPlaying && !isMuted) {
      const interval = setInterval(() => {
        pollObstacleProximityBeep(gameStateRef.current, audio);
      }, 500);
      return () => clearInterval(interval);
    }
  }, [gameState.isPlaying, isMuted]);

  // Ambient sound mixing
  useEffect(() => {
    if (gameState.isPlaying && !isMuted) {
      ambientIntervalRef.current = setInterval(() => {
        triggerAmbientSounds(gameStateRef.current, audio);
      }, 3000);
    } else if (ambientIntervalRef.current) {
      clearInterval(ambientIntervalRef.current);
    }
    return () => {
      if (ambientIntervalRef.current) clearInterval(ambientIntervalRef.current);
    };
  }, [gameState.isPlaying, isMuted]);

  // Music management
  useEffect(() => {
    if (gameState.isPlaying && !isMuted) {
      if (gameState.area === 'Soca_Path') {
        audio.startSocaMusic();
      } else {
        audio.stopSocaMusic();
      }
    } else {
      audio.stopSocaMusic();
    }
    return () => audio.stopSocaMusic();
  }, [gameState.isPlaying, gameState.area, isMuted]);

  // Proximity-based Door Management
  useEffect(() => {
    if (!gameState.isPlaying) return;

    const interval = setInterval(() => {
      const updates = manageDoorProximity(gameStateRef.current, audio);
      if (Object.keys(updates).length > 0) {
        setGameState(prev => ({ ...prev, ...updates }));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState.isPlaying, gameState.area]);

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

  // Ensure held movement keys are never left stuck across ads, pause, or inventory overlays
  useEffect(() => {
    if (showAd || gameState.isPaused || gameState.isInventoryOpen || !gameState.isPlaying) {
      keysPressed.current.clear();
      if (gameStateRef.current.speed !== 0 && !gameStateRef.current.targetSpeed) {
        gameStateRef.current = { ...gameStateRef.current, speed: 0 };
        setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
      }
    }
  }, [showAd, gameState.isPaused, gameState.isInventoryOpen, gameState.isPlaying]);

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

  // Area Coin Population
  useEffect(() => {
    syncCoinsForArea(gameState.area, gameState.coins, setGameState);
  }, [gameState.area]);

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
    if (gameState.isPlaying) {
      interval = setInterval(() => {
        const state = gameStateRef.current;
        if (CourseGraphEngine.isTrackSegment(state.area)) {
          setGameState(prev => ({ ...prev, timeElapsed: prev.timeElapsed + 1 }));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isPlaying]);

  // Goat sound interval logic
  useEffect(() => {
    if (!gameState.isPlaying) return;

    DiagnosticManager.log('Game started. Diagnostic system active.', 'info');

    const interval = setInterval(() => {
      handleGoatSchedule(gameStateRef.current.area, audio, announceToScreenReader);
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState.isPlaying, announceToScreenReader]);

  // Modular Movement Loop
  useEffect(() => {
    if (!gameState.isPlaying) return;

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
  }, [gameState.isPlaying, gameState.isPositioningEnabled, moveForward, moveReverse, rotate, bark, speak, announceToScreenReader, mt]);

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

  // Modular Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderTick = (time: number) => {
      renderCanvasFrame(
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
          renderRequestRef.current = requestAnimationFrame(renderTick);
        }
      );
    };

    renderRequestRef.current = requestAnimationFrame(renderTick);
    return () => cancelAnimationFrame(renderRequestRef.current);
  }, [gameState.isStarted, showLanding]);

  const handleUpdateNotifications = (notifs: GameState['notifications']) => {
    setGameState(prev => ({
      ...prev,
      notifications: notifs,
      isVisualDescriptionEnabled: !!(notifs as any).visualDescription
    }));
  };

  const handleUpdateVisualPrefs = (pref: GameState['visualPrefs']) => {
    setGameState(prev => ({ ...prev, visualPrefs: pref }));
    speak(`Visual preference set to ${pref}`, 'EN_US');
  };

  const handleUpdateKeyboardLayout = (layout: GameState['keyboardLayout']) => {
    setGameState(prev => ({ ...prev, keyboardLayout: layout }));
    speak(`Keyboard layout set to ${layout}`, 'EN_US');
  };

  if (showAd) {
    const targetArea = pendingState?.nextArea || pendingState?.area;
    const adLevel =
      pendingState?.adLevelTheme ||
      InterstitialAdPolicyEngine.resolveThemeForArea(targetArea, pendingState?.type);
    return (
      <InterstitialAd
        levelTheme={adLevel}
        dynamicArenaTheme={pendingState?.dynamicArenaTheme}
        onClose={() => {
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
    );
  }

  if (gameState.isGameOver) {
    return (
      <FinalScore
        score={gameState.score}
        onRestart={() => {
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
          setNavigationScreen('landing');
          setGameState(INITIAL_STATE);
        }}
      />
    );
  }

  if (navigationScreen === 'landing' && !isEmbedded) {
    return (
      <>
        <PoodleLandingPage
          onStart={(selectedViewMode: 'Rider' | 'POV') => {
            setPendingViewMode(selectedViewMode);
            setNavigationScreen('rider_selection');
          }}
          onBack={onBack}
          onOpenKeyboardModal={() => setIsKeyboardModalOpen(true)}
          onOpenDownloads={onOpenDownloads}
          isExternalModalOpen={isKeyboardModalOpen}
        />
        <KeyboardCommandsModal
          isOpen={isKeyboardModalOpen}
          onClose={() => setIsKeyboardModalOpen(false)}
        />
      </>
    );
  }

  if (navigationScreen === 'rider_selection' && !isEmbedded) {
    return (
      <RiderSelectionScreen
        selectedRiderNameOrId={selectedRiderName}
        onSelectRider={(rider) => setSelectedRiderName(rider.name)}
        onNext={() => setNavigationScreen('mount_selection')}
        onBackToLanding={() => setNavigationScreen('landing')}
      />
    );
  }

  if (navigationScreen === 'mount_selection' && !isEmbedded) {
    return (
      <InitialMountSelectionScreen
        selectedMountNameOrId={selectedMountName}
        selectedRiderName={selectedRiderName}
        audio={audio}
        onSelectMount={(mount) => setSelectedMountName(mount.name)}
        onGoBack={() => setNavigationScreen('rider_selection')}
        onBackToLanding={() => setNavigationScreen('landing')}
        onRideNow={() => {
          const chosenMount = findInitialMountByName(selectedMountName);
          const chosenBarkType: 'Generic' | 'BOW' = chosenMount.category === 'Classic' ? 'Generic' : 'BOW';
          setNavigationScreen('playing');
          const adDecision = InterstitialAdPolicyEngine.evaluatePreGameplay('RIDE_NOW');
          if (adDecision.shouldShowAd) {
            setPendingState({
              type: 'START_GAME',
              isBeta: false,
              viewMode: pendingViewMode,
              characterName: selectedRiderName,
              ridingAnimal: chosenMount.name,
              poodleBarkType: chosenBarkType,
              adLevelTheme: adDecision.levelTheme,
              currentAdLevel: adDecision.targetAdLevel
            });
            setShowAd(true);
          } else {
            startGame(false, pendingViewMode, selectedRiderName, chosenMount.name, chosenBarkType);
          }
        }}
      />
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
                speak('Starting next level. You are now on the Soca Path.', 'EN_US');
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
        <FinalScore
          score={gameState.score}
          onRestart={() => {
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
      );
    }
  }

  return (
    <ThemeProvider>
      <SystemTheme
        headerComponent={
          !isEmbedded && gameState.isHeaderVisible ? (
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
            isHeaderVisible={gameState.isHeaderVisible}
            setGameState={setGameState}
            gameState={gameState}
            onToggleMute={() => setIsMuted(!isMuted)}
            selectedSynth={selectedSynth}
            onUpdateSynth={handleSetSynth}
            onUpdateNotifications={handleUpdateNotifications}
            onUpdateVisualPrefs={handleUpdateVisualPrefs}
            onUpdateKeyboardLayout={handleUpdateKeyboardLayout}
            onToggleCoordinates={() => setGameState(prev => ({ ...prev, useCoordinates: !prev.useCoordinates }))}
            onToggleDiagnostics={() => setGameState(prev => ({ ...prev, showDiagnostics: !prev.showDiagnostics }))}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid(!showGrid)}
            onOpenKeyboardModal={() => setIsKeyboardModalOpen(true)}
            onToggleSurroundSound={handleToggleSurroundSound}
          />
        }
        hudComponent={<HUD gameState={gameState} />}
        diagnosticsComponent={<Diagnostics gameState={gameState} />}
        gameViewComponent={
          <div ref={gameContainerRef as any} className="w-full flex flex-col items-center">
            <GameView
              canvasRef={canvasRef}
              gameState={gameState}
              isEmbedded={isEmbedded}
              showGrid={showGrid}
              setShowGrid={setShowGrid}
              onTogglePause={() => {
                setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
                speak(gameState.isPaused ? 'Game Resumed.' : 'Game Paused.', 'EN_US');
              }}
              onToyRideChoice={handleToyRideChoice}
              isNearToy={isNearToy}
              gameWidth={GAME_WIDTH}
              gameHeight={GAME_HEIGHT}
            />
          </div>
        }
        footerComponent={<PlayAreaFooter />}
      />

      <MultipleChoiceOverlay
        choices={gameState.choices}
        onSelect={(choice, index) => {
          speak(`Choice ${index + 1}: ${choice} selected.`, 'EN_US');
        }}
      />

      <KeyboardCommandsModal
        isOpen={isKeyboardModalOpen}
        onClose={() => setIsKeyboardModalOpen(false)}
      />

      <InventoryMenu state={gameState} />

      <AnimatePresence>
        {gameState.isPoodleSelectionOpen && (
          <PoodleSelectionMenu
            state={gameState}
            setGameState={setGameState}
            speak={(m) => audio.speak(m, 'EN_US')}
            audio={audio}
          />
        )}
      </AnimatePresence>
    </ThemeProvider>
  );
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Lifecycle/SessionEffects.ts
 *
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Lifecycle & Session Management Page for Play Area.
 * Handles game initialization, area coin generation, obstacle proximity beeps,
 * and the 4-step Foyer demonstration automation sequence.
 */

import { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  GameState,
  INITIAL_STATE,
  SW_RECT_Y_MAX
} from '@/src/System/AI/In-Game/Logic/GameLogic';
import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { generateObstacles, getObstacleBeepInterval } from '@/src/System/Building_Blocks/Obstacles/ObstacleManager';
import { generateCoins } from '@/src/System/Items/Coins';
import { getDynamicWelcomeMessage } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Welcome_Message';
import { findRiderByNameOrId } from '@/src/Characters/Riders';
import { SynthMode } from '@/src/types';

export interface StartSessionParams {
  isPositioning: boolean;
  viewMode: 'Rider' | 'POV';
  selectedSynth: SynthMode;
  selectedCharacterName?: string;
  selectedRidingAnimal?: string;
  selectedBarkType?: 'Generic' | 'BOW';
  currentState: GameState;
  gameStateRef?: MutableRefObject<GameState>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  setShowLanding: Dispatch<SetStateAction<boolean>>;
  audio: any;
  speak: (text: string, locale?: any) => void;
  announceToScreenReader: (msg: string) => void;
}

export function startPlayAreaSession(params: StartSessionParams): void {
  const {
    isPositioning,
    viewMode,
    selectedSynth,
    selectedCharacterName,
    selectedRidingAnimal,
    selectedBarkType,
    currentState,
    gameStateRef,
    setGameState,
    setShowLanding,
    audio,
    speak,
    announceToScreenReader
  } = params;

  audio.unlock?.();
  audio.init();
  const foyerMetrics = formulateAreaMetrics('Foyer');
  const foyerDims = { width: foyerMetrics.width, height: foyerMetrics.height };
  const spawnX = foyerDims.width / 2;
  const spawnY = foyerDims.height;
  const initialObstacles = generateObstacles('Foyer', foyerDims.height);

  const activeRider = selectedCharacterName || currentState.characterName || 'Fairy-Rider';
  const activeMount = selectedRidingAnimal || currentState.ridingAnimal || 'Abigay Rose Kone';
  const isClassicWhite = activeMount === 'Classic White Poodle' || activeMount === 'White Poodle';
  const activeBarkType: 'Generic' | 'BOW' =
    selectedBarkType ||
    (isClassicWhite ? 'Generic' : (currentState.poodleBarkType || 'BOW'));

  const nextState: GameState = {
    ...INITIAL_STATE,
    keyboardLayout: currentState.keyboardLayout ?? INITIAL_STATE.keyboardLayout,
    measurementSystem: currentState.measurementSystem ?? INITIAL_STATE.measurementSystem,
    isTTSEnabled: currentState.isTTSEnabled ?? INITIAL_STATE.isTTSEnabled,
    ttsLanguage: currentState.ttsLanguage ?? INITIAL_STATE.ttsLanguage,
    notifications: currentState.notifications ?? INITIAL_STATE.notifications,
    visualPrefs: currentState.visualPrefs ?? INITIAL_STATE.visualPrefs,
    isVisualDescriptionEnabled: currentState.isVisualDescriptionEnabled ?? INITIAL_STATE.isVisualDescriptionEnabled,
    isMuted: currentState.isMuted ?? INITIAL_STATE.isMuted,
    isSurroundSoundEnabled: currentState.isSurroundSoundEnabled ?? INITIAL_STATE.isSurroundSoundEnabled,
    isPlaying: true,
    isGameOver: false,
    isPositioningEnabled: isPositioning,
    gridX: spawnX,
    gridY: spawnY,
    direction: 'South',
    hasAnnouncedWelcome: true,
    obstacles: initialObstacles,
    isStarted: true,
    viewMode,
    synthMode: selectedSynth,
    characterName: activeRider,
    ridingAnimal: activeMount,
    poodleBarkType: activeBarkType,
    movementMode: isClassicWhite ? 'Gallop' : INITIAL_STATE.movementMode
  };

  if (gameStateRef) {
    gameStateRef.current = nextState;
  }
  setGameState(nextState);

  const activeArea = nextState.area;
  audio.setSynthMode(selectedSynth);
  audio.setListenerPose?.(spawnX, spawnY, 180);
  audio.syncAreaReverb?.(activeArea, spawnX, spawnY);
  setShowLanding(false);

  const riderProfile = findRiderByNameOrId(activeRider);
  const welcomeMsg = getDynamicWelcomeMessage(activeRider, activeMount, {
    riderProfile,
    area: activeArea,
    keyboardLayout: nextState.keyboardLayout
  });
  announceToScreenReader(welcomeMsg);

  const isIOSWebKit =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/i.test(navigator.userAgent || '') ||
      (/Macintosh/i.test(navigator.userAgent || '') && (navigator.maxTouchPoints || 0) > 1));

  if (activeMount === 'Olga-Olivia') {
    audio.playOlgaOrdinaryBark?.(spawnX, spawnY, 0, activeArea);
  } else {
    const startBarkArg = isClassicWhite ? 'Classic_A' : activeBarkType;
    audio.prewarmActiveBark?.(activeMount, startBarkArg);
    audio.playPoodleBark(spawnX, spawnY, 0, activeArea, activeMount, startBarkArg);
  }

  if (isIOSWebKit) {
    // Stagger AVSpeechSynthesizer start slightly so iPadOS CoreAudio AVAudioSession does not collide with the opening bark
    setTimeout(() => {
      speak(welcomeMsg, 'EN_US');
    }, 180);
  } else {
    speak(welcomeMsg, 'EN_US');
  }
}

export function syncCoinsForArea(
  area: string,
  currentCoins: GameState['coins'],
  setGameState: Dispatch<SetStateAction<GameState>>
): void {
  const areaMetrics = formulateAreaMetrics(area);
  const dims = { width: areaMetrics.width, height: areaMetrics.height };
  const hasCoinsForArea = currentCoins.some(c => c.area === area);
  if (!hasCoinsForArea) {
    const newCoins = generateCoins(area, dims.height);
    if (newCoins.length > 0) {
      setGameState(prev => ({
        ...prev,
        coins: [...prev.coins, ...newCoins]
      }));
    }
  }
}

export function pollObstacleProximityBeep(state: GameState, audio: any): void {
  const beepInterval = getObstacleBeepInterval(state, state.obstacles);
  if (beepInterval) {
    audio.playAscendingBeep(1);
  }
}

export function scheduleAutomationSequenceStep(
  area: string,
  automationStep: number,
  setGameState: Dispatch<SetStateAction<GameState>>,
  keysPressed: MutableRefObject<Set<string>>,
  speak: (text: string, locale?: string) => void
): (() => void) | undefined {
  if (automationStep === 0) return undefined;

  const currentAreaMetrics = formulateAreaMetrics(area);
  const currentDims = { width: currentAreaMetrics.width, height: currentAreaMetrics.height };
  let timeout: any;

  if (automationStep === 1) {
    timeout = setTimeout(() => {
      speak(`Poodle begins moving North from 1x1 towards the turn point at 1x${SW_RECT_Y_MAX}.`, 'EN_US');
      setGameState(prev => ({
        ...prev,
        gridX: 1,
        gridY: SW_RECT_Y_MAX,
        direction: 'North',
        automationStep: 2
      }));
    }, 5000);
  } else if (automationStep === 2) {
    timeout = setTimeout(() => {
      speak(`Turning right at 1x${SW_RECT_Y_MAX}. Now facing East towards the grand tapestry.`, 'EN_US');
      setGameState(prev => ({
        ...prev,
        direction: 'East',
        automationStep: 3
      }));
    }, 5000);
  } else if (automationStep === 3) {
    timeout = setTimeout(() => {
      speak(`Moving East, passing 8x${SW_RECT_Y_MAX}. The grand tapestry is ahead.`, 'EN_US');
      setGameState(prev => ({
        ...prev,
        gridX: 8,
        gridY: SW_RECT_Y_MAX,
        automationStep: 4
      }));
    }, 5000);
  } else if (automationStep === 4) {
    timeout = setTimeout(() => {
      speak(
        `Reached the grand tapestry at ${currentDims.width}x${SW_RECT_Y_MAX}! The performance is complete. Automatically returning to the North door.`,
        'EN_US'
      );
      setGameState(prev => ({
        ...prev,
        gridX: currentDims.width / 2,
        gridY: currentDims.height,
        direction: 'South',
        isAutomated: false,
        automationStep: 0
      }));
      keysPressed.current.clear();
    }, 5000);
  }

  return () => clearTimeout(timeout);
}

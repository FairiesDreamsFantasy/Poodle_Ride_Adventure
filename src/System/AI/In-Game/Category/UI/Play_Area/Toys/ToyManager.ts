/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Toys/ToyManager.ts
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Pipeline for Interactive Toys, Story Book Proximity, & Companion Switching.
 * Coordinates page flipping, reading progress, rocking animations, proximity prompts, and Story Book auto-switching invariants.
 */

import { Dispatch, SetStateAction } from 'react';
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { STORY_BOOK_PAGES } from '@/src/Courses/Poodle_Ride_Story_Book/StoryBookLogic';
import { TOY_DIMENSIONS } from '@/src/Courses/Poodle_Ride_Story_Book/Obstacles/Interactive_Obstacles/Ride-On_Pink_Poodle_Rocker/Dimensions/Dimensions';

export interface ToyManagerAudioContext {
  playSqueak: () => void;
  playPageTurn: () => void;
  playPointEarned: () => void;
  playPassSound: () => void;
}

export interface ToyManagerSpeechContext {
  speak: (text: string, locale?: string) => void;
  announceToScreenReader?: (msg: string) => void;
  mt?: (text: string) => string;
}

export interface ToyProximityStatus {
  isNearToy: boolean;
  isNearBook: boolean;
}

export function evaluateStoryBookProximity(state: Pick<GameState, 'area' | 'gridX' | 'gridY'>): ToyProximityStatus {
  const isDecisionZone = state.area === 'PoodleRideStoryBookDecisionZone';
  const isNearToy =
    isDecisionZone &&
    state.gridX >= TOY_DIMENSIONS.INTERACTION.X_MIN &&
    state.gridX <= TOY_DIMENSIONS.INTERACTION.X_MAX &&
    state.gridY >= TOY_DIMENSIONS.INTERACTION.Y_TRIGGER - 2 &&
    state.gridY <= TOY_DIMENSIONS.INTERACTION.Y_TRIGGER;

  const isNearBook =
    isDecisionZone &&
    state.gridX >= 22 &&
    state.gridX <= 28 &&
    state.gridY >= 47 &&
    state.gridY <= 50;

  return { isNearToy, isNearBook };
}

export function syncToyAndBookAnnouncements(
  proximity: ToyProximityStatus,
  gameState: GameState,
  setGameState: Dispatch<SetStateAction<GameState>>,
  speech: ToyManagerSpeechContext
): void {
  const { isNearToy, isNearBook } = proximity;
  const mt = speech.mt || ((text: string) => text);

  if (isNearToy && !gameState.hasAnnouncedToyPedestal && !gameState.isRidingToy) {
    const msg = mt(
      'You have reached an 8-feet long, and 5-feet wide pedestal. On it sits a ride-on interactive pink poodle puppy rocker.'
    );
    speech.speak(msg, 'EN_US');
    speech.announceToScreenReader?.(msg);
    setGameState(prev => ({ ...prev, hasAnnouncedToyPedestal: true }));
  }

  if (isNearBook && !gameState.isToyReady && !gameState.isRidingToy) {
    const msg = 'There is a story book here on a stand. Would you like to read it?';
    speech.speak(msg, 'EN_US');
    speech.announceToScreenReader?.(
      `Interaction: ${msg} Press Y or Enter to interact, N to decline.`
    );
    setGameState(prev => ({ ...prev, isToyReady: true }));
  }
}

export function syncStoryBookPoodleAutoSwitch(
  gameState: GameState,
  setGameState: Dispatch<SetStateAction<GameState>>,
  speech: ToyManagerSpeechContext
): void {
  const isCourse = gameState.area === 'PoodleRideStoryBookCourse';

  // Auto-switch to Dymond ONLY when entering the actual Course area
  if (isCourse) {
    if (gameState.ridingAnimal !== 'Dymond Daisy Qin-Reynolds') {
      const msg =
        'As you enter the Story Book Adventure Course, you automatically switch to riding Dymond Daisy Qin-Reynolds! This special poodle is tuned for this course.';
      speech.speak(msg, 'EN_US');
      speech.announceToScreenReader?.(msg);
      setGameState(prev => ({
        ...prev,
        previousRidingAnimal: prev.ridingAnimal,
        ridingAnimal: 'Dymond Daisy Qin-Reynolds',
        isPoodleAutoSwitched: true
      }));
    }
  } else if (
    gameState.area === 'WandasWarpHouse' &&
    gameState.ridingAnimal === 'Dymond Daisy Qin-Reynolds'
  ) {
    // Revert poodle ONLY when returning to the Warp Hub (consistent with return switch algorithm)
    if (gameState.isPoodleAutoSwitched) {
      const targetPoodle = gameState.previousRidingAnimal || 'Abigay Rose Kone';
      const msg = `You exit the story book area and switch back to riding ${targetPoodle}!`;
      speech.speak(msg, 'EN_US');
      speech.announceToScreenReader?.(msg);
      setGameState(prev => ({
        ...prev,
        ridingAnimal: targetPoodle,
        isPoodleAutoSwitched: false
      }));
    }
  }
}

/**
 * Handles the player's decision to ride the interactive poodle rocker.
 */
export function executeToyRideChoice(
  ride: boolean,
  gameState: GameState,
  setGameState: Dispatch<SetStateAction<GameState>>,
  audio: ToyManagerAudioContext,
  speech: ToyManagerSpeechContext
): void {
  if (ride) {
    if (gameState.statistics.obstaclesCleared < 7) {
      speech.speak(
        "You haven't completed enough courses yet. You need at least 7 to ride the interactive poodle rocker.",
        'EN_US'
      );
      setGameState(prev => ({ ...prev, isToyReady: false, choices: null }));
      return;
    }
    setGameState(prev => ({
      ...prev,
      isRidingToy: true,
      toyCurrentPage: 0,
      isToyReady: false,
      choices: null
    }));
    speech.speak(
      'You hop onto the pink poodle rocker! You are now interacting with the Story Book! Press Arrow Right to start reading. Use up or down to rock.',
      'EN_US'
    );
    audio.playSqueak();
  } else {
    setGameState(prev => ({ ...prev, isToyReady: false, choices: null }));
    speech.speak('You decide not to interact for now.', 'EN_US');
  }
}

/**
 * Handles interactive input controls while mounted on the ride-on rocker.
 */
export function executeToyInput(
  key: string,
  currentState: GameState,
  setGameState: Dispatch<SetStateAction<GameState>>,
  audio: ToyManagerAudioContext,
  speech: ToyManagerSpeechContext
): void {
  if (!currentState.isRidingToy) return;

  if (key === 'ArrowRight' || key === 'd') {
    const nextPage = currentState.toyCurrentPage + 1;
    if (nextPage < STORY_BOOK_PAGES.length) {
      setGameState(prev => ({ ...prev, toyCurrentPage: nextPage, isToyRocking: false }));
      speech.speak(STORY_BOOK_PAGES[nextPage].text, 'EN_US');
      audio.playPageTurn();
    } else {
      setGameState(prev => ({ ...prev, isRidingToy: false, isToyRocking: false }));
      speech.speak(
        "You've reached the end of the book. You hop off the rocker and return to your poodle.",
        'EN_US'
      );
      audio.playPointEarned();
    }
  } else if (key === 'ArrowLeft' || key === 'a') {
    if (currentState.toyCurrentPage > 0) {
      const prevPage = currentState.toyCurrentPage - 1;
      setGameState(prev => ({ ...prev, toyCurrentPage: prevPage, isToyRocking: false }));
      speech.speak(STORY_BOOK_PAGES[prevPage].text, 'EN_US');
      audio.playPageTurn();
    }
  } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'w' || key === 's') {
    setGameState(prev => ({ ...prev, isToyRocking: true }));
    speech.speak('Squeak! The toy rocks back and forth. This is fun!', 'EN_US');
    audio.playSqueak();
    setTimeout(() => {
      setGameState(prev => ({ ...prev, isToyRocking: false }));
    }, 500);
  } else if (key === 'x' || key === 'f' || key === 'Escape') {
    setGameState(prev => ({ ...prev, isRidingToy: false, isToyRocking: false }));
    speech.speak('You stop the interaction and return to your poodle.', 'EN_US');
    audio.playPassSound();
  }
}

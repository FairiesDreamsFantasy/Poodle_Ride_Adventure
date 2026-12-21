/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Main/Logic/Interaction/Poodle/Olga_Olivia_Jospehs/OlgaInteractions.ts
 *
 * Explicit Zero-Fallback interaction handlers for Olga-Olivia Jospehs.
 * Routes exclusively to her ordinary real-world poodle sound system
 * (NEVER to the crafted/classic elegant bark or interaction systems).
 */

import React from 'react';
import { GameState } from '../../../../../../../AI/In-Game/Logic/GameLogic';
import { SoundManager } from '../../../../../../../Sound/SoundManager';

export function handleOlgaBark(
  stateRef: React.MutableRefObject<GameState>,
  audio: SoundManager,
  speak: (t: string, l?: string) => void,
  announce: (t: string) => void,
  isCore: boolean = true,
  count: number = 1,
  areaOverride?: string
): void {
  const { area, gridX, gridY } = stateRef.current;
  const targetArea = areaOverride || area;
  const barkMsg = 'Olga-Olivia gives an ordinary bark.';

  if (isCore || stateRef.current.notifications.bark) {
    const safeCount = Math.max(1, Math.min(8, count));
    for (let i = 0; i < safeCount; i++) {
      const delayMs = i * 320;
      if (delayMs === 0) {
        audio.playOlgaOrdinaryBark(gridX, gridY, 0, targetArea);
      } else {
        setTimeout(() => {
          audio.playOlgaOrdinaryBark(gridX, gridY, 0, targetArea);
        }, delayMs);
      }
    }
  }

  if (stateRef.current.notifications.bark) {
    announce(barkMsg);
    speak(barkMsg, 'EN_US');
  }
}

export function handleOlgaPet(
  stateRef: React.MutableRefObject<GameState>,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>,
  audio: SoundManager,
  speak: (t: string, l?: string) => void
): void {
  const { gridX, gridY } = stateRef.current;
  audio.playPetSound(gridX, gridY, 0, 1.0, 'Olga-Olivia');
  speak('You pet Olga-Olivia.', 'EN_US');

  setGameState((prev) => ({ ...prev, isPetting: true, lastPetTime: Date.now() }));
  setTimeout(() => {
    setGameState((prev) => ({ ...prev, isPetting: false }));
  }, 600);
}

export function handleOlgaLean(
  stateRef: React.MutableRefObject<GameState>,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>,
  audio: SoundManager,
  speak: (t: string, l?: string) => void
): void {
  const { gridX, gridY } = stateRef.current;
  const next = !stateRef.current.isLeaning;

  if (next) {
    audio.playLeanForwardSound(gridX, gridY, 0, 1.0, 'Olga-Olivia');
    speak('You lean forward over Olga-Olivia.', 'EN_US');
  } else {
    audio.playReturnUprightSound(gridX, gridY, 0, 1.0, 'Olga-Olivia');
    speak('You sit upright on Olga-Olivia.', 'EN_US');
  }

  setGameState((prev) => ({ ...prev, isLeaning: next }));
}

export function handleOlgaCollar(
  stateRef: React.MutableRefObject<GameState>,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>,
  audio: SoundManager,
  speak: (t: string, l?: string) => void
): void {
  const { gridX, gridY } = stateRef.current;
  const next = !stateRef.current.isGraspingCollar;

  if (next) {
    audio.playCollarGraspSound(gridX, gridY, 0, 1.0, 'Olga-Olivia');
    speak("You grip Olga-Olivia's dull gray collar.", 'EN_US');
  } else {
    audio.playDefaultGraspSound(gridX, gridY, 0, 1.0);
    speak("You let go of Olga-Olivia's collar.", 'EN_US');
  }

  setGameState((prev) => ({ ...prev, isGraspingCollar: next }));
}

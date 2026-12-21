/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { useEffect } from 'react';
import { GameState } from '../../../AI/In-Game/Logic/GameLogic';
import { CourseGraphEngine } from '../../Computer_Science/Course_Graph';

export function useTimeTracking(
  gameState: GameState,
  gameStateRef: React.MutableRefObject<GameState>,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>
) {
  useEffect(() => {
    let interval: any;
    if (gameState.isPlaying) {
      interval = setInterval(() => {
        const state = gameStateRef.current;
        if (CourseGraphEngine.isTrackSegment(state.area)) {
          setGameState((prev) => ({ ...prev, timeElapsed: prev.timeElapsed + 1 }));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isPlaying, setGameState, gameStateRef]);
}

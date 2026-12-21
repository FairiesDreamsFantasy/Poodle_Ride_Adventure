/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '../../../../AI/In-Game/Logic/GameLogic';
import { convertText } from '../../../../Engine/Mathematics/Measurement';
import {
  resolveArenaDescription,
  resolveShiftMultiTapNarration,
} from '../../../../AI/In-Game/Category/Accessibility/Narration/Arena';
import { buildPositionReport } from '../../../../AI/In-Game/Category/Accessibility/Narration/Position';
import { computeForwardNavigationTarget } from '../../../../AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle';

/**
 * Multi-tap activation logic:
 * - Double-tap (a-a / u-u): Area description ONLY (zero position telemetry) via Narration/Arena.
 * - Triple-tap (a-a-a / u-u-u): Position, compass bearing, lane, and forward obstacle telemetry via Narration/Position.
 * - Shift + Triple-tap: Directional wall/feature inspection via Narration/Arena/InformationInput.
 */

export function handleShiftMultiTap(
  count: number,
  state: GameState,
  speak: (t: string, l?: string) => void,
  announce: (t: string) => void
) {
  if (count !== 3) return;
  const mt = (t: string) => convertText(t, state.measurementSystem);
  const desc = resolveShiftMultiTapNarration(state);
  if (desc) {
    speak(mt(desc), 'EN_US');
    announce(mt(desc));
  }
}

export function handleRegularMultiTap(
  count: number,
  state: GameState,
  speak: (t: string, l?: string) => void,
  announce: (t: string) => void
) {
  const mt = (t: string) => convertText(t, state.measurementSystem);

  if (count === 2) {
    const desc = resolveArenaDescription(state);
    if (desc) {
      speak(mt(desc), 'EN_US');
      announce(mt(desc));
    }
  } else if (count === 3) {
    const target = computeForwardNavigationTarget(state);
    const msg = buildPositionReport(
      state,
      target.aheadText,
      target.obstacleMsg,
      target.laneMsg,
      target.progressMsg
    );
    speak(mt(msg), 'EN_US');
    announce(mt(msg));
  }
}

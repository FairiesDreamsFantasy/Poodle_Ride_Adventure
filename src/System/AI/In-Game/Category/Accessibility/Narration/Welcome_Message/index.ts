/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';
import { RiderNarrationEngine } from '../Rider';
import { MountNarrationEngine } from '../Animal';
import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';

export interface DynamicWelcomeOptions {
  characterName: string;
  ridingAnimal: string;
  riderProfile?: RiderCharacter | null;
  area?: string;
  keyboardLayout?: 'Cedella' | 'Standard' | 'Arden Denis';
}

export class WelcomeMessageEngine {
  public static compileWelcomeMessage(options: DynamicWelcomeOptions): string {
    const {
      characterName,
      ridingAnimal,
      riderProfile,
      area = 'Foyer',
      keyboardLayout = 'Cedella',
    } = options;

    const resolvedRider = RiderNarrationEngine.resolveRiderProfile(riderProfile || characterName || 'Fairy-Rider');
    const resolvedMount = MountNarrationEngine.compileMountProfile(ridingAnimal || 'Abigay Rose Kone');
    const areaMetrics = formulateAreaMetrics(area);
    const areaLabel = area === 'Foyer'
      ? `a grand foyer (${areaMetrics.width} by ${areaMetrics.height} feet) with 45-foot ceilings and pink and white checked ceramic flooring`
      : `${area} (${areaMetrics.width} by ${areaMetrics.height} feet)`;

    const movementControls = keyboardLayout === 'Arden Denis'
      ? "Use 'W', 'A', 'S', 'D' or the arrow keys to move and turn, and the Space bar to jump. Press 'O' for bark, 'H' to confirm love, 'P' to pet, 'L' to lean, 'C' to grasp collar, 'T' to toggle Rider and POV views, 'R' to describe your mount, and 'Shift-R' to describe your rider."
      : "Use the arrow keys to move and turn ('Up' forward, 'Down' reverse, 'Left' and 'Right' to turn), and the Space bar to jump. Press 'S' to hear her bark, 'H' to confirm your love, 'P' to pet her, 'L' to lean, 'C' to grasp her collar, 'T' to toggle between Rider and POV views, 'R' to describe your mount, and 'Shift-R' to describe your rider.";

    return `Welcome to Poodle Ride Adventure! You as ${resolvedRider.name} are riding your partner ${ridingAnimal} in ${areaLabel}. ${resolvedMount} Your legs are molded into your mount's coat as you ride together with the power of science! ${movementControls}`;
  }
}

export const WELCOME_MESSAGE = WelcomeMessageEngine.compileWelcomeMessage({
  characterName: 'Fairy-Rider',
  ridingAnimal: 'Abigay Rose Kone',
});

export function getDynamicWelcomeMessage(
  characterName: string,
  ridingAnimal: string,
  options?: {
    riderProfile?: RiderCharacter | null;
    area?: string;
    keyboardLayout?: 'Cedella' | 'Standard' | 'Arden Denis';
  }
): string {
  return WelcomeMessageEngine.compileWelcomeMessage({
    characterName,
    ridingAnimal,
    riderProfile: options?.riderProfile,
    area: options?.area,
    keyboardLayout: options?.keyboardLayout,
  });
}

export default WelcomeMessageEngine;

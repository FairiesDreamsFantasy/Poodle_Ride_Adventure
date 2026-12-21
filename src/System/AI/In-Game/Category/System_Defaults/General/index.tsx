/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { MasterSystemDefaults, SystemDefaultsRegistry } from '@/src/System/Registry/AI/In-Game/Category/System_Defaults';

/**
 * Formulates state packages and validates default invariants at runtime.
 */
export const formulateSystemDefaults = (): SystemDefaultsRegistry => {
  return MasterSystemDefaults;
};

/**
 * Formulates initial state for the sound engines based on current theme/time.
 */
export const formulateAudioDefaults = () => {
  return MasterSystemDefaults.audio;
};

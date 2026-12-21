/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { createStereoPanner, StereophonicMixer } from '../../../Sound/Stereo';

/**
 * Stereophonic System Registry
 */
export const StereoRegistry = {
  createPanner: createStereoPanner,
  Mixer: StereophonicMixer,
};

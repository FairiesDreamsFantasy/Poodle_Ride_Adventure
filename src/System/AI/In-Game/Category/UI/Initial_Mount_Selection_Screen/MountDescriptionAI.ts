/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPoodleNarration } from '../../Accessibility/Narration/Animal/Poodle';

export class MountDescriptionAI {
  public static getMountProfile(mountName: string) {
    return getPoodleNarration(mountName);
  }
}

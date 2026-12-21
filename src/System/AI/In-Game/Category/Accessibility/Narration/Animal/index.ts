/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { compilePoodleMountNarration } from './Poodle';

export * from './Poodle';

export class MountNarrationEngine {
  public static compileMountProfile(animalName: string): string {
    const resolved = compilePoodleMountNarration(animalName);
    if (resolved) {
      return `Mount: ${resolved}`;
    }
    return `You are currently riding ${animalName}.`;
  }
}

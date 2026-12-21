/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  CLASSIC_WHITE_POODLE_NAME,
  CLASSIC_WHITE_POODLE_DESCRIPTION,
  WHITE_POODLE_DIMENSIONS,
} from '@/src/Characters/Poodles/Classic/White_Poodle';

export const CLASSIC_WHITE_POODLE_MOUNT_PROFILE = {
  id: 'white_poodle',
  name: 'White Poodle',
  canonicalName: CLASSIC_WHITE_POODLE_NAME,
  category: 'Classic' as const,
  defaultBarkType: 'Classic_A' as const,
  shortDescription: 'The default classic companion poodle from earlier times with a cold, wet pink nose and classic elegant bark.',
  fullDescription: CLASSIC_WHITE_POODLE_DESCRIPTION,
};

export function compileClassicWhitePoodleNarration(): string {
  return `Classic ${CLASSIC_WHITE_POODLE_NAME}, standing ${WHITE_POODLE_DIMENSIONS.height} feet tall, ${WHITE_POODLE_DIMENSIONS.length} feet long, and ${WHITE_POODLE_DIMENSIONS.width} feet wide. ${CLASSIC_WHITE_POODLE_DESCRIPTION} Her classic movement mode stays locked to Gallop, and she uses her authentic classic elegant bark.`;
}

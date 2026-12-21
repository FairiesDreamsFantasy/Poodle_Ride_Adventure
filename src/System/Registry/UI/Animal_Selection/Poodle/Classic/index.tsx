/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RegisteredPoodle } from '../General';

export const CLASSIC_POODLES: RegisteredPoodle[] = [
  {
    id: 'white_poodle',
    name: 'White Poodle',
    description: 'The default classic companion poodle. Sized conventionally with standard elegant white coat.',
    category: 'Classic',
    color: '#F8F8FF', // Ghost White
    supportsBarkToggle: false,
    barkTypes: ['Classic'],
  },
];

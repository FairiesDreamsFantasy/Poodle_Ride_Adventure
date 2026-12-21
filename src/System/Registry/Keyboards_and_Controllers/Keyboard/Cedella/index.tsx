/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const CEDELLA_REGISTRY = {
  id: 'Cedella',
  name: 'Cedella Layout',
  description: 'Numeric keypad emulated joystick with smooth rotation and non-snapping movement.',
  features: [
    'Numpad 8/2: Forward/Reverse',
    'Numpad 4/6: Smooth Rotation (180°/sec)',
    'Numpad 7/9/1/3: Diagonal Movement',
    '45-degree directional announcements',
    'Independent Arrow Keys',
    'Cruise Control: ] (accelerate) / [ (decelerate)'
  ]
};

export * from './Cruise_Control';

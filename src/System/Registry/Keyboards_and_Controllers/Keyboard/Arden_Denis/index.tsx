/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const ARDEN_DENIS_REGISTRY = {
  id: 'Arden Denis',
  name: 'Arden Denis Layout',
  description: 'Standard WASD and Arrow Key layout with discrete 45-degree rotation snaps.',
  features: [
    'W/ArrowUp: Forward',
    'S/ArrowDown: Reverse',
    'A/D/Left/Right: 45° Snapping Rotation',
    'Familiar controls for modern gaming',
    'Cruise Control: i (accelerate) / k (decelerate)'
  ]
};

export * from './Cruise_Control';

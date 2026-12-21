/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface KeyboardGeneralMetadata {
  regionId: string;
  supportedLayouts: readonly ['Cedella', 'Arden Denis', 'Standard'];
  supportsEmulatedJoystick: boolean;
  isolatesMenuFocus: boolean;
}

export function getKeyboardGeneralMetadata(): KeyboardGeneralMetadata {
  return {
    regionId: 'keyboard-general',
    supportedLayouts: ['Cedella', 'Arden Denis', 'Standard'],
    supportsEmulatedJoystick: true,
    isolatesMenuFocus: true
  };
}

export const General: React.FC<React.PropsWithChildren<Record<string, unknown>>> = (props) => {
  return (
    <div
      id="keyboard-general"
      role="region"
      aria-label="Keyboard Input Region"
      data-input-isolation="active"
    >
      {props.children}
    </div>
  );
};

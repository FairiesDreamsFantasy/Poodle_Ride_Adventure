/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Mobile_Portrait/Phone/index.tsx
 *
 * Dedicated Regular-Handheld Portrait Play Area for Mobile Phones (short side < 600px).
 * Defaults to Retro Upper-Landscape canvas mode with instant toggle to Full-Vertical mode.
 */

import React from 'react';
import {
  PortraitPlayAreaShell,
  MobilePortraitPlayAreaProps,
} from '../PortraitPlayAreaShell';

export type PhonePortraitPlayAreaProps = Omit<MobilePortraitPlayAreaProps, 'variant'>;

export const PhonePortraitPlayArea: React.FC<PhonePortraitPlayAreaProps> = (props) => {
  return <PortraitPlayAreaShell {...props} variant="phone" />;
};

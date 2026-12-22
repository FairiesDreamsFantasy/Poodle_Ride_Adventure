/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Mobile_Portrait/Tablet/index.tsx
 *
 * Dedicated Giant-Handheld / Arcade-Style Portrait Play Area for Tablets (short side >= 600px).
 * Takes advantage of larger iPad & Android tablet portrait screens with ZERO speaker grills.
 * Defaults to Retro Upper-Landscape canvas mode with instant toggle to Full-Vertical mode.
 */

import React from 'react';
import {
  PortraitPlayAreaShell,
  MobilePortraitPlayAreaProps,
} from '../PortraitPlayAreaShell';

export type TabletPortraitPlayAreaProps = Omit<MobilePortraitPlayAreaProps, 'variant'>;

export const TabletPortraitPlayArea: React.FC<TabletPortraitPlayAreaProps> = (props) => {
  return <PortraitPlayAreaShell {...props} variant="tablet" />;
};

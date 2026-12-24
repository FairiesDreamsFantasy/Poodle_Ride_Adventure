/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Mobile_Portrait/MobilePortraitPlayArea.tsx
 *
 * Named lazy-split entry chunk for Mobile Portrait Play Area (Phone & Tablet).
 * Keeps the portrait shell and touchscreen deck strictly acyclic and out of
 * desktop/landscape initial RAM.
 */

import React from 'react';
import { PhonePortraitPlayArea } from './Phone';
import { TabletPortraitPlayArea } from './Tablet';
import type { MobilePortraitPlayAreaProps } from './PortraitPlayAreaShell';

export const MobilePortraitPlayArea: React.FC<MobilePortraitPlayAreaProps> = ({
  variant,
  ...rest
}) => {
  if (variant === 'tablet') {
    return <TabletPortraitPlayArea {...rest} />;
  }
  return <PhonePortraitPlayArea {...rest} />;
};

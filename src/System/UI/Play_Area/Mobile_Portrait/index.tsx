/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/UI/Play_Area/Mobile_Portrait/index.tsx
 *
 * Unified entry point dispatching cleanly between PhonePortraitPlayArea
 * and TabletPortraitPlayArea while keeping Landscape Play Area 100% separated.
 */

export { PhonePortraitPlayArea } from './Phone';
export { TabletPortraitPlayArea } from './Tablet';
export { MobilePortraitPlayArea } from './MobilePortraitPlayArea';
export type { MobilePortraitPlayAreaProps } from './PortraitPlayAreaShell';

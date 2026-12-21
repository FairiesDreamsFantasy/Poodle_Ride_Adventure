/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface VisualOption {
  key: 'Auto' | '2D' | 'Simulated3D' | 'Vintage3D' | '3D' | 'Hybrid' | '3DPlus' | 'Super3D' | 'Active3D';
  label: string;
}

export const VISUAL_OPTIONS: VisualOption[] = [
  { key: 'Auto', label: 'Auto Sense 2-D/3-D' },
  { key: '2D', label: '2D Mode' },
  { key: 'Simulated3D', label: 'Simulated 3D' },
  { key: 'Vintage3D', label: 'Vintage 3-D' },
  { key: '3D', label: '3D (Lightweight)' },
  { key: 'Hybrid', label: '3D Hybrid (2-D/3-D)' },
  { key: '3DPlus', label: '3D+' },
  { key: 'Super3D', label: 'Super 3-D' },
  { key: 'Active3D', label: 'Active 3-D (Masterpiece)' }
];

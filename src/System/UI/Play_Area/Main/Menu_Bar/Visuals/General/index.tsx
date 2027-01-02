/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { ResolutionPreference } from '@/src/System/AI/In-Game/Category/Visuals/Resolution/ResolutionEngine';

export interface VisualOption {
  key: 'Auto' | '2D' | 'Simulated3D' | 'Vintage3D' | '3D' | 'Hybrid' | '3DPlus' | 'Super3D' | 'Active3D';
  label: string;
}

export interface ResolutionOption {
  key: ResolutionPreference;
  label: string;
  detail: string;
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

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  { key: 'SD', label: 'SD (720x480)', detail: 'Standard Definition' },
  { key: 'HD', label: 'HD (1920x1080)', detail: 'Default High Definition' },
  { key: 'UHD', label: 'UHD (3840x2160)', detail: 'Ultra High Definition' },
];

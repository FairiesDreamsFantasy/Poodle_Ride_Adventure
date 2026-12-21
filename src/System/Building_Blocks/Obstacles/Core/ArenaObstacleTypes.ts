/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export interface ArenaObstacle {
  id: string;
  area: string;
  level?: 'Floor' | 'Sky' | 'Cellar';
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  description: string;
  isWall?: boolean;
}

export interface ExteriorMirrorSpec {
  id: string;
  area: string;
  level: 'Floor' | 'Sky' | 'Cellar';
  wall: string;
  shape: 'Square';
  x: number;
  yMin: number;
  yMax: number;
  widthFeet: number;
  heightFeet: number;
  description: string;
}

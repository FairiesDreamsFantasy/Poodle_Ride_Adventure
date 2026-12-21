/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Doorways Scientific Metrics
 * Standardized openings for the architectural grid.
 */
export const DOORWAY_METRICS = {
  standardWidth: 80,
  standardHeight: 210,
  material: 'Structural Frame'
};

export const CELLAR_DOORWAY_SPEC = {
  id: 'rasta_manor_cellar_doorway',
  area: 'Foyer',
  level: 'Floor' as const,
  y: 1320,
  xMin: 2,
  xMax: 18,
  widthFeet: 16,
  heightFeet: 20,
  frameWidthFeet: 20,
  exteriorMirror: {
    wall: 'Exterior Cellar Ramp Wall',
    x: 20,
    yMin: 1320,
    yMax: 1340,
    shape: 'Square' as const,
  },
  description:
    'A 16-foot-wide, 20-foot-tall arched cellar doorway centered in the 20-foot ramp structure wall at Y1320, flanked by a square mirror on its exterior wall.',
};

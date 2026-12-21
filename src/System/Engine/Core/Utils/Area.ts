/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export const isOutdoorArea = (area: string): boolean => {
  const resolved = PlaceResolverGeneralEngine.resolve(area);
  if (resolved) return resolved.isOutdoor;

  const seg = CourseGraphEngine.getSegment(area);
  if (seg) return seg.isOutdoor;

  return ['Garden', 'Porch', 'Sidewalk', 'Street', 'Soca_Path', 'Do_You_Remember_This'].includes(area);
};

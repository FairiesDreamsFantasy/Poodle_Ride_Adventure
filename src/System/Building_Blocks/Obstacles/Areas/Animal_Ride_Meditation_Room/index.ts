/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaObstacle } from '../../Core/ArenaObstacleTypes';

export const ANIMAL_RIDE_OBSTACLES: ArenaObstacle[] = [
  { id: 'rabbit', area: 'AnimalRideMeditationRoom', xMin: 20, xMax: 40, yMin: 20, yMax: 40, description: "A large white toy rabbit, ready to ride." },
  { id: 'cat', area: 'AnimalRideMeditationRoom', xMin: 60, xMax: 80, yMin: 20, yMax: 40, description: "A large orange toy cat, ready to ride." },
  { id: 'poodle', area: 'AnimalRideMeditationRoom', xMin: 100, xMax: 120, yMin: 20, yMax: 40, description: "A large pink toy poodle, ready to ride." },
  { id: 'mouse', area: 'AnimalRideMeditationRoom', xMin: 140, xMax: 160, yMin: 20, yMax: 40, description: "A large white toy mouse, ready to ride." },
  { id: 'tea_table', area: 'AnimalRideMeditationRoom', xMin: 80, xMax: 120, yMin: 60, yMax: 80, description: "A table set for a tea party." }
];

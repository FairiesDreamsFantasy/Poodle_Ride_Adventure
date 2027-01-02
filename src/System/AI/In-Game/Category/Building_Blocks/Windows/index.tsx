/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Windows/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Windows & Scheduled Exterior Views.
 * Computes framed window bay geometry, transom proportions, glass lighting tint,
 * and deterministic CST-scheduled exterior neighborhood events for West & East windows.
 */

import { LightingCondition } from '../Tiles';

export type ScheduledWindowEventKind =
  | 'white_rabbit_tea'
  | 'opossum_recycling'
  | 'pink_fox_cleaning'
  | 'yellow_upright_poodle_books'
  | 'rastafarian_girl_on_fox'
  | 'gray_jack_opossum_trash';

export interface ScheduledWindowEvent {
  readonly kind: ScheduledWindowEventKind;
  readonly wall: 'West' | 'East';
  readonly label: string;
  readonly primaryColor: string;
  readonly accentColor: string;
  readonly relativeX: number;
  readonly relativeY: number;
}

export interface WindowGlassPalette {
  readonly paneFill: string;
  readonly reflectionStroke: string;
  readonly frameStroke: string;
  readonly mullionStroke: string;
}

export class BuildingBlockWindowAI {
  public static resolveGlassPalette(lighting: LightingCondition): WindowGlassPalette {
    if (lighting === 'Night') {
      return {
        paneFill: 'rgba(24, 42, 78, 0.72)',
        reflectionStroke: 'rgba(180, 210, 255, 0.24)',
        frameStroke: '#cbd5e1',
        mullionStroke: 'rgba(203, 213, 225, 0.7)',
      };
    }
    if (lighting === 'Evening') {
      return {
        paneFill: 'rgba(148, 178, 214, 0.65)',
        reflectionStroke: 'rgba(255, 226, 176, 0.36)',
        frameStroke: '#f1f5f9',
        mullionStroke: 'rgba(241, 245, 249, 0.75)',
      };
    }
    return {
      paneFill: 'rgba(173, 216, 230, 0.64)',
      reflectionStroke: 'rgba(255, 255, 255, 0.45)',
      frameStroke: '#ffffff',
      mullionStroke: 'rgba(255, 255, 255, 0.8)',
    };
  }

  /**
   * Resolves all active CST neighborhood window events for the player's facing direction.
   */
  public static resolveScheduledWindowEvents(
    facingDirection: string,
    cstDate: Date
  ): ScheduledWindowEvent[] {
    const day = cstDate.getDay(); // 0=Sun, 1=Mon, 2=Tue, 5=Fri
    const hour = cstDate.getHours();
    const min = cstDate.getMinutes();
    const timeVal = hour + min / 60;
    const events: ScheduledWindowEvent[] = [];

    if (facingDirection === 'West') {
      if (day === 2 && timeVal >= 15 && timeVal <= 16.5) {
        events.push({
          kind: 'white_rabbit_tea',
          wall: 'West',
          label: 'White Rabbit Afternoon Tea',
          primaryColor: '#ffffff',
          accentColor: '#c084fc',
          relativeX: 0.34,
          relativeY: 0.66,
        });
      }
      if (day === 5 && hour === 17) {
        events.push({
          kind: 'opossum_recycling',
          wall: 'West',
          label: 'Opossum Recycling Collection',
          primaryColor: '#9ca3af',
          accentColor: '#22c55e',
          relativeX: 0.56,
          relativeY: 0.72,
        });
      }
      if (hour === 7) {
        events.push({
          kind: 'pink_fox_cleaning',
          wall: 'West',
          label: 'Pink Fox Morning Cleaning',
          primaryColor: '#f472b6',
          accentColor: '#fde047',
          relativeX: 0.44,
          relativeY: 0.74,
        });
      }
      if (day === 1 || day === 5) {
        events.push({
          kind: 'yellow_upright_poodle_books',
          wall: 'West',
          label: day === 1 ? 'Yellow Upright Poodle Borrowing Books' : 'Yellow Upright Poodle Returning Books',
          primaryColor: '#facc15',
          accentColor: '#3b82f6',
          relativeX: 0.68,
          relativeY: 0.68,
        });
      }
    }

    if (facingDirection === 'East') {
      if (day === 5 && hour === 14) {
        events.push({
          kind: 'rastafarian_girl_on_fox',
          wall: 'East',
          label: 'Rastafarian Girl Riding Fox',
          primaryColor: '#dc2626',
          accentColor: '#facc15',
          relativeX: 0.45,
          relativeY: 0.68,
        });
      }
      if (hour === 10) {
        events.push({
          kind: 'gray_jack_opossum_trash',
          wall: 'East',
          label: 'Gray Jack Opossum Trash Run',
          primaryColor: '#6b7280',
          accentColor: '#16a34a',
          relativeX: 0.62,
          relativeY: 0.74,
        });
      }
    }

    return events;
  }
}

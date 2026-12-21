/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Poodle Ride Adventure: Levels
 * Centralized entry point bridging root src/World and Main_Game level modules.
 */

// Core Modular Subsystems (Anti-Spaghetti Architecture)
export * from './Index';
export * from './General';
export * from './Logic';
export * from './Resolver';
export * from './AI-Generated';

// Main Game and World Lineup Re-exports (Preserving Protected Invariants)
export * from '@/src/Main_Game/World/0/Levels/Level_0';
export * from '@/src/Main_Game/World/1/Levels/Level_1';
export * from '@/src/Main_Game/World/1/Levels/Level_7';
export * from '@/src/World';

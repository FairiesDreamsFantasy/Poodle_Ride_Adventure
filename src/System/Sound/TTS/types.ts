/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export interface ITTSEngine {
  isAvailable(): boolean;
  speak(text: string, language: string): Promise<void>;
  stop(): void;
}

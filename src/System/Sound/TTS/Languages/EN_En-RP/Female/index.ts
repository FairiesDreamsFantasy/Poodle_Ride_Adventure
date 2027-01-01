/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { TTSModule } from '../../types';

/**
 * Standard English Received Pronunciation (RP) Female Announcer Voice.
 * Characterized by refined prosody, natural cadences, and crystal clarity.
 */
export const femaleRPConfig: TTSModule = {
  lang: 'en-GB',
  pitch: 1.05,
  rate: 0.95,
  voiceName: 'Received Pronunciation Female',
  gender: 'female',
  accent: 'British Received Pronunciation',
  preferredVoices: [
    'Google UK English Female',
    'Chrome OS UK English',
    'Microsoft Libby',
    'Microsoft Hazel Desktop',
    'Microsoft Hazel',
    'Serena',
    'Martha',
    'Victoria',
  ],
  description: 'Refined English RP Female Announcer'
};

export const config = femaleRPConfig;

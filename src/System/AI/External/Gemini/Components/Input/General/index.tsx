/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WildcardInput } from '@/src/System/AI/External/Gemini/Components/Input/_Wildcard_';

/**
 * System/AI/External/Gemini/Components/Input/General/index.tsx
 * General AI input component router.
 */

export const GeminiInputGeneral: React.FC = () => {
  return (
    <div id="gemini-input-general-container" className="p-2 border border-amber-500/30 rounded">
      <WildcardInput />
    </div>
  );
};

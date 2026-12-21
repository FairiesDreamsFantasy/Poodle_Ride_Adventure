/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export interface RegisteredPoodle {
  id: string;
  name: string;
  description: string;
  category: 'Crafted' | 'Classic' | 'Uncategorized';
  color: string;
  supportsBarkToggle?: boolean;
  barkTypes?: string[];
  isSpecial?: boolean;
  requiredArea?: string[];
}

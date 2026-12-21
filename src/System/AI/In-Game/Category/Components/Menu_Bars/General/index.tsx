/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Components/Menu_Bars/General/index.tsx
 *
 * Menu Bar Logic Formulation.
 */

export interface MenuBarActionDescriptor {
  menuId: string;
  actionId: string;
  category: 'Layouts' | 'Sound' | 'Accessibility' | 'Visuals' | 'View' | 'Toolbox' | 'General';
  announcementPrefix: string;
  requiresAudioContext: boolean;
}

const MENU_CATEGORY_MAP: Record<string, MenuBarActionDescriptor['category']> = {
  layouts: 'Layouts',
  sound: 'Sound',
  accessibility: 'Accessibility',
  visuals: 'Visuals',
  view: 'View',
  toolbox: 'Toolbox'
};

export const formulateMenuAction = (
  menuId: string,
  actionId: string
): MenuBarActionDescriptor => {
  const normalized = menuId.toLowerCase();
  const category = MENU_CATEGORY_MAP[normalized] || 'General';
  return {
    menuId,
    actionId,
    category,
    announcementPrefix: `${category} menu: ${actionId}`,
    requiresAudioContext: category === 'Sound' || category === 'Accessibility'
  };
};

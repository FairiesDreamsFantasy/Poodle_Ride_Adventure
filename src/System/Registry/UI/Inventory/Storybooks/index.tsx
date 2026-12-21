/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/UI/Inventory/Storybooks/index.tsx
 * Storybooks Screen options registry.
 */

export const STORYBOOK_MAIN_OPTIONS = ['Reading', 'Layout', 'Theme'];

export const STORYBOOK_LAYOUT_OPTIONS = ['Webpage', 'Emulated'];

export const STORYBOOK_THEME_OPTIONS = ['White', 'Cream', 'Night'];

export const STORYBOOK_REGISTRY = {
  main: STORYBOOK_MAIN_OPTIONS,
  layouts: STORYBOOK_LAYOUT_OPTIONS,
  themes: STORYBOOK_THEME_OPTIONS
};

export default STORYBOOK_REGISTRY;

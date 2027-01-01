/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/DOM/Navigation/index.tsx
 *
 * Scientific In-Game DOM Navigation, Focus Retention & System Shortcut AI.
 * Applies uniformly across ALL platforms (Web Online, Offline HTML, Linux Mint
 * MATE / LMDE, Debian Live, Ubuntu, AppImage, Chrome OS, EverDrive, FreeDOS).
 *
 * Guarantees:
 * 1. Native Window/Tab Close Pass-Through (Ctrl+W / Meta+W is NEVER swallowed
 *    or preventDefault()-blocked by game or menu keyboard listeners).
 * 2. Full WAI-ARIA Menubar & Dropdown Arrow-Key Navigation (ArrowLeft,
 *    ArrowRight, ArrowDown, ArrowUp, Home, End, Escape) without requiring Tab.
 * 3. Deterministic Focus Memory (Alt+Shift+F immediately focuses the Menu Bar
 *    on open and restores #game-canvas focus on close without timer races).
 */

export interface MenubarKeyContext {
  event: {
    key: string;
    code?: string;
    ctrlKey: boolean;
    altKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
  };
  menubarEl: HTMLElement;
  openMenuKey: string | null;
  activeElement: HTMLElement | null;
}

export interface MenubarKeyDecision {
  handled: boolean;
  preventDefault: boolean;
  stopPropagation: boolean;
  nextOpenMenuKey?: string | null;
  focusTarget?: HTMLElement | null;
  focusDropdownEdge?: 'first' | 'last';
  closeMenuBarToCanvas?: boolean;
  announcement?: string;
}

const FOCUSABLE_SELECTOR = [
  'button:not([disabled]):not([aria-disabled="true"])',
  'a[href]:not([aria-disabled="true"])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex="0"]:not([disabled])',
].join(', ');

/**
 * Returns true if the keyboard event is an OS/browser native tab/window close
 * command (Ctrl+W on Linux/Windows/Chrome OS, Meta+W on macOS/iPadOS).
 * Game and menu handlers MUST NEVER call preventDefault() on these shortcuts.
 */
export function isNativeWindowCloseShortcut(e: {
  key?: string;
  code?: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}): boolean {
  const isW = e.code === 'KeyW' || (typeof e.key === 'string' && e.key.toLowerCase() === 'w');
  if (!isW) return false;
  if (e.ctrlKey && !e.altKey && !e.metaKey) return true;
  if (e.metaKey && !e.altKey && !e.ctrlKey) return true;
  return false;
}

/**
 * Returns true for OS/browser/screen-reader modifier shortcuts that game
 * layout keys (e.g., W/A/S/D/R/C/L/T) must never intercept:
 * - Ctrl+W / Meta+W (close window/tab natively)
 * - Ctrl+<key> without Shift (copy, reload, find, close, etc.)
 * - Meta+<key> (macOS/iPadOS/ChromeOS system shortcuts)
 * - Alt+F4 (OS window close)
 * Preserves game's intentional Ctrl+Shift+4 (Turning Mode) and Alt+Shift+F (Menu Bar).
 */
export function isProtectedSystemShortcut(e: {
  key?: string;
  code?: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}): boolean {
  if (isNativeWindowCloseShortcut(e)) return true;
  if (e.metaKey) return true;
  if (e.altKey && (e.code === 'F4' || e.key === 'F4')) return true;
  // Allow Ctrl+Shift+4 (game's 4/8/360 turning mode toggle); pass through plain Ctrl+<key>
  if (e.ctrlKey && !e.shiftKey) return true;
  return false;
}

/**
 * Checks whether an element is currently visible and interactable in the DOM.
 */
export function isElementVisibleForFocus(el: HTMLElement | null): boolean {
  if (!el || !el.isConnected) return false;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  const style = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  return true;
}

/**
 * Dynamically collects all visible top-level menubar trigger buttons inside
 * a menubar element, excluding controls nested inside open dropdown menus.
 */
export function collectMenubarTriggers(menubarEl: HTMLElement | null): HTMLElement[] {
  if (!menubarEl) return [];
  const allButtons = Array.from(
    menubarEl.querySelectorAll<HTMLElement>(
      'button[data-pra-menu-trigger], button[id="menu-return-landing-btn"], button[id="collapse-menu-btn"]'
    )
  );
  const candidates =
    allButtons.length > 0
      ? allButtons
      : Array.from(menubarEl.querySelectorAll<HTMLElement>('button'));

  return candidates.filter((btn) => {
    if (!isElementVisibleForFocus(btn)) return false;
    // Exclude buttons inside dropdown submenus
    const insideDropdown = btn.closest('[data-pra-menu-dropdown], [role="menu"]');
    if (insideDropdown && menubarEl.contains(insideDropdown)) return false;
    return true;
  });
}

/**
 * Locates the currently open dropdown container inside a menubar.
 */
export function findActiveMenuDropdown(
  menubarEl: HTMLElement | null,
  openMenuKey: string | null
): HTMLElement | null {
  if (!menubarEl || !openMenuKey) return null;
  const keyed = menubarEl.querySelector<HTMLElement>(
    `[data-pra-menu-dropdown="${openMenuKey}"]`
  );
  if (keyed && isElementVisibleForFocus(keyed)) return keyed;

  const fallback = menubarEl.querySelector<HTMLElement>(
    '[data-pra-menu-dropdown], [role="menu"]'
  );
  return fallback && isElementVisibleForFocus(fallback) ? fallback : null;
}

/**
 * Dynamically collects all visible focusable items inside a dropdown container.
 */
export function collectDropdownFocusables(dropdownEl: HTMLElement | null): HTMLElement[] {
  if (!dropdownEl) return [];
  return Array.from(dropdownEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    isElementVisibleForFocus
  );
}

/**
 * Resolves the owning menubar trigger button for a given menu key or active element.
 */
export function findTriggerForMenuKey(
  menubarEl: HTMLElement,
  menuKey: string | null
): HTMLElement | null {
  if (!menuKey) return null;
  const trigger = menubarEl.querySelector<HTMLElement>(
    `[data-pra-menu-trigger="${menuKey}"]`
  );
  return trigger && isElementVisibleForFocus(trigger) ? trigger : null;
}

/**
 * Evaluates WAI-ARIA Menubar & Dropdown Arrow-Key navigation deterministically.
 */
export function evaluateMenubarKeyNavigation(ctx: MenubarKeyContext): MenubarKeyDecision {
  const { event, menubarEl, openMenuKey, activeElement } = ctx;

  // Never intercept Ctrl+W / Meta+W or Alt+Shift+F
  if (isNativeWindowCloseShortcut(event)) {
    return { handled: false, preventDefault: false, stopPropagation: false };
  }
  if (
    event.altKey &&
    event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    (event.code === 'KeyF' || event.key.toLowerCase() === 'f')
  ) {
    return { handled: false, preventDefault: false, stopPropagation: false };
  }

  const triggers = collectMenubarTriggers(menubarEl);
  const activeDropdown = findActiveMenuDropdown(menubarEl, openMenuKey);
  const dropdownItems = collectDropdownFocusables(activeDropdown);
  const isInsideDropdown = Boolean(
    activeDropdown && activeElement && activeDropdown.contains(activeElement)
  );

  let currentTriggerIdx = activeElement ? triggers.indexOf(activeElement) : -1;
  if (currentTriggerIdx === -1 && openMenuKey) {
    const owner = findTriggerForMenuKey(menubarEl, openMenuKey);
    if (owner) currentTriggerIdx = triggers.indexOf(owner);
  }

  // 1. Escape: close open dropdown first; otherwise exit menu bar back to canvas
  if (event.key === 'Escape') {
    if (openMenuKey !== null) {
      const owner = findTriggerForMenuKey(menubarEl, openMenuKey) ?? triggers[0] ?? null;
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        nextOpenMenuKey: null,
        focusTarget: owner,
        announcement: 'Menu closed',
      };
    }
    return {
      handled: true,
      preventDefault: true,
      stopPropagation: true,
      nextOpenMenuKey: null,
      closeMenuBarToCanvas: true,
      announcement: 'Focus returned to canvas',
    };
  }

  // 2. Horizontal traversal across top-level menubar controls (ArrowRight / ArrowLeft)
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    if (triggers.length === 0) {
      return { handled: false, preventDefault: false, stopPropagation: true };
    }
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const baseIdx = currentTriggerIdx === -1 ? (delta > 0 ? -1 : 0) : currentTriggerIdx;
    const nextIdx = (baseIdx + delta + triggers.length) % triggers.length;
    const nextTrigger = triggers[nextIdx];
    const nextTriggerMenuKey = nextTrigger.getAttribute('data-pra-menu-trigger');

    return {
      handled: true,
      preventDefault: true,
      stopPropagation: true,
      // If a dropdown was already open, smoothly switch to the adjacent dropdown (or close if non-menu button)
      nextOpenMenuKey: openMenuKey !== null ? nextTriggerMenuKey : openMenuKey,
      focusTarget: nextTrigger,
    };
  }

  // 3. Vertical downward traversal (ArrowDown)
  if (event.key === 'ArrowDown') {
    if (isInsideDropdown && dropdownItems.length > 0) {
      const curItemIdx = activeElement ? dropdownItems.indexOf(activeElement) : -1;
      const nextItemIdx = curItemIdx === -1 ? 0 : (curItemIdx + 1) % dropdownItems.length;
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        focusTarget: dropdownItems[nextItemIdx],
      };
    }

    // On a top-level trigger button: open its menu (if it has one) and focus first item
    const activeTrigger = currentTriggerIdx >= 0 ? triggers[currentTriggerIdx] : null;
    const triggerMenuKey = activeTrigger?.getAttribute('data-pra-menu-trigger') ?? null;
    if (triggerMenuKey) {
      const alreadyOpen = openMenuKey === triggerMenuKey && dropdownItems.length > 0;
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        nextOpenMenuKey: triggerMenuKey,
        focusTarget: alreadyOpen ? dropdownItems[0] : undefined,
        focusDropdownEdge: alreadyOpen ? undefined : 'first',
        announcement: openMenuKey === triggerMenuKey ? undefined : `${triggerMenuKey} menu opened`,
      };
    }

    return { handled: true, preventDefault: true, stopPropagation: true };
  }

  // 4. Vertical upward traversal (ArrowUp)
  if (event.key === 'ArrowUp') {
    if (isInsideDropdown && dropdownItems.length > 0) {
      const curItemIdx = activeElement ? dropdownItems.indexOf(activeElement) : -1;
      if (curItemIdx > 0) {
        return {
          handled: true,
          preventDefault: true,
          stopPropagation: true,
          focusTarget: dropdownItems[curItemIdx - 1],
        };
      }
      // At top of dropdown -> return cleanly to the owning menubar header button
      const owner =
        findTriggerForMenuKey(menubarEl, openMenuKey) ??
        (currentTriggerIdx >= 0 ? triggers[currentTriggerIdx] : triggers[0] ?? null);
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        focusTarget: owner,
      };
    }

    // On a closed top-level trigger button: open menu and jump to last item (WAI-ARIA standard)
    const activeTrigger = currentTriggerIdx >= 0 ? triggers[currentTriggerIdx] : null;
    const triggerMenuKey = activeTrigger?.getAttribute('data-pra-menu-trigger') ?? null;
    if (triggerMenuKey) {
      const alreadyOpen = openMenuKey === triggerMenuKey && dropdownItems.length > 0;
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        nextOpenMenuKey: triggerMenuKey,
        focusTarget: alreadyOpen ? dropdownItems[dropdownItems.length - 1] : undefined,
        focusDropdownEdge: alreadyOpen ? undefined : 'last',
        announcement: openMenuKey === triggerMenuKey ? undefined : `${triggerMenuKey} menu opened`,
      };
    }

    return { handled: true, preventDefault: true, stopPropagation: true };
  }

  // 5. Home / End inside dropdown or menubar
  if (event.key === 'Home' || event.key === 'End') {
    if (isInsideDropdown && dropdownItems.length > 0) {
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        focusTarget:
          event.key === 'Home' ? dropdownItems[0] : dropdownItems[dropdownItems.length - 1],
      };
    }
    if (triggers.length > 0) {
      return {
        handled: true,
        preventDefault: true,
        stopPropagation: true,
        focusTarget: event.key === 'Home' ? triggers[0] : triggers[triggers.length - 1],
      };
    }
  }

  // Any other key inside the menu bar (letters, space, enter) stays isolated from gameplay
  return { handled: false, preventDefault: false, stopPropagation: true };
}

/**
 * Deterministic Focus Memory & Race-Free Canvas Focus Coordinator.
 * Prevents stale setTimeout callbacks from stealing focus away from menus.
 */
export class DOMFocusMemoryAI {
  private static lastMenuFocusId: string | null = null;
  private static pendingCanvasFocusTimer: number | null = null;

  public static cancelPendingCanvasFocus(): void {
    if (this.pendingCanvasFocusTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pendingCanvasFocusTimer);
      this.pendingCanvasFocusTimer = null;
    }
  }

  public static rememberFocusedMenuControl(menubarId: string = 'play-area-menu-bar'): void {
    if (typeof document === 'undefined') return;
    const active = document.activeElement as HTMLElement | null;
    const menubar = document.getElementById(menubarId);
    if (active && active.id && menubar && menubar.contains(active)) {
      this.lastMenuFocusId = active.id;
    }
  }

  public static focusMenuBarWithMemory(menubarId: string = 'play-area-menu-bar'): boolean {
    if (typeof document === 'undefined') return false;
    this.cancelPendingCanvasFocus();
    const menubar = document.getElementById(menubarId);
    if (!menubar) return false;

    const saved = this.lastMenuFocusId ? document.getElementById(this.lastMenuFocusId) : null;
    if (saved && menubar.contains(saved) && isElementVisibleForFocus(saved)) {
      saved.focus({ preventScroll: true });
      return true;
    }

    const triggers = collectMenubarTriggers(menubar);
    const target = triggers[0] ?? menubar;
    target.focus({ preventScroll: true });
    return true;
  }

  public static scheduleCanvasFocus(
    canvasId: string = 'game-canvas',
    isInteractiveCheck?: (el: EventTarget | null) => boolean,
    delayMs: number = 0
  ): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    this.cancelPendingCanvasFocus();

    const applyFocus = () => {
      this.pendingCanvasFocusTimer = null;
      const active = document.activeElement;
      if (isInteractiveCheck && active && isInteractiveCheck(active)) {
        return;
      }
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      if (canvas.getAttribute('role') !== 'application') {
        canvas.setAttribute('role', 'application');
      }
      if (canvas.tabIndex < 0) {
        canvas.tabIndex = 0;
      }
      canvas.focus({ preventScroll: true });
    };

    if (delayMs <= 0) {
      requestAnimationFrame(applyFocus);
    } else {
      this.pendingCanvasFocusTimer = window.setTimeout(applyFocus, delayMs);
    }
  }
}

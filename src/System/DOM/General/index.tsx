/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Game DOM General Utilities and Helpers.
 */

import { DOMEngineGeneral } from '../Engine/General';
import { DOMFocusMemoryAI } from '@/src/System/AI/In-Game/Category/DOM';

export class GeneralDOM {
  public static getElement(id: string): HTMLElement | null {
    return DOMEngineGeneral.getElementFast(id);
  }

  public static addClass(id: string, className: string) {
    const el = this.getElement(id);
    if (el && !el.classList.contains(className)) {
      el.classList.add(className);
    }
  }

  public static removeClass(id: string, className: string) {
    const el = this.getElement(id);
    if (el && el.classList.contains(className)) {
      el.classList.remove(className);
    }
  }

  /**
   * Focuses an element by ID cleanly without scroll jumps.
   */
  public static focusElement(id: string) {
    const el = this.getElement(id);
    if (el && typeof el.focus === 'function') {
      DOMFocusMemoryAI.cancelPendingCanvasFocus();
      el.focus({ preventScroll: true });
    }
  }

  /**
   * Focuses the Play Area Menu Bar immediately using remembered focus position.
   */
  public static focusMenuBar(menubarId: string = 'play-area-menu-bar'): boolean {
    return DOMFocusMemoryAI.focusMenuBarWithMemory(menubarId);
  }

  /**
   * Returns focus deterministically back to the game canvas.
   */
  public static returnFocusToCanvas(canvasId: string = 'game-canvas'): void {
    DOMFocusMemoryAI.cancelPendingCanvasFocus();
    const el = this.getElement(canvasId);
    if (!el) return;
    if (el.getAttribute('role') !== 'application') {
      el.setAttribute('role', 'application');
    }
    if (el.tabIndex < 0) {
      el.tabIndex = 0;
    }
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true });
    });
  }

  /**
   * Triggers focus mode for screen readers by focusing a container with role="application".
   * Guards against stealing focus away from an actively open menu or dialog.
   */
  public static triggerFocusMode(id: string) {
    const el = this.getElement(id);
    if (!el) return;

    if (el.getAttribute('role') !== 'application') {
      el.setAttribute('role', 'application');
    }
    if (el.tabIndex < 0) {
      el.tabIndex = 0;
    }

    // Never steal focus if the user is actively navigating a menu or dialog
    if (DOMEngineGeneral.isMenuOrUIInteractive(document.activeElement)) {
      return;
    }

    if (document.activeElement !== el) {
      DOMFocusMemoryAI.scheduleCanvasFocus(
        id,
        (active) => DOMEngineGeneral.isMenuOrUIInteractive(active),
        10
      );
    }
  }
}



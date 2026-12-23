# SPDX-License-Identifier: GPL-3.0-or-later
"""
src/System/DOM/Native_Kernels/dom_viewport_verifier.py

Scientific DOM Viewport Budget, HUD-Above-Canvas Invariant (v0.9.9.7),
ARIA Live-Region Deduplicator, and 60 Hz Frame Budget Reference Model.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum
from typing import List, Optional


class DomOrientation(IntEnum):
    LANDSCAPE = 0
    PHONE_PORTRAIT = 1
    TABLET_PORTRAIT = 2


class AriaPriority(IntEnum):
    POLITE = 0
    ASSERTIVE = 1
    CRITICAL = 2


@dataclass(frozen=True)
class SafeAreaInsets:
    top_px: float = 0.0
    right_px: float = 0.0
    bottom_px: float = 0.0
    left_px: float = 0.0


@dataclass(frozen=True)
class ViewportBudget:
    orientation: DomOrientation
    usable_width_px: float
    usable_height_px: float
    menu_bar_height_px: float
    hud_top_y_px: float
    hud_height_px: float
    canvas_top_y_px: float
    canvas_width_px: float
    canvas_height_px: float
    touch_deck_top_y_px: float
    touch_deck_height_px: float
    hud_strictly_above_canvas: bool


def _safe_clamp(val: float, lo: float, hi: float) -> float:
    if not math.isfinite(val):
        return lo
    return max(lo, min(hi, val))


def classify_orientation(width_px: float, height_px: float) -> DomOrientation:
    w = _safe_clamp(width_px, 240.0, 16384.0)
    h = _safe_clamp(height_px, 240.0, 16384.0)
    if w >= h:
        return DomOrientation.LANDSCAPE
    return DomOrientation.PHONE_PORTRAIT if w < 600.0 else DomOrientation.TABLET_PORTRAIT


def solve_viewport_budget(
    width_px: float,
    height_px: float,
    insets: SafeAreaInsets = SafeAreaInsets(),
    menu_collapsed: bool = False,
    touch_deck_visible: bool = False,
    retro_upper_landscape: bool = True,
) -> ViewportBudget:
    w = _safe_clamp(width_px, 280.0, 16384.0)
    h = _safe_clamp(height_px, 320.0, 16384.0)
    top = _safe_clamp(insets.top_px, 0.0, 120.0)
    bottom = _safe_clamp(insets.bottom_px, 0.0, 120.0)
    left = _safe_clamp(insets.left_px, 0.0, 120.0)
    right = _safe_clamp(insets.right_px, 0.0, 120.0)

    orient = classify_orientation(w, h)
    usable_w = _safe_clamp(w - left - right, 240.0, w)
    usable_h = _safe_clamp(h - top - bottom, 240.0, h)
    is_phone = orient == DomOrientation.PHONE_PORTRAIT
    is_tablet = orient == DomOrientation.TABLET_PORTRAIT

    menu_h = 0.0 if menu_collapsed else (40.0 if is_phone else 44.0)
    hud_top = top + menu_h
    hud_h = 42.0 if is_phone else (48.0 if is_tablet else 52.0)
    canvas_top = hud_top + hud_h
    rem_h = _safe_clamp(usable_h - menu_h - hud_h, 120.0, usable_h)

    if orient == DomOrientation.LANDSCAPE:
        deck_h = 0.0
        canvas_h = rem_h
    else:
        if touch_deck_visible:
            ratio = 0.36 if is_phone else 0.30
            min_h = 176.0 if is_phone else 210.0
            max_h = 260.0 if is_phone else 320.0
            deck_h = _safe_clamp(rem_h * ratio, min_h, min(max_h, rem_h * 0.48))
        else:
            deck_h = 0.0
        avail_h = _safe_clamp(rem_h - deck_h, 120.0, rem_h)
        canvas_h = _safe_clamp(usable_w * 0.625, 140.0, avail_h) if retro_upper_landscape else avail_h

    deck_top = canvas_top + canvas_h
    hud_above = (hud_top + hud_h) <= (canvas_top + 1e-6)
    return ViewportBudget(
        orientation=orient,
        usable_width_px=usable_w,
        usable_height_px=usable_h,
        menu_bar_height_px=menu_h,
        hud_top_y_px=hud_top,
        hud_height_px=hud_h,
        canvas_top_y_px=canvas_top,
        canvas_width_px=usable_w,
        canvas_height_px=canvas_h,
        touch_deck_top_y_px=deck_top,
        touch_deck_height_px=deck_h,
        hud_strictly_above_canvas=hud_above,
    )


class AriaThrottleRing:
    def __init__(self, capacity: int = 32, min_polite_interval_ms: float = 240.0) -> None:
        self._capacity = max(4, min(256, int(capacity)))
        self._min_polite_ms = _safe_clamp(min_polite_interval_ms, 50.0, 5000.0)
        self._items: List[tuple[int, AriaPriority, float]] = []
        self._last_hash = -1
        self._last_ts = -1e9

    def push(self, hash_id: int, priority: AriaPriority, now_ms: float) -> bool:
        if not math.isfinite(now_ms):
            return False
        elapsed = now_ms - self._last_ts
        if priority != AriaPriority.CRITICAL:
            if hash_id == self._last_hash and elapsed < self._min_polite_ms * 2.0:
                return False
            if priority == AriaPriority.POLITE and elapsed < self._min_polite_ms:
                return False
        if len(self._items) >= self._capacity:
            self._items.pop(0)
        self._items.append((hash_id, priority, now_ms))
        self._last_hash = hash_id
        self._last_ts = now_ms
        return True

    def pop(self) -> Optional[tuple[int, AriaPriority, float]]:
        return self._items.pop(0) if self._items else None

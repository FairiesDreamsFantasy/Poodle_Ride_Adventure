# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum

TABLET_MIN_WIDTH_PX: float = 600.0
TOUCH_MIN_TARGET_PX: float = 44.0


class ViewportClass(IntEnum):
    LANDSCAPE = 0
    PHONE_PORTRAIT = 1
    TABLET_PORTRAIT = 2


class PortraitScreenMode(IntEnum):
    RETRO_UPPER_LANDSCAPE = 0
    FULL_VERTICAL = 1


@dataclass(frozen=True)
class PortraitInput:
    viewport_w: float
    viewport_h: float
    safe_top: float = 0.0
    safe_bottom: float = 0.0
    portrait_mode: PortraitScreenMode = PortraitScreenMode.RETRO_UPPER_LANDSCAPE
    menu_bar_collapsed: bool = False
    touch_deck_expanded: bool = False
    keyboard_connected: bool = False
    controller_connected: bool = False
    touch_capable: bool = False


@dataclass(frozen=True)
class PortraitLayout:
    view_class: ViewportClass
    menu_bar_h: float
    hud_top_y: float
    hud_h: float
    canvas_top_y: float
    canvas_w: float
    canvas_h: float
    touch_deck_top_y: float
    touch_deck_h: float
    show_touch_controls: bool
    show_touch_commands_btn: bool
    speaker_grills_forbidden: bool
    hud_above_canvas_valid: bool
    fits_without_scroll: bool


def classify(viewport_w: float, viewport_h: float) -> ViewportClass:
    if viewport_w >= viewport_h:
        return ViewportClass.LANDSCAPE
    return ViewportClass.TABLET_PORTRAIT if viewport_w >= TABLET_MIN_WIDTH_PX else ViewportClass.PHONE_PORTRAIT


def should_show_touch(touch_capable: bool, keyboard_connected: bool, controller_connected: bool) -> bool:
    return touch_capable and (not keyboard_connected) and (not controller_connected)


def verify_hud_above_canvas(hud_top_y: float, hud_h: float, canvas_top_y: float) -> bool:
    return (hud_top_y + hud_h) <= (canvas_top_y + 1e-6)


def solve_layout(inp: PortraitInput) -> PortraitLayout:
    if inp.viewport_w <= 0.0 or inp.viewport_h <= 0.0:
        return PortraitLayout(ViewportClass.LANDSCAPE, 0, 0, 0, 0, 0, 0, 0, 0, False, False, True, False, False)

    vc = classify(inp.viewport_w, inp.viewport_h)
    show_touch = should_show_touch(inp.touch_capable, inp.keyboard_connected, inp.controller_connected)
    show_touch_cmd = inp.touch_capable and vc != ViewportClass.LANDSCAPE

    safe_t = max(0.0, inp.safe_top)
    safe_b = max(0.0, inp.safe_bottom)
    usable_h = max(180.0, inp.viewport_h - safe_t - safe_b)

    menu_h = 28.0 if inp.menu_bar_collapsed else (48.0 if vc == ViewportClass.TABLET_PORTRAIT else 42.0)
    hud_h = 46.0 if vc == ViewportClass.PHONE_PORTRAIT else 54.0

    deck_h = 0.0
    if show_touch and vc != ViewportClass.LANDSCAPE:
        if inp.touch_deck_expanded:
            deck_h = 220.0 if vc == ViewportClass.TABLET_PORTRAIT else 186.0
        else:
            deck_h = 148.0 if vc == ViewportClass.TABLET_PORTRAIT else 128.0

    rem_h = usable_h - menu_h - hud_h - deck_h
    if rem_h < 120.0:
        deck_h = max(0.0, deck_h - (120.0 - rem_h))
        rem_h = usable_h - menu_h - hud_h - deck_h

    hud_top_y = safe_t + menu_h
    canvas_top_y = hud_top_y + hud_h

    if vc == ViewportClass.LANDSCAPE or inp.portrait_mode == PortraitScreenMode.FULL_VERTICAL:
        canvas_w = inp.viewport_w
        canvas_h = rem_h
    else:
        target_w = inp.viewport_w - (24.0 if vc == ViewportClass.TABLET_PORTRAIT else 12.0)
        target_h = target_w * 0.68
        if target_h > rem_h:
            target_h = rem_h
            target_w = max(220.0, min(inp.viewport_w, target_h / 0.68))
        canvas_w = target_w
        canvas_h = target_h

    deck_top_y = inp.viewport_h - safe_b - deck_h
    hud_valid = verify_hud_above_canvas(hud_top_y, hud_h, canvas_top_y)
    fits = (safe_t + menu_h + hud_h + canvas_h + deck_h + safe_b) <= (inp.viewport_h + 1e-3)

    return PortraitLayout(
        view_class=vc,
        menu_bar_h=menu_h,
        hud_top_y=hud_top_y,
        hud_h=hud_h,
        canvas_top_y=canvas_top_y,
        canvas_w=canvas_w,
        canvas_h=canvas_h,
        touch_deck_top_y=deck_top_y,
        touch_deck_h=deck_h,
        show_touch_controls=show_touch,
        show_touch_commands_btn=show_touch_cmd,
        speaker_grills_forbidden=True,
        hud_above_canvas_valid=hud_valid,
        fits_without_scroll=fits,
    )

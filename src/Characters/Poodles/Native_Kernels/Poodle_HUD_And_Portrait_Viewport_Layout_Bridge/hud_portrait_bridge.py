# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class ViewportDevice(IntEnum):
    DESKTOP_LANDSCAPE = 0
    MOBILE_PHONE_PORTRAIT = 1
    TABLET_PORTRAIT = 2


class PortraitScreenMode(IntEnum):
    RETRO_UPPER = 0
    VERTICAL_FULL = 1


@dataclass(frozen=True)
class ViewportRequest:
    device: ViewportDevice
    screen_mode: PortraitScreenMode
    viewport_w_px: float
    viewport_h_px: float
    menu_bar_collapsed: bool = False
    touch_deck_expanded: bool = False
    keyboard_connected: bool = False
    controller_connected: bool = False


@dataclass(frozen=True)
class PortraitLayout:
    menu_bar_h_px: float
    hud_top_px: float
    hud_bottom_px: float
    canvas_top_px: float
    canvas_height_px: float
    touch_deck_top_px: float
    touch_deck_height_px: float
    touch_deck_visible: bool
    hud_above_canvas_valid: bool
    zero_scroll_valid: bool


def compute_layout(req: ViewportRequest) -> PortraitLayout:
    w = max(320.0, float(req.viewport_w_px))
    h = max(480.0, float(req.viewport_h_px))
    is_portrait_mobile = req.device in (
        ViewportDevice.MOBILE_PHONE_PORTRAIT,
        ViewportDevice.TABLET_PORTRAIT,
    )

    if req.menu_bar_collapsed:
        menu_h = 28.0
    elif req.device == ViewportDevice.TABLET_PORTRAIT:
        menu_h = 52.0
    else:
        menu_h = 44.0

    hud_h = 68.0 if req.device == ViewportDevice.TABLET_PORTRAIT else 58.0

    # Auto-hide touchscreen controls whenever a keyboard or hardware controller is active.
    touch_vis = is_portrait_mobile and not (
        req.keyboard_connected or req.controller_connected
    )
    if touch_vis:
        if req.touch_deck_expanded:
            cap = 290.0 if req.device == ViewportDevice.TABLET_PORTRAIT else 230.0
            deck_h = min(h * 0.34, cap)
        else:
            deck_h = 132.0
    else:
        deck_h = 0.0

    hud_top = menu_h
    hud_bottom = hud_top + hud_h
    canvas_top = hud_bottom
    avail_canvas = max(160.0, h - canvas_top - deck_h)

    canvas_h = avail_canvas
    if is_portrait_mobile and req.screen_mode == PortraitScreenMode.RETRO_UPPER:
        retro_h = max(180.0, w * 0.68)
        canvas_h = min(avail_canvas, retro_h)

    touch_deck_top = canvas_top + avail_canvas
    return PortraitLayout(
        menu_bar_h_px=menu_h,
        hud_top_px=hud_top,
        hud_bottom_px=hud_bottom,
        canvas_top_px=canvas_top,
        canvas_height_px=canvas_h,
        touch_deck_top_px=touch_deck_top,
        touch_deck_height_px=deck_h,
        touch_deck_visible=touch_vis,
        hud_above_canvas_valid=(hud_bottom <= canvas_top + 1e-9),
        zero_scroll_valid=((touch_deck_top + deck_h) <= (h + 1e-9)),
    )

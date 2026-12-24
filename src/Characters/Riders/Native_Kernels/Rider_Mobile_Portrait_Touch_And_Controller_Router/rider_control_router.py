# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum


class InputFormFactor(IntEnum):
    DESKTOP = 0
    PHONE_PORTRAIT = 1
    TABLET_PORTRAIT = 2


class UiScreenContext(IntEnum):
    PLAY_AREA = 0
    RIDER_SELECT = 1
    POODLE_SELECT = 2
    STORYBOOK_OR_INVENTORY = 3


class ControllerAction(IntEnum):
    NONE = 0
    JUMP = 1
    INTERACT = 2
    UI_NAVIGATE = 3
    CEDELLA_SMOOTH_MOVE = 4
    DISCRETE_ARROW_STEP = 5


@dataclass(frozen=True)
class ControlRouterInput:
    form_factor: InputFormFactor
    screen_context: UiScreenContext
    keyboard_connected: bool = False
    controller_connected: bool = False
    a_button_pressed: bool = False
    interactable_in_range: bool = False
    arrow_key_pressed: bool = False
    cedella_numpad_active: bool = False
    numpad_turn_axis: float = 0.0
    delta_sec: float = 0.0


@dataclass(frozen=True)
class ControlRouterOutput:
    primary_action: ControllerAction
    touch_controls_visible: bool
    touch_commands_modal_available: bool
    arrow_moves_character: bool
    bypass_grid_snapping: bool
    smooth_yaw_delta_deg: float


def route_input(inp: ControlRouterInput) -> ControlRouterOutput:
    is_mobile = inp.form_factor in (
        InputFormFactor.PHONE_PORTRAIT,
        InputFormFactor.TABLET_PORTRAIT,
    )
    touch_vis = is_mobile and not (inp.keyboard_connected or inp.controller_connected)
    in_play = inp.screen_context == UiScreenContext.PLAY_AREA
    in_ui_overlay = inp.screen_context == UiScreenContext.STORYBOOK_OR_INVENTORY

    action = ControllerAction.NONE
    arrow_moves = False
    bypass_snap = False
    yaw_delta = 0.0

    if inp.a_button_pressed:
        if in_play:
            action = (
                ControllerAction.INTERACT
                if inp.interactable_in_range
                else ControllerAction.JUMP
            )
        else:
            action = ControllerAction.UI_NAVIGATE
    elif inp.cedella_numpad_active and in_play:
        action = ControllerAction.CEDELLA_SMOOTH_MOVE
        bypass_snap = True
        dt = max(0.0, min(0.25, inp.delta_sec))
        axis = max(-1.0, min(1.0, inp.numpad_turn_axis))
        yaw_delta = axis * 180.0 * dt
    elif inp.arrow_key_pressed:
        if in_ui_overlay or not in_play:
            action = ControllerAction.UI_NAVIGATE
            arrow_moves = False
        else:
            action = ControllerAction.DISCRETE_ARROW_STEP
            arrow_moves = True

    return ControlRouterOutput(
        primary_action=action,
        touch_controls_visible=touch_vis,
        touch_commands_modal_available=is_mobile,
        arrow_moves_character=arrow_moves,
        bypass_grid_snapping=bypass_snap,
        smooth_yaw_delta_deg=yaw_delta,
    )


def should_announce_45deg(prev_yaw_deg: float, next_yaw_deg: float) -> bool:
    prev_sector = int(math.floor((prev_yaw_deg % 360.0) / 45.0))
    next_sector = int(math.floor((next_yaw_deg % 360.0) / 45.0))
    return prev_sector != next_sector

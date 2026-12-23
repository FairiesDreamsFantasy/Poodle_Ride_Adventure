# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class MountId(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    CLASSIC_WHITE = 4
    CLASSIC_SMALL = 5
    CLASSIC_YELLOW = 6
    OLGA_OLIVIA = 7


class BarkSetting(IntEnum):
    BOW = 0
    CLASSIC_A = 1
    CLASSIC_AA = 2
    BABYLON_NOISE = 3


class ZoneScreen(IntEnum):
    PLAY_AREA = 0
    SELECTION_MENU = 1
    STORYBOOK_DECISION = 2
    STORYBOOK_COURSE = 3
    WANDAS_WARP_HOUSE = 4
    INVENTORY = 5


@dataclass(frozen=True)
class InputDispatch:
    move_poodle: bool
    navigate_ui: bool
    next_card_delta: int
    resolved_bark: BarkSetting


class PoodleSelectionMachine:
    def __init__(self, initial: MountId = MountId.ABIGAY) -> None:
        self.active_poodle: MountId = initial
        self.saved_prior_poodle: MountId = initial
        self.has_saved_prior: bool = False
        self.zone: ZoneScreen = ZoneScreen.PLAY_AREA
        self.user_prefers_classic_bark: bool = False
        self.focused_card_index: int = int(initial)
        self.card_count: int = 8

    def resolve_bark(self) -> BarkSetting:
        if self.active_poodle == MountId.OLGA_OLIVIA:
            return BarkSetting.BABYLON_NOISE
        if self.active_poodle in (MountId.CLASSIC_WHITE, MountId.CLASSIC_SMALL):
            return BarkSetting.CLASSIC_A
        if self.active_poodle == MountId.CLASSIC_YELLOW:
            return BarkSetting.CLASSIC_AA
        if self.active_poodle == MountId.DYMOND:
            return BarkSetting.CLASSIC_AA if self.user_prefers_classic_bark else BarkSetting.BOW
        return BarkSetting.CLASSIC_A if self.user_prefers_classic_bark else BarkSetting.BOW

    def toggle_bark_preference(self) -> None:
        if int(self.active_poodle) <= int(MountId.ABIGAIL):
            self.user_prefers_classic_bark = not self.user_prefers_classic_bark

    def transition_zone(self, next_zone: ZoneScreen) -> None:
        if next_zone == ZoneScreen.STORYBOOK_DECISION:
            self.zone = next_zone
            return
        if next_zone == ZoneScreen.STORYBOOK_COURSE:
            if not self.has_saved_prior:
                self.saved_prior_poodle = self.active_poodle
                self.has_saved_prior = True
            self.active_poodle = MountId.DYMOND
            self.zone = next_zone
            return
        if next_zone == ZoneScreen.WANDAS_WARP_HOUSE:
            if self.has_saved_prior:
                self.active_poodle = self.saved_prior_poodle
                self.has_saved_prior = False
            self.zone = next_zone
            return
        self.zone = next_zone

    def route_arrow_key(self, delta: int) -> InputDispatch:
        ui_locked = self.zone in (
            ZoneScreen.SELECTION_MENU,
            ZoneScreen.STORYBOOK_DECISION,
            ZoneScreen.INVENTORY,
        )
        bark = self.resolve_bark()
        if ui_locked:
            self.focused_card_index = (self.focused_card_index + delta) % self.card_count
            return InputDispatch(False, True, delta, bark)
        return InputDispatch(True, False, 0, bark)

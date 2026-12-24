# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

DYMOND_YELLOW_UNDERTONE_WEIGHT: float = 0.1000
DYMOND_PETTING_GAIN: float = 1.040
DYMOND_WARM_BARK_HZ: float = 590.0
DYMOND_ECHO_PRIMARY_MS: float = 150.0
DYMOND_ECHO_SECONDARY_MS: float = 300.0
DYMOND_POODLE_ID: int = 3


class StorybookZone(IntEnum):
    WANDAS_WARP_HOUSE = 0
    DECISION_ZONE = 1
    STORYBOOK_COURSE = 2


def srgb_to_linear(c: float) -> float:
    x = max(0.0, min(1.0, c))
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def linear_to_srgb(l: float) -> float:
    x = max(0.0, min(1.0, l))
    return 12.92 * x if x <= 0.0031308 else 1.055 * (x ** (1.0 / 2.4)) - 0.055


def blend_peach_yellow_undertone(
    peach_srgb: tuple[float, float, float] = (1.0, 213.0 / 255.0, 184.0 / 255.0),
    yellow_weight: float = DYMOND_YELLOW_UNDERTONE_WEIGHT,
) -> tuple[float, float, float]:
    w = yellow_weight if 0.0 <= yellow_weight <= 0.5 else DYMOND_YELLOW_UNDERTONE_WEIGHT
    yr = srgb_to_linear(248.0 / 255.0)
    yg = srgb_to_linear(224.0 / 255.0)
    yb = srgb_to_linear(140.0 / 255.0)
    return (
        linear_to_srgb((1.0 - w) * srgb_to_linear(peach_srgb[0]) + w * yr),
        linear_to_srgb((1.0 - w) * srgb_to_linear(peach_srgb[1]) + w * yg),
        linear_to_srgb((1.0 - w) * srgb_to_linear(peach_srgb[2]) + w * yb),
    )


@dataclass
class DymondStorybookState:
    current_poodle_id: int
    saved_prior_poodle_id: int
    has_auto_switched: bool = False
    zone: StorybookZone = StorybookZone.WANDAS_WARP_HOUSE
    poodle_y_offset: float = 0.0
    head_y_offset: float = 0.0

    @classmethod
    def create(cls, initial_poodle_id: int) -> "DymondStorybookState":
        return cls(current_poodle_id=initial_poodle_id, saved_prior_poodle_id=initial_poodle_id)

    def transition(self, target: StorybookZone) -> None:
        if target == StorybookZone.DECISION_ZONE:
            self.zone = StorybookZone.DECISION_ZONE
            return
        if target == StorybookZone.STORYBOOK_COURSE:
            if not self.has_auto_switched and self.current_poodle_id != DYMOND_POODLE_ID:
                self.saved_prior_poodle_id = self.current_poodle_id
                self.current_poodle_id = DYMOND_POODLE_ID
                self.has_auto_switched = True
            self.zone = StorybookZone.STORYBOOK_COURSE
            return
        if target == StorybookZone.WANDAS_WARP_HOUSE:
            if self.has_auto_switched:
                self.current_poodle_id = self.saved_prior_poodle_id
                self.has_auto_switched = False
            self.zone = StorybookZone.WANDAS_WARP_HOUSE

    def step_kinetics(self, phase_norm: float, rider_lean_y: float) -> None:
        _ = rider_lean_y
        p = phase_norm % 1.0
        y = 2.85 * (0.72 * math.sin(2.0 * math.pi * p) + 0.28 * math.cos(4.0 * math.pi * p))
        self.poodle_y_offset = y
        self.head_y_offset = y

# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

MAX_LEAN_RAD: float = 0.6632251157578452
COLLAR_STIFFNESS: float = 185.0
COLLAR_DAMPING: float = 24.5


class CraftedPoodle(IntEnum):
    ABIGAY = 1
    ANNINNE_AMELIA = 2
    DYMOND = 3
    ABIGAIL = 4


@dataclass
class CouplerSolution:
    poodle_id: CraftedPoodle
    poodle_y_offset: float
    rider_lean_y_offset: float
    head_y_offset: float
    cervical_pitch_comp_rad: float
    collar_tension_n: float

    def invariant_ok(self, eps: float = 1e-12) -> bool:
        return abs(self.head_y_offset - self.poodle_y_offset) <= eps


def solve_head_coupler(
    poodle: CraftedPoodle,
    poodle_y_offset: float,
    rider_lean_angle_rad: float,
    rider_mass_kg: float,
    gallop_accel_mps2: float,
) -> CouplerSolution:
    theta = max(0.0, min(MAX_LEAN_RAD, rider_lean_angle_rad))
    mass = max(12.0, rider_mass_kg)
    rider_drop = -0.48 * (1.0 - math.cos(theta)) * (1.0 + 0.002 * mass)
    grip_ext = theta / MAX_LEAN_RAD
    tension = max(
        0.0,
        COLLAR_STIFFNESS * (0.12 * grip_ext)
        + COLLAR_DAMPING * (0.05 * math.sin(theta))
        + 14.0 * abs(gallop_accel_mps2) * math.sin(theta),
    )
    return CouplerSolution(
        poodle_id=poodle,
        poodle_y_offset=poodle_y_offset,
        rider_lean_y_offset=poodle_y_offset + rider_drop,
        head_y_offset=poodle_y_offset,
        cervical_pitch_comp_rad=-theta * 0.65,
        collar_tension_n=tension,
    )

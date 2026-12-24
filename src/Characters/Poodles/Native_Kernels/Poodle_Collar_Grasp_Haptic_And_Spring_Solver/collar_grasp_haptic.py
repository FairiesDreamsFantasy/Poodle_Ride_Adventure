# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class CollarStrapSpec:
    stiffness_n_per_m: float
    damping_n_s_per_m: float
    rest_slack_m: float
    yield_load_n: float


@dataclass(frozen=True)
class GraspSolution:
    tensile_force_n: float
    safety_factor: float
    haptic_low_freq_01: float
    haptic_high_freq_01: float
    head_y_m: float
    rider_lean_y_m: float
    grasp_engaged: bool
    over_yield_warning: bool


def default_strap(leather_strap: bool = True) -> CollarStrapSpec:
    if leather_strap:
        return CollarStrapSpec(640.0, 26.0, 0.045, 780.0)
    return CollarStrapSpec(480.0, 19.0, 0.055, 620.0)


def solve_grasp(
    strap: CollarStrapSpec,
    hand_displacement_m: float,
    hand_velocity_mps: float,
    poodle_y_m: float,
    rider_lean_y_m: float,
    is_crafted_poodle: bool,
    grasping: bool,
) -> GraspSolution:
    if not is_crafted_poodle or not grasping:
        return GraspSolution(0.0, 99.0, 0.0, 0.0, poodle_y_m, rider_lean_y_m, False, False)
    stretch = max(0.0, hand_displacement_m - strap.rest_slack_m)
    force = max(0.0, strap.stiffness_n_per_m * stretch + strap.damping_n_s_per_m * hand_velocity_mps) if stretch > 0.0 else 0.0
    y_load = max(50.0, strap.yield_load_n)
    ratio = min(1.5, force / y_load)
    return GraspSolution(
        tensile_force_n=force,
        safety_factor=(y_load / force) if force > 1e-6 else 99.0,
        haptic_low_freq_01=max(0.0, min(1.0, 0.85 * ratio)),
        haptic_high_freq_01=max(0.0, min(1.0, 0.45 * ratio + 0.12 * min(1.0, abs(hand_velocity_mps)))),
        head_y_m=poodle_y_m,
        rider_lean_y_m=rider_lean_y_m,
        grasp_engaged=True,
        over_yield_warning=force > y_load,
    )

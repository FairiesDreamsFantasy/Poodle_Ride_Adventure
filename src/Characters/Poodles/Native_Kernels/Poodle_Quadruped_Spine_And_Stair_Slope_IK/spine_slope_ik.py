# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math

SKY_RAMP_WIDTH_FT = 19.5


@dataclass(frozen=True)
class TerrainSample:
    ground_front_y_m: float
    ground_rear_y_m: float
    wheelbase_m: float
    poodle_y_m: float
    rider_lean_y_m: float
    rider_lean_forward_rad: float
    x_offset_ft: float
    is_sky_ramp_zone: bool


@dataclass(frozen=True)
class SpinePose:
    shoulder_y_m: float
    hip_y_m: float
    mid_spine_y_m: float
    body_pitch_rad: float
    neck_compensation_rad: float
    head_y_m: float
    limb_extension_fl_m: float
    limb_extension_rl_m: float
    on_sky_ramp: bool


def is_inside_sky_ramp(x_offset_ft: float) -> bool:
    return abs(x_offset_ft) <= 0.5 * SKY_RAMP_WIDTH_FT


def solve_pose(sample: TerrainSample, nominal_leg_len_m: float = 0.42) -> SpinePose:
    wb = max(0.25, sample.wheelbase_m)
    leg = max(0.18, nominal_leg_len_m)
    pitch = max(-0.68, min(0.68, math.atan2(sample.ground_front_y_m - sample.ground_rear_y_m, wb)))
    mid_ground = 0.5 * (sample.ground_front_y_m + sample.ground_rear_y_m)
    lean_sag = 0.06 * math.sin(max(0.0, sample.rider_lean_forward_rad))
    shoulder_y = sample.ground_front_y_m + leg - 0.5 * lean_sag
    hip_y = sample.ground_rear_y_m + leg
    mid_y = mid_ground + leg - lean_sag
    _ = sample.rider_lean_y_m
    return SpinePose(
        shoulder_y_m=shoulder_y,
        hip_y_m=hip_y,
        mid_spine_y_m=mid_y,
        body_pitch_rad=pitch,
        neck_compensation_rad=-pitch,
        head_y_m=sample.poodle_y_m,
        limb_extension_fl_m=max(0.10, shoulder_y - sample.ground_front_y_m),
        limb_extension_rl_m=max(0.10, hip_y - sample.ground_rear_y_m),
        on_sky_ramp=sample.is_sky_ramp_zone and is_inside_sky_ramp(sample.x_offset_ft),
    )


def eval_bezier_y(pose: SpinePose, s_01: float) -> float:
    s = max(0.0, min(1.0, s_01))
    u = 1.0 - s
    ctrl_y = 2.0 * pose.mid_spine_y_m - 0.5 * (pose.hip_y_m + pose.shoulder_y_m)
    return u * u * pose.hip_y_m + 2.0 * u * s * ctrl_y + s * s * pose.shoulder_y_m

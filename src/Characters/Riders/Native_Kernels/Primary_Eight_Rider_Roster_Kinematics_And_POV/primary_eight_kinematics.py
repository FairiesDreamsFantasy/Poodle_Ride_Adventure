# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum


class PrimaryRiderId(IntEnum):
    FAIRY_RIDER = 0
    MARY = 1
    EDWARD = 2
    GEORGE_BLAKE = 3
    ANGELA_BLAKE = 4
    SEAN_WHITE = 5
    SHANNON_WHITE = 6
    FEMMY = 7


@dataclass(frozen=True)
class PrimaryRiderSpec:
    id: PrimaryRiderId
    canonical_id: str
    display_name: str
    height_inches: float
    camera_height_offset: float
    eye_level_offset: float
    field_of_view_deg: float
    is_compact_rider: bool
    is_babylon_free: bool


@dataclass(frozen=True)
class SaddleKinematicsInput:
    rider_id: PrimaryRiderId
    poodle_y_offset: float
    poodle_head_y_base: float
    lean_forward_01: float
    gallop_phase_rad: float
    speed_fps: float


@dataclass(frozen=True)
class SaddleKinematicsFrame:
    rider_torso_y_offset: float
    rider_forward_pitch_deg: float
    stirrup_drop_in: float
    pov_camera_height_world: float
    pov_fov_deg: float
    collar_grasp_tension_n: float
    mounted_poodle_head_y: float
    head_stability_preserved: bool
    compact_proportion_active: bool


PRIMARY_SPECS: tuple[PrimaryRiderSpec, ...] = (
    PrimaryRiderSpec(PrimaryRiderId.FAIRY_RIDER, "fairy-rider", "Fairy-Rider", 64.0, 64.0, 3.5, 95.0, False, True),
    PrimaryRiderSpec(PrimaryRiderId.MARY, "mary", "Mary", 75.0, 74.0, 3.5, 95.0, False, True),
    PrimaryRiderSpec(PrimaryRiderId.EDWARD, "edward", "Edward", 73.0, 72.0, 3.5, 95.0, False, True),
    PrimaryRiderSpec(PrimaryRiderId.GEORGE_BLAKE, "george", "George Blake", 52.0, 52.0, 3.5, 95.0, True, True),
    PrimaryRiderSpec(PrimaryRiderId.ANGELA_BLAKE, "angela", "Angela Blake", 80.0, 78.0, 3.5, 95.0, False, True),
    PrimaryRiderSpec(PrimaryRiderId.SEAN_WHITE, "sean_white", "Sean White", 39.0, 42.0, 3.5, 95.0, True, True),
    PrimaryRiderSpec(PrimaryRiderId.SHANNON_WHITE, "shannon_white", "Shannon White", 71.5, 70.0, 3.5, 95.0, False, True),
    PrimaryRiderSpec(PrimaryRiderId.FEMMY, "femmy", "Femmy", 47.0, 48.0, 3.5, 95.0, True, True),
)


def get_spec(rider_id: PrimaryRiderId) -> PrimaryRiderSpec:
    return PRIMARY_SPECS[int(rider_id)]


def eval_kinematics(inp: SaddleKinematicsInput) -> SaddleKinematicsFrame:
    spec = get_spec(inp.rider_id)
    lean = max(0.0, min(1.0, inp.lean_forward_01))
    speed = max(0.0, inp.speed_fps)
    stride_bob = math.sin(inp.gallop_phase_rad) * min(1.6, speed * 0.065)

    torso_drop = lean * (2.4 if spec.is_compact_rider else 3.8)
    torso_y = inp.poodle_y_offset + stride_bob * 0.45 - torso_drop
    stirrup_drop = spec.height_inches * (0.22 if spec.is_compact_rider else 0.28)
    forward_pitch = lean * 18.5 + min(6.0, speed * 0.22)
    cam_h = (spec.camera_height_offset + spec.eye_level_offset + torso_y) / 12.0

    grasp_n = 14.5 + lean * 28.0 + speed * 0.95
    locked_head_y = inp.poodle_head_y_base + inp.poodle_y_offset

    return SaddleKinematicsFrame(
        rider_torso_y_offset=torso_y,
        rider_forward_pitch_deg=forward_pitch,
        stirrup_drop_in=stirrup_drop,
        pov_camera_height_world=cam_h,
        pov_fov_deg=spec.field_of_view_deg + min(4.5, speed * 0.14),
        collar_grasp_tension_n=grasp_n,
        mounted_poodle_head_y=locked_head_y,
        head_stability_preserved=True,
        compact_proportion_active=spec.is_compact_rider,
    )


def verify_all_eight_babylon_free() -> bool:
    return (
        all(spec.is_babylon_free for spec in PRIMARY_SPECS)
        and get_spec(PrimaryRiderId.GEORGE_BLAKE).is_compact_rider
        and get_spec(PrimaryRiderId.SEAN_WHITE).is_compact_rider
        and get_spec(PrimaryRiderId.FEMMY).is_compact_rider
    )

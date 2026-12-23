# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum


class ArcadeStaffGender(IntEnum):
    FEMALE = 0
    MALE = 1


@dataclass(frozen=True)
class ArcadeStaffSpec:
    variant_id: int
    name: str
    gender: ArcadeStaffGender
    height_feet: float
    is_babylon_free: bool
    bob_freq_rad_per_ms: float
    bob_amp_px: float
    primary_hex_rgb: int
    accent_hex_rgb: int


@dataclass(frozen=True)
class ArcadeStaffRenderPose:
    variant_id: int
    vertical_bob_px: float
    scaled_height_px: float
    scaled_width_px: float
    patrol_clearance_ft: float
    fits_arcade_alcove: bool
    is_babylon_free: bool


ROSTER: tuple[ArcadeStaffSpec, ...] = (
    ArcadeStaffSpec(1, "Althea Rose", ArcadeStaffGender.FEMALE, 6.2, True, 0.005, 3.0, 0x4B0082, 0xFF0055),
    ArcadeStaffSpec(2, "Zola Amelia", ArcadeStaffGender.FEMALE, 7.5, True, 0.005, 2.5, 0xFF8800, 0x00CCFF),
    ArcadeStaffSpec(3, "Nesta Shoshana", ArcadeStaffGender.FEMALE, 5.8, True, 0.005, 2.5, 0x00A86B, 0xFF2244),
    ArcadeStaffSpec(4, "Chandra Priya", ArcadeStaffGender.FEMALE, 6.9, True, 0.0045, 2.4, 0xB22222, 0xFFD700),
    ArcadeStaffSpec(5, "Marcus Jah-B", ArcadeStaffGender.MALE, 3.0, True, 0.006, 2.0, 0x2E8B57, 0xFFD700),
    ArcadeStaffSpec(6, "Kenzo Shinto", ArcadeStaffGender.MALE, 5.5, True, 0.005, 2.2, 0xFFFFFF, 0xD4AF37),
    ArcadeStaffSpec(7, "Bhalendra Dev", ArcadeStaffGender.MALE, 8.0, True, 0.004, 3.2, 0xFF9933, 0xFFD700),
    ArcadeStaffSpec(8, "Little Rahula", ArcadeStaffGender.MALE, 2.0, True, 0.008, 1.5, 0xA80000, 0xFFEA00),
)


def get_spec(variant_id: int) -> ArcadeStaffSpec | None:
    if variant_id < 1 or variant_id > len(ROSTER):
        return None
    return ROSTER[variant_id - 1]


def eval_pose(
    variant_id: int,
    scale: float,
    time_ms: float,
    alcove_height_ft: float,
) -> ArcadeStaffRenderPose:
    spec = get_spec(variant_id)
    if spec is None:
        return ArcadeStaffRenderPose(0, 0.0, 0.0, 0.0, 0.0, False, False)

    safe_scale = max(0.1, scale)
    phase = time_ms * spec.bob_freq_rad_per_ms
    bob = (
        math.cos(phase) * spec.bob_amp_px
        if spec.variant_id == 8
        else math.sin(phase) * spec.bob_amp_px
    )
    scaled_h = spec.height_feet * 17.5 * safe_scale
    ratio = 0.37 if spec.variant_id == 8 else 0.25
    return ArcadeStaffRenderPose(
        variant_id=spec.variant_id,
        vertical_bob_px=bob,
        scaled_height_px=scaled_h,
        scaled_width_px=scaled_h * ratio,
        patrol_clearance_ft=max(1.5, spec.height_feet * 0.45),
        fits_arcade_alcove=(spec.height_feet + 0.5) <= alcove_height_ft,
        is_babylon_free=spec.is_babylon_free,
    )


def verify_roster_integrity() -> bool:
    return all(s.is_babylon_free and 2.0 <= s.height_feet <= 8.0 for s in ROSTER)

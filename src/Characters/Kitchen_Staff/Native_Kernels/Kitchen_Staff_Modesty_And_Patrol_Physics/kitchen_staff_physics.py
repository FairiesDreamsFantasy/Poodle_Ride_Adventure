# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum

COOK_COUNT: int = 8


class KitchenStaffRole(IntEnum):
    FEMALE_COOK = 0
    GENERAL_STAFF = 1


@dataclass(frozen=True)
class KitchenStaffRenderState:
    idle_bob_px: float
    dress_width_px: float
    dress_height_px: float
    apron_width_px: float
    apron_height_px: float
    apron_hex_rgb: int
    has_rastafarian_headwrap: bool
    is_babylon_free: bool
    north_wall_pipe_safe: bool


def eval_pose(
    role: KitchenStaffRole,
    scale: float,
    time_ms: float,
    dist_to_dishwasher_north_wall_ft: float,
) -> KitchenStaffRenderState:
    s = max(0.1, scale)
    if role == KitchenStaffRole.FEMALE_COOK:
        return KitchenStaffRenderState(
            idle_bob_px=math.sin(time_ms * 0.005) * 2.0,
            dress_width_px=40.0 * s,
            dress_height_px=50.0 * s,
            apron_width_px=24.0 * s,
            apron_height_px=40.0 * s,
            apron_hex_rgb=0x4B0082,
            has_rastafarian_headwrap=True,
            is_babylon_free=True,
            north_wall_pipe_safe=(dist_to_dishwasher_north_wall_ft >= 3.0),
        )
    return KitchenStaffRenderState(
        idle_bob_px=math.cos(time_ms * 0.004) * 2.0,
        dress_width_px=30.0 * s,
        dress_height_px=45.0 * s,
        apron_width_px=0.0,
        apron_height_px=0.0,
        apron_hex_rgb=0xFFFFFF,
        has_rastafarian_headwrap=False,
        is_babylon_free=True,
        north_wall_pipe_safe=(dist_to_dishwasher_north_wall_ft >= 3.0),
    )


def verify_eight_cooks_compliant() -> bool:
    for i in range(COOK_COUNT):
        st = eval_pose(KitchenStaffRole.FEMALE_COOK, 1.0, i * 125.0, 4.5)
        if not st.is_babylon_free or not st.has_rastafarian_headwrap or st.apron_hex_rgb != 0x4B0082:
            return False
    return True

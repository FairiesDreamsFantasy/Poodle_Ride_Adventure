# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass

BODY_HEIGHT_FT: float = 4.0
HAT_CENTER_Y_FT: float = 4.2
HAT_HEIGHT_FT: float = 0.5
HAT_BRIM_RADIUS_FT: float = 1.2
SKIN_COLOR_RGB: int = 0x8D5524


@dataclass(frozen=True)
class PabloBoundsReport:
    total_height_ft: float
    max_brim_diameter_ft: float
    total_volume_ft3: float
    center_of_mass_y_ft: float
    fits_under_lintel: bool


def compute_bounds(uniform_scale: float, lintel_height_ft: float) -> PabloBoundsReport:
    s = max(0.1, uniform_scale)
    total_h = (HAT_CENTER_Y_FT + HAT_HEIGHT_FT * 0.5) * s
    brim_d = (HAT_BRIM_RADIUS_FT * 2.0) * s

    r1 = 0.8 * s
    r2 = 1.2 * s
    hh = 0.5 * s
    hat_v = (math.pi * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2)
    body_v = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * (s**3)

    return PabloBoundsReport(
        total_height_ft=total_h,
        max_brim_diameter_ft=brim_d,
        total_volume_ft3=body_v + hat_v,
        center_of_mass_y_ft=1.98 * s,
        fits_under_lintel=(total_h <= lintel_height_ft),
    )


def verify_constants() -> bool:
    return (
        abs(BODY_HEIGHT_FT - 4.0) <= 1e-9
        and abs(HAT_BRIM_RADIUS_FT - 1.2) <= 1e-9
        and SKIN_COLOR_RGB == 0x8D5524
    )

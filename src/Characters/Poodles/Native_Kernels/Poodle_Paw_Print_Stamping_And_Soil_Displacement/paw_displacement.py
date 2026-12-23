# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Tuple

ANNINNE_PAD_RGB = 0xB83A14


class GroundClass(IntEnum):
    STONE_RIGID = 0
    HARDWOOD = 1
    TURF = 2
    PACKED_DIRT = 3
    SAND_MULCH = 4
    MUD = 5
    SNOW = 6
    SHALLOW_WATER = 7


@dataclass(frozen=True)
class BekkerSoilParams:
    ground_class: GroundClass
    k_c_kpa_per_mn: float
    k_phi_kpa_per_mn1: float
    exponent_n: float
    retention_alpha: float
    splashes: bool


SOIL_TABLE: Tuple[BekkerSoilParams, ...] = (
    BekkerSoilParams(GroundClass.STONE_RIGID, 1800.0, 24000.0, 1.00, 0.00, False),
    BekkerSoilParams(GroundClass.HARDWOOD, 1200.0, 16000.0, 1.00, 0.02, False),
    BekkerSoilParams(GroundClass.TURF, 35.0, 720.0, 0.85, 0.35, False),
    BekkerSoilParams(GroundClass.PACKED_DIRT, 28.0, 540.0, 0.82, 0.55, False),
    BekkerSoilParams(GroundClass.SAND_MULCH, 6.4, 180.0, 1.10, 0.82, False),
    BekkerSoilParams(GroundClass.MUD, 4.2, 68.0, 0.68, 0.94, True),
    BekkerSoilParams(GroundClass.SNOW, 5.1, 115.0, 1.25, 0.90, False),
    BekkerSoilParams(GroundClass.SHALLOW_WATER, 1.2, 24.0, 0.55, 0.05, True),
)


@dataclass(frozen=True)
class PawImpression:
    ground_class: GroundClass
    sinkage_mm: float
    contact_pressure_kpa: float
    pad_roundness: float
    pad_hex_rgb: int
    scatter_velocity_mps: float
    stamped: bool


def compute_impression(
    ground_class: GroundClass,
    normal_force_n: float,
    paw_width_m: float = 0.055,
    is_anninne_amelia: bool = False,
    pause_or_exit_guard: bool = False,
) -> PawImpression:
    roundness = 0.94 if is_anninne_amelia else 0.72
    rgb = ANNINNE_PAD_RGB if is_anninne_amelia else 0x2B2420
    if pause_or_exit_guard or normal_force_n <= 0.0:
        return PawImpression(ground_class, 0.0, 0.0, roundness, rgb, 0.0, False)
    soil = SOIL_TABLE[int(ground_class)]
    b = max(0.025, min(0.14, paw_width_m))
    p_kpa = (normal_force_n / (b * b * 1.12)) * 0.001
    mod_eq = max(1.0, soil.k_c_kpa_per_mn / b + soil.k_phi_kpa_per_mn1)
    z_mm = min(34.0, (max(0.0, p_kpa / mod_eq) ** (1.0 / max(0.35, soil.exponent_n))) * 1000.0)
    eff = z_mm * (0.25 + 0.75 * soil.retention_alpha)
    scatter = (
        min(3.8, 0.14 * math.sqrt(normal_force_n))
        if soil.splashes
        else soil.retention_alpha * min(2.2, 0.06 * math.sqrt(normal_force_n))
    )
    return PawImpression(ground_class, eff, p_kpa, roundness, rgb, scatter, eff > 0.15 or soil.splashes)

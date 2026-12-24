# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Tuple

GRAVITY_MPS2 = 9.80665
FORELIMB_SHARE = 0.62
HINDLIMB_SHARE = 0.38
V_REF_MPS = 8.60


class JumpKind(IntEnum):
    STANDING = 0
    STANDARD_FORWARD = 1
    RUNNING = 2


class SurfaceId(IntEnum):
    FOYER_MARBLE = 0
    PORCELAIN = 1
    OAK_HARDWOOD = 2
    PINE_PLANK = 3
    SLATE_STONE = 4
    GRANITE = 5
    BRICK_COURTYARD = 6
    GRASS_MEADOW = 7
    GARDEN_MULCH = 8
    PACKED_DIRT = 9
    LOOSE_GRAVEL = 10
    SAND = 11
    SNOW_PACK = 12
    ICE_SHEET = 13
    MUD = 14
    CARPET_LOW = 15
    CARPET_PLUSH = 16
    RUBBER_MAT = 17
    STEEL_ELEVATOR = 18
    TARCIST_SKY_RAMP = 19
    CONCRETE = 20
    COBBLESTONE = 21
    MOSSY_STONE = 22
    TERRACOTTA_TILE = 23
    CORK_FLOOR = 24
    BAMBOO = 25
    ASPHALT = 26
    PEBBLES = 27
    WET_LEAVES = 28
    SHALLOW_WATER = 29
    WOODEN_DOCK = 30
    VELOUR_CUSHION = 31


@dataclass(frozen=True)
class SurfaceMaterial:
    surface_id: SurfaceId
    impedance_rayl_1e6: float
    restitution: float
    friction_mu: float
    modal_damping: float
    indoor: bool
    granular: bool
    slick: bool


SURFACE_REGISTRY: Tuple[SurfaceMaterial, ...] = (
    SurfaceMaterial(SurfaceId.FOYER_MARBLE, 10.50, 0.42, 0.34, 0.08, True, False, True),
    SurfaceMaterial(SurfaceId.PORCELAIN, 9.80, 0.40, 0.38, 0.09, True, False, True),
    SurfaceMaterial(SurfaceId.OAK_HARDWOOD, 2.90, 0.32, 0.62, 0.22, True, False, False),
    SurfaceMaterial(SurfaceId.PINE_PLANK, 2.20, 0.28, 0.64, 0.26, True, False, False),
    SurfaceMaterial(SurfaceId.SLATE_STONE, 11.20, 0.44, 0.56, 0.07, True, False, False),
    SurfaceMaterial(SurfaceId.GRANITE, 13.80, 0.46, 0.58, 0.06, False, False, False),
    SurfaceMaterial(SurfaceId.BRICK_COURTYARD, 7.40, 0.35, 0.72, 0.14, False, False, False),
    SurfaceMaterial(SurfaceId.GRASS_MEADOW, 0.65, 0.12, 0.78, 0.64, False, False, False),
    SurfaceMaterial(SurfaceId.GARDEN_MULCH, 0.42, 0.06, 0.74, 0.78, False, True, False),
    SurfaceMaterial(SurfaceId.PACKED_DIRT, 1.85, 0.16, 0.75, 0.48, False, True, False),
    SurfaceMaterial(SurfaceId.LOOSE_GRAVEL, 1.35, 0.10, 0.66, 0.68, False, True, False),
    SurfaceMaterial(SurfaceId.SAND, 0.92, 0.05, 0.62, 0.82, False, True, False),
    SurfaceMaterial(SurfaceId.SNOW_PACK, 0.58, 0.07, 0.44, 0.76, False, True, False),
    SurfaceMaterial(SurfaceId.ICE_SHEET, 3.10, 0.48, 0.09, 0.05, False, False, True),
    SurfaceMaterial(SurfaceId.MUD, 0.75, 0.04, 0.38, 0.86, False, True, False),
    SurfaceMaterial(SurfaceId.CARPET_LOW, 0.85, 0.14, 0.84, 0.58, True, False, False),
    SurfaceMaterial(SurfaceId.CARPET_PLUSH, 0.48, 0.09, 0.88, 0.74, True, False, False),
    SurfaceMaterial(SurfaceId.RUBBER_MAT, 1.45, 0.36, 0.92, 0.44, True, False, False),
    SurfaceMaterial(SurfaceId.STEEL_ELEVATOR, 45.00, 0.52, 0.48, 0.04, True, False, False),
    SurfaceMaterial(SurfaceId.TARCIST_SKY_RAMP, 18.40, 0.39, 0.68, 0.11, True, False, False),
    SurfaceMaterial(SurfaceId.CONCRETE, 8.10, 0.38, 0.76, 0.10, False, False, False),
    SurfaceMaterial(SurfaceId.COBBLESTONE, 9.10, 0.36, 0.70, 0.12, False, False, False),
    SurfaceMaterial(SurfaceId.MOSSY_STONE, 4.60, 0.24, 0.46, 0.32, False, False, False),
    SurfaceMaterial(SurfaceId.TERRACOTTA_TILE, 6.90, 0.34, 0.54, 0.15, True, False, False),
    SurfaceMaterial(SurfaceId.CORK_FLOOR, 0.72, 0.22, 0.79, 0.54, True, False, False),
    SurfaceMaterial(SurfaceId.BAMBOO, 3.15, 0.33, 0.58, 0.20, True, False, False),
    SurfaceMaterial(SurfaceId.ASPHALT, 7.80, 0.37, 0.80, 0.12, False, False, False),
    SurfaceMaterial(SurfaceId.PEBBLES, 2.10, 0.15, 0.60, 0.56, False, True, False),
    SurfaceMaterial(SurfaceId.WET_LEAVES, 0.52, 0.08, 0.28, 0.68, False, False, True),
    SurfaceMaterial(SurfaceId.SHALLOW_WATER, 1.48, 0.02, 0.24, 0.90, False, False, True),
    SurfaceMaterial(SurfaceId.WOODEN_DOCK, 2.55, 0.30, 0.65, 0.25, False, False, False),
    SurfaceMaterial(SurfaceId.VELOUR_CUSHION, 0.36, 0.11, 0.85, 0.80, True, False, False),
)


@dataclass(frozen=True)
class JumpLaunchSpec:
    kind: JumpKind
    vx0_mps: float
    vy0_mps: float
    apex_height_m: float
    flight_time_s: float
    horizontal_range_m: float


@dataclass(frozen=True)
class LandingPhysics:
    surface: SurfaceId
    touchdown_vy_mps: float
    touchdown_vx_mps: float
    forelimb_energy_j: float
    hindlimb_energy_j: float
    hindlimb_delay_s: float
    hertzian_peak_n: float
    braking_shear_n: float
    micro_skid_risk: bool
    granular_scatter_active: bool


def get_surface(surface_id: SurfaceId) -> SurfaceMaterial:
    return SURFACE_REGISTRY[int(surface_id)]


def compute_launch(kind: JumpKind, is_crafted_poodle: bool, gait_period_ms: float) -> JumpLaunchSpec:
    if not is_crafted_poodle:
        return JumpLaunchSpec(kind, 0.0, 0.0, 0.0, 0.0, 0.0)
    boost = 1.08 if 100.0 < gait_period_ms <= 310.0 else 1.0
    if kind == JumpKind.STANDING:
        vx0, vy0 = 0.0, 4.35 * boost
    elif kind == JumpKind.STANDARD_FORWARD:
        vx0, vy0 = 4.20 * boost, 4.80 * boost
    else:
        vx0, vy0 = V_REF_MPS * boost, 5.60 * boost
    apex = (vy0 * vy0) / (2.0 * GRAVITY_MPS2)
    flight = (2.0 * vy0) / GRAVITY_MPS2
    return JumpLaunchSpec(kind, vx0, vy0, apex, flight, vx0 * flight)


def compute_landing(
    launch: JumpLaunchSpec,
    surface_id: SurfaceId,
    mass_kg: float,
    gait_period_ms: float,
    pause_or_exit_guard: bool,
) -> LandingPhysics:
    if pause_or_exit_guard or launch.vy0_mps <= 0.0:
        return LandingPhysics(surface_id, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, False, False)
    mat = get_surface(surface_id)
    m = mass_kg if mass_kg > 2.0 else 14.5
    tg = gait_period_ms * 0.001 if gait_period_ms > 100.0 else 0.400
    ke = 0.5 * m * (launch.vy0_mps ** 2)
    stiffness = (0.4 + 0.12 * mat.impedance_rayl_1e6) * (1.0 - 0.55 * mat.modal_damping)
    peak_n = m * GRAVITY_MPS2 + math.sqrt(max(0.0, ke * 650.0 * stiffness))
    shear_n = mat.friction_mu * peak_n * min(1.0, launch.vx0_mps / V_REF_MPS)
    return LandingPhysics(
        surface=surface_id,
        touchdown_vy_mps=launch.vy0_mps,
        touchdown_vx_mps=launch.vx0_mps,
        forelimb_energy_j=FORELIMB_SHARE * ke,
        hindlimb_energy_j=HINDLIMB_SHARE * ke,
        hindlimb_delay_s=tg * (0.115 + 0.085 * (launch.vx0_mps / V_REF_MPS)),
        hertzian_peak_n=peak_n,
        braking_shear_n=shear_n,
        micro_skid_risk=mat.slick and (launch.vx0_mps > 2.5),
        granular_scatter_active=mat.granular,
    )

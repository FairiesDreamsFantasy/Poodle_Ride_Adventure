# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Dict, Optional

FORE_LOAD_SHARE: float = 0.62
HIND_LOAD_SHARE: float = 0.38


class SurfaceId(IntEnum):
    HARDWOOD_OAK = 0
    HARDWOOD_CEDAR = 1
    MARBLE_POLISHED = 2
    TRAVERTINE_STONE = 3
    CERAMIC_TILE = 4
    PORCELAIN_GLAZED = 5
    PLUSH_CARPET = 6
    WOVEN_RUG = 7
    CONCRETE_SMOOTH = 8
    CONCRETE_BRUSHED = 9
    SLATE_DRY = 10
    SLATE_WET = 11
    STEEL_DECK = 12
    ELEVATOR_STEEL = 13
    GLASS_SKY_RAMP = 14
    LINOLEUM_KITCHEN = 15
    SHORT_GRASS = 16
    TALL_MEADOW_GRASS = 17
    PACKED_DIRT = 18
    LOOSE_SOIL = 19
    FINE_GRAVEL = 20
    COARSE_GRAVEL = 21
    DRY_SAND = 22
    WET_SAND = 23
    COBBLESTONE = 24
    BRICK_PAVER = 25
    WOOD_PORCH_HOLLOW = 26
    WOOD_BRIDGE_PLANK = 27
    AUTUMN_LEAVES = 28
    POWDER_SNOW = 29
    ICE_SHEET = 30
    GARDEN_MULCH = 31


@dataclass(frozen=True)
class SurfaceSpec:
    id: SurfaceId
    impedance_mrayl: float
    restitution: float
    friction_mu: float
    granular_factor: float
    hollow_q: float
    modal_freq_hz: float
    is_outdoor: bool


SURFACE_TABLE: Dict[SurfaceId, SurfaceSpec] = {
    s.id: s
    for s in (
        SurfaceSpec(SurfaceId.HARDWOOD_OAK,       2.90, 0.34, 0.56, 0.00, 3.8, 210.0, False),
        SurfaceSpec(SurfaceId.HARDWOOD_CEDAR,     2.15, 0.31, 0.58, 0.00, 4.4, 185.0, False),
        SurfaceSpec(SurfaceId.MARBLE_POLISHED,   15.20, 0.58, 0.22, 0.00, 1.4, 680.0, False),
        SurfaceSpec(SurfaceId.TRAVERTINE_STONE,  11.80, 0.50, 0.44, 0.04, 1.6, 540.0, False),
        SurfaceSpec(SurfaceId.CERAMIC_TILE,      12.40, 0.52, 0.38, 0.00, 1.8, 610.0, False),
        SurfaceSpec(SurfaceId.PORCELAIN_GLAZED,  13.60, 0.55, 0.26, 0.00, 1.7, 660.0, False),
        SurfaceSpec(SurfaceId.PLUSH_CARPET,       0.28, 0.08, 0.88, 0.05, 0.8,  95.0, False),
        SurfaceSpec(SurfaceId.WOVEN_RUG,          0.42, 0.12, 0.82, 0.06, 1.0, 115.0, False),
        SurfaceSpec(SurfaceId.CONCRETE_SMOOTH,    9.60, 0.48, 0.52, 0.02, 1.2, 460.0, False),
        SurfaceSpec(SurfaceId.CONCRETE_BRUSHED,   9.20, 0.44, 0.72, 0.08, 1.2, 430.0, True),
        SurfaceSpec(SurfaceId.SLATE_DRY,         11.10, 0.49, 0.48, 0.02, 1.5, 520.0, True),
        SurfaceSpec(SurfaceId.SLATE_WET,         11.40, 0.46, 0.19, 0.12, 1.5, 560.0, True),
        SurfaceSpec(SurfaceId.STEEL_DECK,        45.60, 0.62, 0.34, 0.00, 6.2, 740.0, False),
        SurfaceSpec(SurfaceId.ELEVATOR_STEEL,    44.80, 0.60, 0.32, 0.00, 5.8, 710.0, False),
        SurfaceSpec(SurfaceId.GLASS_SKY_RAMP,    14.50, 0.64, 0.24, 0.00, 4.9, 820.0, False),
        SurfaceSpec(SurfaceId.LINOLEUM_KITCHEN,   1.85, 0.26, 0.42, 0.00, 1.6, 240.0, False),
        SurfaceSpec(SurfaceId.SHORT_GRASS,        0.55, 0.14, 0.76, 0.18, 0.9, 125.0, True),
        SurfaceSpec(SurfaceId.TALL_MEADOW_GRASS,  0.40, 0.10, 0.80, 0.34, 0.8, 110.0, True),
        SurfaceSpec(SurfaceId.PACKED_DIRT,        1.45, 0.20, 0.68, 0.26, 1.1, 175.0, True),
        SurfaceSpec(SurfaceId.LOOSE_SOIL,         0.72, 0.11, 0.64, 0.58, 0.9, 140.0, True),
        SurfaceSpec(SurfaceId.FINE_GRAVEL,        1.90, 0.18, 0.54, 0.84, 1.1, 390.0, True),
        SurfaceSpec(SurfaceId.COARSE_GRAVEL,      2.60, 0.22, 0.50, 0.96, 1.2, 440.0, True),
        SurfaceSpec(SurfaceId.DRY_SAND,           0.62, 0.07, 0.58, 0.88, 0.7, 160.0, True),
        SurfaceSpec(SurfaceId.WET_SAND,           1.65, 0.15, 0.62, 0.42, 0.9, 205.0, True),
        SurfaceSpec(SurfaceId.COBBLESTONE,       10.40, 0.46, 0.60, 0.10, 1.4, 495.0, True),
        SurfaceSpec(SurfaceId.BRICK_PAVER,        7.80, 0.41, 0.66, 0.08, 1.4, 420.0, True),
        SurfaceSpec(SurfaceId.WOOD_PORCH_HOLLOW,  2.30, 0.33, 0.60, 0.04, 6.4, 155.0, True),
        SurfaceSpec(SurfaceId.WOOD_BRIDGE_PLANK,  2.55, 0.35, 0.62, 0.05, 5.9, 170.0, True),
        SurfaceSpec(SurfaceId.AUTUMN_LEAVES,      0.34, 0.09, 0.46, 0.92, 0.8, 290.0, True),
        SurfaceSpec(SurfaceId.POWDER_SNOW,        0.22, 0.05, 0.36, 0.78, 0.6, 130.0, True),
        SurfaceSpec(SurfaceId.ICE_SHEET,          3.50, 0.54, 0.09, 0.06, 2.6, 790.0, True),
        SurfaceSpec(SurfaceId.GARDEN_MULCH,       0.48, 0.10, 0.70, 0.74, 0.9, 165.0, True),
    )
}


def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


@dataclass(frozen=True)
class LandingInput:
    surface: SurfaceId
    vertical_speed_fps: float
    horizontal_speed_fps: float = 0.0
    poodle_mass_lb: float = 52.0
    rider_mass_lb: float = 68.0
    is_running_jump: bool = False
    is_babylonian_character: bool = False
    gameplay_paused_or_exiting: bool = False


@dataclass
class LandingProfile:
    allowed: bool = False
    cancelled: bool = False
    forelimb_gain: float = 0.0
    hindlimb_gain: float = 0.0
    hindlimb_delay_ms: float = 0.0
    braking_shear_gain: float = 0.0
    granular_scatter_gain: float = 0.0
    granular_burst_count: int = 0
    micro_skid_gain: float = 0.0
    micro_skid_ms: float = 0.0
    modal_center_hz: float = 0.0
    modal_q: float = 1.0
    lowpass_cutoff_hz: float = 1000.0


def reflection_coeff(z_paw: float, z_surface: float) -> float:
    zp = z_paw if z_paw > 0.05 else 1.55
    zs = z_surface if z_surface > 0.05 else 0.05
    return abs((zs - zp) / (zs + zp))


def get_surface(surface: SurfaceId) -> Optional[SurfaceSpec]:
    return SURFACE_TABLE.get(surface)


def synthesize_profile(inp: LandingInput) -> LandingProfile:
    if inp.is_babylonian_character:
        return LandingProfile(allowed=False, cancelled=False)
    if inp.gameplay_paused_or_exiting:
        return LandingProfile(allowed=False, cancelled=True)
    spec = get_surface(inp.surface)
    if spec is None:
        return LandingProfile(allowed=False, cancelled=False)

    v_vert = abs(inp.vertical_speed_fps)
    v_horiz = abs(inp.horizontal_speed_fps)
    mass = _clamp(inp.poodle_mass_lb + inp.rider_mass_lb, 25.0, 320.0)
    impact = _clamp((v_vert / 18.0) * math.sqrt(mass / 120.0), 0.12, 1.35)
    stiff = 0.65 + 0.55 * reflection_coeff(1.55, spec.impedance_mrayl)

    fore = _clamp(impact * FORE_LOAD_SHARE * stiff * 1.30, 0.08, 1.00)
    hind = _clamp(impact * HIND_LOAD_SHARE * stiff * 1.30, 0.05, 0.85)
    delay = _clamp((44.0 if inp.is_running_jump else 72.0) - _clamp(v_horiz * 1.15, 0.0, 28.0), 32.0, 95.0)
    horiz_norm = _clamp(v_horiz / 24.0, 0.0, 1.25)
    shear = _clamp(spec.friction_mu * horiz_norm * impact * 0.72, 0.0, 0.90)

    scatter = spec.granular_factor * (0.55 * impact + 0.45 * horiz_norm)
    scatter_gain = _clamp(scatter, 0.0, 0.95)
    bursts = int(_clamp(round(2.0 + scatter * 9.0), 2.0, 12.0)) if scatter > 0.08 else 0

    skid_gain = 0.0
    skid_ms = 0.0
    if spec.friction_mu < 0.30 and v_horiz > 4.0:
        slip = (0.30 - spec.friction_mu) / 0.30
        skid_gain = _clamp(slip * horiz_norm * 0.85, 0.05, 0.80)
        skid_ms = _clamp(55.0 + slip * v_horiz * 8.5, 55.0, 240.0)

    modal_hz = spec.modal_freq_hz * (0.94 + 0.12 * _clamp(impact, 0.0, 1.0))
    lpf = _clamp(900.0 + spec.impedance_mrayl * 240.0 + spec.granular_factor * 2800.0, 950.0, 11500.0)
    return LandingProfile(
        allowed=True,
        cancelled=False,
        forelimb_gain=fore,
        hindlimb_gain=hind,
        hindlimb_delay_ms=delay,
        braking_shear_gain=shear,
        granular_scatter_gain=scatter_gain,
        granular_burst_count=bursts,
        micro_skid_gain=skid_gain,
        micro_skid_ms=skid_ms,
        modal_center_hz=modal_hz,
        modal_q=spec.hollow_q,
        lowpass_cutoff_hz=lpf,
    )

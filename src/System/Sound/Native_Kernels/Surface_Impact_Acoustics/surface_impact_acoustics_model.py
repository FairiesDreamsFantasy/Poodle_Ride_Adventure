# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Surface Impact Acoustics Reference Model (Python 3)

Analytical verification model for all 32 indoor and outdoor substrates,
acoustic impedance matching, Hertzian contact timing, two-phase quadruped
touchdown, Coulomb micro-skid, and strict Babylonian isolation.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Dict, List, Tuple

HOOF_IMPEDANCE_RAYL: float = 3.28e6
PAW_YOUNGS_MODULUS_PA: float = 4.5e7
PAW_POISSON_RATIO: float = 0.42
GRAVITY_MPS2: float = 9.80665
FORELIMB_SHARE: float = 0.62
HINDLIMB_SHARE: float = 0.38


class SurfaceId(IntEnum):
    MARBLE = 0
    HARDWOOD = 1
    CERAMIC_TILE = 2
    LINOLEUM = 3
    CARPET = 4
    TERRAZZO = 5
    SLATE = 6
    CONCRETE = 7
    BRICK = 8
    GLASS = 9
    METAL_GRATE = 10
    STEEL_DECK = 11
    RUBBER_MAT = 12
    CORK = 13
    BAMBOO = 14
    TATAMI = 15
    GRASS = 16
    GRAVEL = 17
    SAND = 18
    DIRT = 19
    MULCH = 20
    SOIL = 21
    SNOW = 22
    ICE = 23
    COBBLESTONE = 24
    ASPHALT = 25
    WOOD_DECK = 26
    STONE_PAVER = 27
    MUD = 28
    MOSS = 29
    WET_STONE = 30
    SHALLOW_WATER = 31


class CharacterAcousticClass(IntEnum):
    CRAFTED_STANDARD_A = 0
    CRAFTED_STANDARD_AA = 1
    CLASSIC_WHITE = 2
    BABYLONIAN_ISOLATED = 3


@dataclass(frozen=True)
class MaterialProps:
    surface_id: SurfaceId
    name: str
    density_kg_m3: float
    youngs_modulus_pa: float
    poisson_ratio: float
    loss_factor_eta: float
    absorption_1khz: float
    kinetic_friction_mu: float
    grain_diameter_m: float
    fundamental_hz: float
    modal_ratios: Tuple[float, float, float, float]
    indoor: bool
    outdoor: bool
    granular: bool
    low_friction: bool
    hollow_body: bool


MATERIALS: Dict[SurfaceId, MaterialProps] = {
    SurfaceId.MARBLE: MaterialProps(SurfaceId.MARBLE, "marble", 2710.0, 5.5e10, 0.25, 0.0045, 0.01, 0.16, 0.0, 420.0, (1.0, 2.31, 3.74, 5.19), True, False, False, True, False),
    SurfaceId.HARDWOOD: MaterialProps(SurfaceId.HARDWOOD, "hardwood", 740.0, 1.15e10, 0.34, 0.022, 0.08, 0.42, 0.0, 185.0, (1.0, 1.92, 3.18, 4.65), True, False, False, False, True),
    SurfaceId.CERAMIC_TILE: MaterialProps(SurfaceId.CERAMIC_TILE, "ceramic_tile", 2350.0, 6.2e10, 0.22, 0.0055, 0.02, 0.19, 0.0, 510.0, (1.0, 2.18, 3.55, 4.92), True, False, False, True, False),
    SurfaceId.LINOLEUM: MaterialProps(SurfaceId.LINOLEUM, "linoleum", 1250.0, 1.8e9, 0.39, 0.068, 0.06, 0.38, 0.0, 240.0, (1.0, 1.76, 2.84, 4.10), True, False, False, False, False),
    SurfaceId.CARPET: MaterialProps(SurfaceId.CARPET, "carpet", 260.0, 4.2e6, 0.45, 0.340, 0.58, 0.82, 0.0, 92.0, (1.0, 1.54, 2.22, 3.05), True, False, False, False, False),
    SurfaceId.TERRAZZO: MaterialProps(SurfaceId.TERRAZZO, "terrazzo", 2520.0, 4.8e10, 0.23, 0.0065, 0.02, 0.24, 0.0, 390.0, (1.0, 2.27, 3.68, 5.12), True, False, False, True, False),
    SurfaceId.SLATE: MaterialProps(SurfaceId.SLATE, "slate", 2780.0, 6.4e10, 0.24, 0.0072, 0.02, 0.31, 0.0, 365.0, (1.0, 2.22, 3.60, 4.98), True, True, False, False, False),
    SurfaceId.CONCRETE: MaterialProps(SurfaceId.CONCRETE, "concrete", 2400.0, 3.2e10, 0.20, 0.016, 0.03, 0.68, 0.0, 290.0, (1.0, 2.09, 3.41, 4.80), True, True, False, False, False),
    SurfaceId.BRICK: MaterialProps(SurfaceId.BRICK, "brick", 1920.0, 1.7e10, 0.21, 0.024, 0.05, 0.72, 0.0, 310.0, (1.0, 2.04, 3.30, 4.62), True, True, False, False, False),
    SurfaceId.GLASS: MaterialProps(SurfaceId.GLASS, "glass", 2500.0, 7.0e10, 0.22, 0.0018, 0.01, 0.15, 0.0, 640.0, (1.0, 2.41, 3.92, 5.64), True, False, False, True, False),
    SurfaceId.METAL_GRATE: MaterialProps(SurfaceId.METAL_GRATE, "metal_grate", 7850.0, 2.0e11, 0.29, 0.0022, 0.02, 0.56, 0.0, 480.0, (1.0, 2.75, 4.38, 6.14), True, True, False, False, True),
    SurfaceId.STEEL_DECK: MaterialProps(SurfaceId.STEEL_DECK, "steel_deck", 7850.0, 2.05e11, 0.29, 0.0028, 0.02, 0.44, 0.0, 330.0, (1.0, 2.58, 4.11, 5.88), True, True, False, False, True),
    SurfaceId.RUBBER_MAT: MaterialProps(SurfaceId.RUBBER_MAT, "rubber_mat", 1140.0, 1.8e7, 0.48, 0.210, 0.28, 0.92, 0.0, 115.0, (1.0, 1.61, 2.38, 3.24), True, False, False, False, False),
    SurfaceId.CORK: MaterialProps(SurfaceId.CORK, "cork", 240.0, 2.5e7, 0.08, 0.165, 0.34, 0.62, 0.0, 148.0, (1.0, 1.68, 2.52, 3.46), True, False, False, False, False),
    SurfaceId.BAMBOO: MaterialProps(SurfaceId.BAMBOO, "bamboo", 680.0, 1.5e10, 0.32, 0.019, 0.07, 0.39, 0.0, 225.0, (1.0, 1.98, 3.27, 4.74), True, False, False, False, True),
    SurfaceId.TATAMI: MaterialProps(SurfaceId.TATAMI, "tatami", 320.0, 1.4e7, 0.36, 0.245, 0.46, 0.64, 0.0, 112.0, (1.0, 1.59, 2.33, 3.19), True, False, False, False, False),
    SurfaceId.GRASS: MaterialProps(SurfaceId.GRASS, "grass", 420.0, 8.5e6, 0.40, 0.310, 0.62, 0.74, 0.002, 98.0, (1.0, 1.52, 2.18, 2.94), False, True, False, False, False),
    SurfaceId.GRAVEL: MaterialProps(SurfaceId.GRAVEL, "gravel", 1680.0, 2.4e8, 0.28, 0.145, 0.36, 0.61, 0.014, 260.0, (1.0, 1.88, 2.96, 4.21), False, True, True, False, False),
    SurfaceId.SAND: MaterialProps(SurfaceId.SAND, "sand", 1580.0, 6.5e7, 0.31, 0.260, 0.48, 0.54, 0.0005, 134.0, (1.0, 1.64, 2.42, 3.31), False, True, True, False, False),
    SurfaceId.DIRT: MaterialProps(SurfaceId.DIRT, "dirt", 1480.0, 9.2e7, 0.32, 0.215, 0.42, 0.66, 0.0012, 152.0, (1.0, 1.70, 2.55, 3.58), False, True, True, False, False),
    SurfaceId.MULCH: MaterialProps(SurfaceId.MULCH, "mulch", 460.0, 1.2e7, 0.35, 0.295, 0.56, 0.69, 0.022, 126.0, (1.0, 1.63, 2.44, 3.37), False, True, True, False, False),
    SurfaceId.SOIL: MaterialProps(SurfaceId.SOIL, "soil", 1360.0, 5.4e7, 0.34, 0.255, 0.49, 0.71, 0.0008, 130.0, (1.0, 1.66, 2.48, 3.41), False, True, True, False, False),
    SurfaceId.SNOW: MaterialProps(SurfaceId.SNOW, "snow", 310.0, 5.2e6, 0.26, 0.380, 0.78, 0.22, 0.0018, 86.0, (1.0, 1.48, 2.11, 2.86), False, True, True, True, False),
    SurfaceId.ICE: MaterialProps(SurfaceId.ICE, "ice", 917.0, 9.1e9, 0.33, 0.0095, 0.03, 0.07, 0.0, 445.0, (1.0, 2.34, 3.81, 5.33), False, True, False, True, False),
    SurfaceId.COBBLESTONE: MaterialProps(SurfaceId.COBBLESTONE, "cobblestone", 2580.0, 4.4e10, 0.24, 0.011, 0.04, 0.64, 0.0, 340.0, (1.0, 2.14, 3.49, 4.86), False, True, False, False, False),
    SurfaceId.ASPHALT: MaterialProps(SurfaceId.ASPHALT, "asphalt", 2320.0, 1.1e10, 0.30, 0.042, 0.06, 0.78, 0.0, 245.0, (1.0, 1.95, 3.12, 4.44), False, True, False, False, False),
    SurfaceId.WOOD_DECK: MaterialProps(SurfaceId.WOOD_DECK, "wood_deck", 620.0, 9.8e9, 0.35, 0.028, 0.11, 0.51, 0.0, 162.0, (1.0, 1.86, 3.04, 4.42), False, True, False, False, True),
    SurfaceId.STONE_PAVER: MaterialProps(SurfaceId.STONE_PAVER, "stone_paver", 2480.0, 3.9e10, 0.23, 0.013, 0.04, 0.67, 0.0, 355.0, (1.0, 2.16, 3.52, 4.91), False, True, False, False, False),
    SurfaceId.MUD: MaterialProps(SurfaceId.MUD, "mud", 1720.0, 3.1e6, 0.46, 0.420, 0.54, 0.29, 0.0002, 82.0, (1.0, 1.44, 2.02, 2.74), False, True, False, True, False),
    SurfaceId.MOSS: MaterialProps(SurfaceId.MOSS, "moss", 290.0, 3.6e6, 0.41, 0.360, 0.72, 0.58, 0.0, 88.0, (1.0, 1.49, 2.14, 2.89), False, True, False, False, False),
    SurfaceId.WET_STONE: MaterialProps(SurfaceId.WET_STONE, "wet_stone", 2640.0, 5.1e10, 0.24, 0.0085, 0.02, 0.21, 0.0, 385.0, (1.0, 2.24, 3.64, 5.06), False, True, False, True, False),
    SurfaceId.SHALLOW_WATER: MaterialProps(SurfaceId.SHALLOW_WATER, "shallow_water", 998.0, 2.2e9, 0.49, 0.480, 0.12, 0.18, 0.0, 210.0, (1.0, 1.72, 2.68, 3.85), False, True, False, True, False),
}


@dataclass(frozen=True)
class ModalVoice:
    freq_hz: float
    decay_s: float
    gain: float
    q_factor: float


@dataclass(frozen=True)
class LimbPhase:
    onset_delay_s: float
    peak_force_n: float
    hertz_contact_s: float
    energy_joules: float
    transient_gain: float
    transient_cutoff_hz: float
    modes: Tuple[ModalVoice, ...]


@dataclass(frozen=True)
class LandingPlan:
    valid: bool
    babylonian_blocked: bool
    surface_id: SurfaceId
    longitudinal_speed_mps: float
    acoustic_impedance_rayl: float
    transmission_coeff: float
    forelimb: LimbPhase
    hindlimb: LimbPhase
    skid_active: bool
    skid_duration_s: float


def _clamp(val: float, lo: float, hi: float) -> float:
    if not math.isfinite(val):
        return lo
    return max(lo, min(hi, val))


def longitudinal_speed(mat: MaterialProps) -> float:
    nu = _clamp(mat.poisson_ratio, 0.0, 0.495)
    factor = (1.0 - nu) / ((1.0 + nu) * (1.0 - 2.0 * nu))
    return _clamp(math.sqrt(mat.youngs_modulus_pa * factor / mat.density_kg_m3), 45.0, 6800.0)


def impedance_transmission(z1: float, z2: float) -> float:
    if not (math.isfinite(z1) and math.isfinite(z2)) or z1 <= 0.0 or z2 <= 0.0:
        return 0.0
    s = z1 + z2
    return _clamp((4.0 * z1 * z2) / (s * s), 0.0, 1.0)


def effective_modulus(e_surface: float, nu_surface: float) -> float:
    es = _clamp(e_surface, 1.0e5, 5.0e11)
    nus = _clamp(nu_surface, 0.0, 0.495)
    inv = ((1.0 - PAW_POISSON_RATIO ** 2) / PAW_YOUNGS_MODULUS_PA) + ((1.0 - nus ** 2) / es)
    return PAW_YOUNGS_MODULUS_PA if inv <= 1.0e-15 else 1.0 / inv


def hertz_contact_time(mass_kg: float, v_vert: float, radius_m: float, e_star: float) -> float:
    m = _clamp(mass_kg, 2.0, 250.0)
    v = _clamp(abs(v_vert), 0.15, 20.0)
    r = _clamp(radius_m, 0.015, 0.12)
    e = _clamp(e_star, 1.0e5, 1.0e11)
    return _clamp(2.87 * (((m * m) / (r * e * e * v)) ** 0.2), 0.0015, 0.045)


def solve_landing(
    surface_id: SurfaceId,
    character_class: CharacterAcousticClass,
    total_mass_kg: float,
    v_vert_mps: float,
    v_horiz_mps: float,
    paw_radius_m: float = 0.036,
    wetness: float = 0.0,
) -> LandingPlan:
    empty_phase = LimbPhase(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, ())
    if character_class == CharacterAcousticClass.BABYLONIAN_ISOLATED:
        return LandingPlan(False, True, surface_id, 0.0, 0.0, 0.0, empty_phase, empty_phase, False, 0.0)

    mat = MATERIALS[surface_id]
    mass = _clamp(total_mass_kg, 8.0, 180.0)
    vv = _clamp(abs(v_vert_mps), 0.25, 14.0)
    vh = _clamp(abs(v_horiz_mps), 0.0, 16.0)
    wet = _clamp(wetness, 0.0, 1.0)

    c_long = longitudinal_speed(mat)
    z_surf = mat.density_kg_m3 * c_long
    trans = impedance_transmission(HOOF_IMPEDANCE_RAYL, z_surf)
    e_star = effective_modulus(mat.youngs_modulus_pa, mat.poisson_ratio)

    speed_factor = _clamp(1.0 - (vh / 18.0), 0.35, 1.0)
    hind_delay = _clamp(0.032 + 0.056 * speed_factor, 0.032, 0.088)

    def build_phase(limb_mass: float, v: float, delay: float) -> LimbPhase:
        tau = hertz_contact_time(limb_mass, v, paw_radius_m, e_star)
        energy = 0.5 * limb_mass * v * v
        peak_force = (math.pi * limb_mass * v) / (2.0 * tau)
        hardness = _clamp(math.log10(mat.youngs_modulus_pa / 1.0e6) / 5.5, 0.08, 1.0)
        t_gain = _clamp(math.sqrt(energy / 180.0) * (0.35 + 0.65 * trans), 0.05, 1.0)
        cutoff = _clamp((0.65 / tau) * (0.65 + 1.15 * hardness) * (1.0 - 0.18 * wet), 240.0, 9200.0)
        modes: List[ModalVoice] = []
        for idx, ratio in enumerate(mat.modal_ratios):
            f_hz = _clamp(mat.fundamental_hz * ratio * (1.0 - 0.04 * wet), 48.0, 11500.0)
            eta = _clamp(mat.loss_factor_eta * (1.0 + 0.35 * idx + 0.25 * wet), 0.0015, 0.75)
            weight = (1.0 / (1.0 + 0.55 * idx)) * (1.0 - 0.55 * mat.absorption_1khz)
            if mat.hollow_body and idx == 0:
                weight *= 1.32
            modes.append(ModalVoice(f_hz, _clamp(2.2 / (f_hz * eta), 0.012, 0.68), _clamp(t_gain * weight * 0.62, 0.005, 0.85), _clamp(1.0 / eta, 1.4, 320.0)))
        return LimbPhase(delay, peak_force, tau, energy, t_gain, cutoff, tuple(modes))

    mu_eff = _clamp(mat.kinetic_friction_mu * (1.0 - 0.38 * wet), 0.04, 0.98)
    skid_active = vh >= 1.4 and (mu_eff < 0.34 or mat.low_friction)
    skid_duration = _clamp((vh * 0.28) / (mu_eff * GRAVITY_MPS2 + 0.5), 0.035, 0.42) if skid_active else 0.0

    return LandingPlan(
        valid=True,
        babylonian_blocked=False,
        surface_id=surface_id,
        longitudinal_speed_mps=c_long,
        acoustic_impedance_rayl=z_surf,
        transmission_coeff=trans,
        forelimb=build_phase(mass * FORELIMB_SHARE, vv, 0.0),
        hindlimb=build_phase(mass * HINDLIMB_SHARE, vv * 0.92, hind_delay),
        skid_active=skid_active,
        skid_duration_s=skid_duration,
    )

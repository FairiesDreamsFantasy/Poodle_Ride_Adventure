# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (Python 3)."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Optional

GRAVITY_FT_S2 = 32.1740485564
FT_TO_METERS = 0.3048
FORELIMB_LOAD_FRACTION = 0.62
HINDLIMB_LOAD_FRACTION = 0.38
STD_A_GALLOP_PERIOD_MS = 400.0
STD_AA_GALLOP_PERIOD_MS = 300.0


class PoodleLineage(IntEnum):
    ABIGAY_ROSE_KONE = 0
    ANNINNE_AMELIA = 1
    DYMOND_DAISY = 2
    ABIGAIL_MARIGOLD = 3
    CLASSIC_WHITE = 4
    BABYLONIAN_OLGA_OLIVIA = 90
    BABYLONIAN_PRISCILLA = 91


class GaitMode(IntEnum):
    IDLE = 0
    VERY_SLOW_WALK_NYHABINGHI = 1
    SLOW_WALK_NYHABINGHI = 2
    WALK = 3
    TROT = 4
    CANTER = 5
    GALLOP = 6


class JumpKind(IntEnum):
    NONE = 0
    STANDING = 1
    FORWARD = 2
    RUNNING = 3


@dataclass(frozen=True)
class GaitMetrics:
    cycle_period_ms: float
    speed_ft_s: float
    stride_length_ft: float
    poodle_y_offset_ft: float
    rider_y_offset_ft: float
    head_y_offset_ft: float
    phase_0_to_1: float
    beat_index: int
    step_unit_0_to_15: int
    footfall_triggered: bool


@dataclass(frozen=True)
class LandingTelemetry:
    touchdown_vz_ft_s: float
    forelimb_impulse_ns: float
    hindlimb_impulse_ns: float
    landing_kinetic_j: float


def is_babylonian(lineage: PoodleLineage) -> bool:
    return lineage in (PoodleLineage.BABYLONIAN_OLGA_OLIVIA, PoodleLineage.BABYLONIAN_PRISCILLA)


def gallop_period_ms(lineage: PoodleLineage) -> float:
    if is_babylonian(lineage):
        return 0.0
    return STD_AA_GALLOP_PERIOD_MS if lineage == PoodleLineage.ABIGAIL_MARIGOLD else STD_A_GALLOP_PERIOD_MS


def compute_apex_ft(vz0_ft_s: float) -> float:
    return (vz0_ft_s * vz0_ft_s) / (2.0 * GRAVITY_FT_S2) if (math.isfinite(vz0_ft_s) and vz0_ft_s > 0.0) else 0.0


def compute_flight_time_sec(vz0_ft_s: float) -> float:
    return (2.0 * vz0_ft_s) / GRAVITY_FT_S2 if (math.isfinite(vz0_ft_s) and vz0_ft_s > 0.0) else 0.0


def _beat_for_phase(mode: GaitMode, phase: float) -> int:
    if mode in (GaitMode.GALLOP, GaitMode.CANTER):
        return 1 if phase < 0.28 else (2 if phase < 0.60 else 3)
    return min(4, int(phase * 4.0) + 1)


def evaluate_gait(lineage: PoodleLineage, mode: GaitMode, elapsed_ms: float,
                  prev_elapsed_ms: float, rider_lean_ratio: float) -> Optional[GaitMetrics]:
    if is_babylonian(lineage):
        return None
    periods = {
        GaitMode.IDLE: 1000.0,
        GaitMode.VERY_SLOW_WALK_NYHABINGHI: 1200.0,
        GaitMode.SLOW_WALK_NYHABINGHI: 900.0,
        GaitMode.WALK: 680.0,
        GaitMode.TROT: 520.0,
        GaitMode.CANTER: 450.0,
        GaitMode.GALLOP: gallop_period_ms(lineage),
    }
    scale = 1.12 if lineage == PoodleLineage.ABIGAIL_MARIGOLD else 1.0
    speeds = {
        GaitMode.IDLE: 0.0,
        GaitMode.VERY_SLOW_WALK_NYHABINGHI: 2.4 * scale,
        GaitMode.SLOW_WALK_NYHABINGHI: 4.2 * scale,
        GaitMode.WALK: 7.5 * scale,
        GaitMode.TROT: 12.0 * scale,
        GaitMode.CANTER: 17.5 * scale,
        GaitMode.GALLOP: 24.0 * scale,
    }
    amps = {
        GaitMode.IDLE: 0.02,
        GaitMode.VERY_SLOW_WALK_NYHABINGHI: 0.06,
        GaitMode.SLOW_WALK_NYHABINGHI: 0.09,
        GaitMode.WALK: 0.14,
        GaitMode.TROT: 0.24,
        GaitMode.CANTER: 0.34,
        GaitMode.GALLOP: 0.46,
    }
    period = periods[mode]
    t_now = max(0.0, elapsed_ms if math.isfinite(elapsed_ms) else 0.0)
    t_prev = max(0.0, prev_elapsed_ms if math.isfinite(prev_elapsed_ms) else 0.0)
    phase = (t_now % period) / period
    prev_phase = (t_prev % period) / period
    poodle_y = amps[mode] * math.sin(2.0 * math.pi * phase)
    lean = max(0.0, min(1.0, rider_lean_ratio if math.isfinite(rider_lean_ratio) else 0.0))
    beat_now = _beat_for_phase(mode, phase)
    beat_prev = _beat_for_phase(mode, prev_phase)
    step_unit = max(0, min(15, int(math.floor(phase * 16.0))))
    return GaitMetrics(
        cycle_period_ms=period,
        speed_ft_s=speeds[mode],
        stride_length_ft=speeds[mode] * period / 1000.0,
        poodle_y_offset_ft=poodle_y,
        rider_y_offset_ft=poodle_y - 0.38 * lean,
        head_y_offset_ft=poodle_y,
        phase_0_to_1=phase,
        beat_index=beat_now,
        step_unit_0_to_15=step_unit,
        footfall_triggered=(mode != GaitMode.IDLE) and (beat_now != beat_prev or phase < prev_phase),
    )


class QuadrupedBallisticBody:
    def __init__(self, lineage: PoodleLineage, mass_kg: float, x_ft: float, y_ft: float) -> None:
        self.lineage = lineage
        self.mass_kg = max(12.0, min(180.0, mass_kg))
        self.x_ft = x_ft
        self.y_ft = y_ft
        self.z_ft = 0.0
        self.vx_ft_s = 0.0
        self.vy_ft_s = 0.0
        self.vz_ft_s = 0.0
        self.airborne = False
        self.jump_kind = JumpKind.NONE
        self.peak_alt_ft = 0.0

    def launch(self, kind: JumpKind, heading_rad: float, ground_speed_ft_s: float, boost: float = 0.0) -> bool:
        if is_babylonian(self.lineage) or kind == JumpKind.NONE:
            return False
        spd = max(0.0, min(48.0, ground_speed_ft_s))
        if kind == JumpKind.STANDING:
            base_vz, mult = 15.2, 0.0
        elif kind == JumpKind.FORWARD:
            base_vz, mult, spd = 16.4, 1.05, max(spd, 6.0)
        else:
            base_vz, mult, spd = 19.6, 1.18, max(spd, 14.0)
        vz0 = max(6.0, min(38.0, base_vz + boost))
        vh = spd * mult
        self.jump_kind = kind
        self.airborne = True
        self.z_ft = 0.0
        self.vx_ft_s = vh * math.cos(heading_rad)
        self.vy_ft_s = vh * math.sin(heading_rad)
        self.vz_ft_s = vz0
        self.peak_alt_ft = compute_apex_ft(vz0)
        return True

    def step(self, dt_sec: float) -> Optional[LandingTelemetry]:
        if is_babylonian(self.lineage) or not self.airborne:
            return None
        dt = max(0.0, min(0.1, dt_sec))
        if dt <= 0.0:
            return None
        drag = math.exp(-0.018 * dt)
        nvx, nvy, nvz = self.vx_ft_s * drag, self.vy_ft_s * drag, self.vz_ft_s - GRAVITY_FT_S2 * dt
        avx, avy, avz = 0.5 * (self.vx_ft_s + nvx), 0.5 * (self.vy_ft_s + nvy), 0.5 * (self.vz_ft_s + nvz)
        nz = self.z_ft + avz * dt
        self.peak_alt_ft = max(self.peak_alt_ft, nz)
        if nz <= 0.0 and self.vz_ft_s <= 0.0:
            frac = max(0.0, min(1.0, self.z_ft / (self.z_ft - nz))) if (self.z_ft > 0.0 and (self.z_ft - nz) > 1e-9) else 1.0
            sub_dt = dt * frac
            self.x_ft += avx * sub_dt
            self.y_ft += avy * sub_dt
            self.z_ft = 0.0
            imp_ft_s = abs(self.vz_ft_s - GRAVITY_FT_S2 * sub_dt)
            imp_m_s = imp_ft_s * FT_TO_METERS
            total_imp = self.mass_kg * imp_m_s
            self.vz_ft_s = 0.0
            self.airborne = False
            self.jump_kind = JumpKind.NONE
            return LandingTelemetry(imp_ft_s, total_imp * FORELIMB_LOAD_FRACTION,
                                    total_imp * HINDLIMB_LOAD_FRACTION, 0.5 * self.mass_kg * imp_m_s * imp_m_s)
        self.x_ft += avx * dt
        self.y_ft += avy * dt
        self.z_ft = nz
        self.vx_ft_s, self.vy_ft_s, self.vz_ft_s = nvx, nvy, nvz
        return None

    def cancel_on_pause_or_exit(self) -> None:
        self.airborne = False
        self.jump_kind = JumpKind.NONE
        self.z_ft = self.vx_ft_s = self.vy_ft_s = self.vz_ft_s = 0.0

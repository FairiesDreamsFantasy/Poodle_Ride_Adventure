# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

ABIGAY_BARK_MAIN_GAIN: float = 0.5125
ABIGAY_BARK_BASELINE: float = 0.5000
ABIGAY_PETTING_GAIN: float = 1.040
ABIGAY_GALLOP_PERIOD_MS: float = 400.0
ABIGAY_ECHO_PRIMARY_MS: float = 150.0
ABIGAY_ECHO_SECONDARY_MS: float = 300.0
ABIGAY_DRY_NOSE_ROUGHNESS: float = 0.140


class AbigayGaitMode(IntEnum):
    IDLE = 0
    NYHABINGHI_VERY_SLOW = 1
    NYHABINGHI_SLOW = 2
    GALLOP_123 = 3
    JUMP_ARC = 4


@dataclass
class AbigayBiomechanicsState:
    phase_norm: float = 0.0
    poodle_y_offset: float = 0.0
    rider_lean_y_offset: float = 0.0
    head_y_offset: float = 0.0
    nose_mirror_radiance: float = 1.0
    beat_123: int = 1
    dry_nose_verified: bool = True

    def head_stability_ok(self, epsilon: float = 1e-9) -> bool:
        return abs(self.head_y_offset - self.poodle_y_offset) <= epsilon


def dry_nose_mirror_brdf(cos_half_angle: float, roughness: float = ABIGAY_DRY_NOSE_ROUGHNESS) -> float:
    ndh = max(0.0, min(1.0, cos_half_angle))
    alpha = roughness * roughness
    a2 = alpha * alpha
    denom = (ndh * ndh) * (a2 - 1.0) + 1.0
    ndf = a2 / (math.pi * denom * denom)
    fresnel = 0.042 + 0.958 * ((1.0 - ndh) ** 5)
    return (ndf * fresnel) / (1.0 + ndf * 0.08)


def nyhabinghi_rhythm_pulse(phase_norm: float, very_slow: bool) -> float:
    p = phase_norm % 1.0
    sigma = 0.085 if very_slow else 0.065
    two_var = 2.0 * sigma * sigma
    e1 = math.exp(-((p * p) / two_var))
    e2 = 0.72 * math.exp(-(((p - 0.3125) ** 2) / two_var))
    e3 = 0.90 * math.exp(-(((p - 0.6250) ** 2) / two_var))
    return max(0.0, min(1.0, e1 + e2 + e3))


def step_abigay_kinetics(
    state: AbigayBiomechanicsState,
    mode: AbigayGaitMode,
    dt_ms: float,
    rider_lean_y_offset: float,
    cos_half_angle: float,
) -> AbigayBiomechanicsState:
    period = {
        AbigayGaitMode.GALLOP_123: ABIGAY_GALLOP_PERIOD_MS,
        AbigayGaitMode.NYHABINGHI_SLOW: 820.0,
        AbigayGaitMode.NYHABINGHI_VERY_SLOW: 1180.0,
        AbigayGaitMode.JUMP_ARC: 400.0,
        AbigayGaitMode.IDLE: 1600.0,
    }[mode]

    phase = (state.phase_norm + max(0.0, dt_ms) / period) % 1.0
    beat = 3 if phase >= (2.0 / 3.0) else (2 if phase >= (1.0 / 3.0) else 1)

    if mode == AbigayGaitMode.GALLOP_123:
        poodle_y = 3.25 * (
            0.68 * math.sin(2.0 * math.pi * phase)
            + 0.32 * math.sin(6.0 * math.pi * phase - 0.25)
        )
    elif mode == AbigayGaitMode.NYHABINGHI_SLOW:
        poodle_y = 1.75 * nyhabinghi_rhythm_pulse(phase, False)
    elif mode == AbigayGaitMode.NYHABINGHI_VERY_SLOW:
        poodle_y = 1.15 * nyhabinghi_rhythm_pulse(phase, True)
    elif mode == AbigayGaitMode.JUMP_ARC:
        poodle_y = 5.0 * math.sin(math.pi * phase)
    else:
        poodle_y = 0.45 * math.sin(2.0 * math.pi * phase)

    state.phase_norm = phase
    state.rider_lean_y_offset = rider_lean_y_offset
    state.poodle_y_offset = poodle_y
    state.head_y_offset = poodle_y
    state.beat_123 = beat
    state.nose_mirror_radiance = dry_nose_mirror_brdf(cos_half_angle)
    state.dry_nose_verified = True
    return state

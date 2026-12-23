# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math

ANNINNE_TAIL_STANCE_DEG: float = 45.0
ANNINNE_PETTING_GAIN: float = 1.040
ANNINNE_GALLOP_PERIOD_MS: float = 400.0
ANNINNE_ECHO_PRIMARY_MS: float = 120.0
ANNINNE_ECHO_SECONDARY_MS: float = 250.0
ANNINNE_PAW_PAD_RGB: int = 0xB83A14
ANNINNE_SHINY_TAN_RGB: int = 0xD2A072


@dataclass
class AnninneCraftState:
    phase_norm: float = 0.0
    poodle_y_offset: float = 0.0
    rider_lean_y_offset: float = 0.0
    head_y_offset: float = 0.0
    tail_angle_deg: float = ANNINNE_TAIL_STANCE_DEG
    wavy_hair_displacement: float = 0.0
    skin_tan_specular: float = 0.65
    nose_mirror_radiance: float = 1.0
    beat_123: int = 1
    horizontal_diamond_charm: bool = True
    dark_red_orange_paw_pads: bool = True

    def verify_craft(self, eps: float = 1e-9) -> bool:
        return (
            abs(self.head_y_offset - self.poodle_y_offset) <= eps
            and abs(self.tail_angle_deg - ANNINNE_TAIL_STANCE_DEG) <= eps
            and self.horizontal_diamond_charm
            and self.dark_red_orange_paw_pads
        )


def wavy_hair_harmonic(strand_u: float, phase_rad: float, wind_velocity: float) -> float:
    u = max(0.0, min(1.0, strand_u))
    env = u * u * (1.25 - 0.25 * u)
    h1 = math.sin(5.0 * math.pi * u - phase_rad)
    h2 = 0.48 * math.sin(10.0 * math.pi * u - 1.4 * phase_rad + 0.35)
    h3 = 0.22 * math.cos(15.0 * math.pi * u - 2.1 * phase_rad)
    return env * (0.45 + 0.12 * abs(wind_velocity)) * (h1 + h2 + h3)


def step_anninne_craft(
    st: AnninneCraftState,
    dt_ms: float,
    rider_lean_y: float,
    wind_velocity: float,
    cos_view_angle: float,
    galloping: bool,
) -> AnninneCraftState:
    period = ANNINNE_GALLOP_PERIOD_MS if galloping else 1200.0
    phase = (st.phase_norm + max(0.0, dt_ms) / period) % 1.0
    beat = 3 if phase >= (2.0 / 3.0) else (2 if phase >= (1.0 / 3.0) else 1)
    phase_rad = 2.0 * math.pi * phase
    poodle_y = (
        3.15 * (0.70 * math.sin(phase_rad) + 0.30 * math.sin(3.0 * phase_rad))
        if galloping
        else 0.42 * math.sin(phase_rad)
    )
    ndh = max(0.0, min(1.0, cos_view_angle))

    st.phase_norm = phase
    st.rider_lean_y_offset = rider_lean_y
    st.poodle_y_offset = poodle_y
    st.head_y_offset = poodle_y
    st.tail_angle_deg = ANNINNE_TAIL_STANCE_DEG
    st.wavy_hair_displacement = wavy_hair_harmonic(0.75, phase_rad, wind_velocity)
    st.skin_tan_specular = 0.28 + 0.62 * (ndh ** 12)
    st.nose_mirror_radiance = 0.045 + 0.955 * (ndh ** 28)
    st.beat_123 = beat
    return st

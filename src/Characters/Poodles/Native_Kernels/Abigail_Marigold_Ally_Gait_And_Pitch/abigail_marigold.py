# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math

ABIGAIL_PETTING_GAIN: float = 1.050
ABIGAIL_GALLOP_PERIOD_MS: float = 300.0
ABIGAIL_ECHO_PRIMARY_MS: float = 150.0
ABIGAIL_ECHO_SECONDARY_MS: float = 300.0
ABIGAIL_SLENDER_HEAD_ASPECT: float = 0.72
ABIGAIL_BARK_PITCH_HZ: float = 715.0


@dataclass
class AbigailState:
    phase_norm: float = 0.0
    poodle_y_offset: float = 0.0
    head_y_offset: float = 0.0
    coat_shading: float = 0.88
    nose_mirror_radiance: float = 1.0
    beat_123: int = 1

    def head_stability_ok(self, eps: float = 1e-9) -> bool:
        return abs(self.head_y_offset - self.poodle_y_offset) <= eps


def step_abigail(
    st: AbigailState,
    dt_ms: float,
    rider_lean_y: float,
    light_dot_n: float,
    cos_view_angle: float,
    galloping: bool,
) -> AbigailState:
    _ = rider_lean_y
    period = ABIGAIL_GALLOP_PERIOD_MS if galloping else 1120.0
    phase = (st.phase_norm + max(0.0, dt_ms) / period) % 1.0
    beat = 3 if phase >= (2.0 / 3.0) else (2 if phase >= (1.0 / 3.0) else 1)
    poodle_y = (
        3.05 * (0.65 * math.sin(2.0 * math.pi * phase) + 0.35 * math.sin(6.0 * math.pi * phase - 0.15))
        if galloping
        else 0.40 * math.sin(2.0 * math.pi * phase)
    )
    nl = max(0.0, min(1.0, light_dot_n))
    ndh = max(0.0, min(1.0, cos_view_angle))

    st.phase_norm = phase
    st.poodle_y_offset = poodle_y
    st.head_y_offset = poodle_y
    st.beat_123 = beat
    st.coat_shading = max(0.18, min(1.0, 0.874 * ((0.5 * nl + 0.5) ** 2)))
    st.nose_mirror_radiance = 0.044 + 0.956 * (ndh ** 28)
    return st

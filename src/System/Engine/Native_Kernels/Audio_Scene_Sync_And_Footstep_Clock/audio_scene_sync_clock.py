# SPDX-License-Identifier: GPL-3.0-or-later
"""Audio-visual footstep clock, 62%/38% landing scheduler, and pause token guard."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

ABIGAY_ELEGANT_BARK_YIP_GAIN = 0.5125
PETTING_GAIN_STD_A = 1.040
PETTING_GAIN_ABIGAIL = 1.050


@dataclass(frozen=True)
class ScheduledAudioTrigger:
    beat_index: int
    surface_id: int
    token: int
    audio_time_sec: float
    gain: float
    pitch_ratio: float
    forelimb_share: float = 0.62
    hindlimb_share: float = 0.38


class FootstepAudioClock:
    def __init__(self, poodle_id: int) -> None:
        if poodle_id in (90, 91):
            raise ValueError("Babylonian characters are strictly isolated from crafted audio clocks.")
        self.poodle_id = poodle_id
        self.token = 1
        self.paused = False

    def set_paused(self, paused: bool) -> None:
        self.paused = bool(paused)
        if self.paused:
            self.token += 1

    def build_landing(self, expected_token: int, surface_id: int, impact_vz: float, now_sec: float) -> Optional[ScheduledAudioTrigger]:
        if self.paused or self.token != expected_token:
            return None
        speed = abs(impact_vz)
        gain = max(0.22, min(1.0, speed / 18.0))
        pitch = 0.92 + 0.16 * min(1.0, speed / 22.0)
        return ScheduledAudioTrigger(0, surface_id, expected_token, now_sec + 0.002, gain, pitch)


def petting_gain_for_poodle(poodle_id: int) -> float:
    if poodle_id == 4:
        return PETTING_GAIN_ABIGAIL
    if poodle_id in (1, 2, 3, 5):
        return PETTING_GAIN_STD_A
    return 0.0

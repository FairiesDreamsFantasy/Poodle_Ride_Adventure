# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (Python 3)."""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum
from typing import Sequence, Tuple

BUS_COUNT = 5
CEILING_DBFS = -1.0
ABIGAY_YIP_GAIN = 0.5125
PETTING_GAIN_PRIMARY = 1.040
PETTING_GAIN_ABIGAIL = 1.050


class BusId(IntEnum):
    TTS_SPEECH = 0
    CRAFTED_VOCAL = 1
    FOLEY_LANDING = 2
    AMBIENT_REVERB = 3
    BABYLONIAN_RAW = 4


@dataclass(frozen=True)
class MixFrameReport:
    bus_input_rms: Tuple[float, ...]
    bus_gain_out: Tuple[float, ...]
    crafted_reverb_send: float
    babylonian_reverb_send: float
    summed_peak_linear: float
    limiter_gain_reduction_db: float
    momentary_lufs: float
    crest_factor_db: float
    babylonian_isolated: bool


class HeadroomDynamicsEngine:
    """True-peak soft-knee limiter, multi-bus ducking, LUFS & Babylonian isolation."""

    def __init__(
        self,
        threshold_db: float = -3.0,
        ceiling_db: float = CEILING_DBFS,
        ratio: float = 12.0,
        knee_width_db: float = 4.0,
        attack_ms: float = 0.5,
        release_ms: float = 65.0,
        sample_rate_hz: float = 48000.0,
    ) -> None:
        self._threshold_db = threshold_db
        self._ceiling_db = ceiling_db
        self._ratio = max(1.0, ratio)
        self._knee_width_db = max(0.0, knee_width_db)
        self._attack_ms = max(0.05, attack_ms)
        self._release_ms = max(1.0, release_ms)
        self._sample_rate_hz = 48000.0 if sample_rate_hz < 8000.0 else sample_rate_hz
        self._env_linear = 0.0

    @staticmethod
    def linear_to_db(linear: float) -> float:
        mag = abs(linear)
        return -240.0 if mag < 1e-12 else 20.0 * math.log10(mag)

    @staticmethod
    def db_to_linear(db: float) -> float:
        return 0.0 if db <= -240.0 else math.pow(10.0, db / 20.0)

    @staticmethod
    def soft_knee_gain_db(input_db: float, threshold_db: float, ratio: float, knee_width_db: float) -> float:
        safe_ratio = max(1.0, ratio)
        safe_knee = max(0.0, knee_width_db)
        overshoot = input_db - threshold_db
        half_knee = 0.5 * safe_knee
        if 2.0 * overshoot <= -safe_knee:
            return 0.0
        if 2.0 * abs(overshoot) < safe_knee and safe_knee > 1e-9:
            term = overshoot + half_knee
            return ((1.0 / safe_ratio) - 1.0) * (term * term) / (2.0 * safe_knee)
        return (threshold_db + overshoot / safe_ratio) - input_db

    def process_sample(self, sample: float) -> float:
        abs_in = abs(sample)
        a_coeff = math.exp(-1000.0 / (self._attack_ms * self._sample_rate_hz))
        r_coeff = math.exp(-1000.0 / (self._release_ms * self._sample_rate_hz))
        if abs_in > self._env_linear:
            self._env_linear = a_coeff * self._env_linear + (1.0 - a_coeff) * abs_in
        else:
            self._env_linear = r_coeff * self._env_linear + (1.0 - r_coeff) * abs_in
        gr_db = self.soft_knee_gain_db(
            self.linear_to_db(self._env_linear),
            self._threshold_db,
            self._ratio,
            self._knee_width_db,
        )
        out_val = sample * self.db_to_linear(gr_db)
        ceil_lin = self.db_to_linear(self._ceiling_db)
        return max(-ceil_lin, min(ceil_lin, out_val))

    @staticmethod
    def momentary_lufs(samples: Sequence[float]) -> float:
        if not samples:
            return -70.0
        mean_sq = sum(s * s for s in samples) / len(samples)
        if mean_sq <= 1e-12:
            return -70.0
        return max(-70.0, min(0.0, -0.691 + 10.0 * math.log10(mean_sq)))

    @staticmethod
    def crest_factor_db(samples: Sequence[float]) -> float:
        if not samples:
            return 0.0
        peak = max(abs(s) for s in samples)
        rms = math.sqrt(sum(s * s for s in samples) / len(samples))
        return 0.0 if (rms <= 1e-12 or peak <= 1e-12) else 20.0 * math.log10(peak / rms)

    @staticmethod
    def bus_duck_gain(bus: BusId, tts_activity: float, vocal_activity: float, foley_activity: float) -> float:
        tts = max(0.0, min(1.0, tts_activity))
        voc = max(0.0, min(1.0, vocal_activity))
        fol = max(0.0, min(1.0, foley_activity))
        if bus == BusId.TTS_SPEECH:
            return 1.0
        if bus == BusId.CRAFTED_VOCAL:
            return HeadroomDynamicsEngine.db_to_linear(-3.0 * tts)
        if bus == BusId.FOLEY_LANDING:
            return HeadroomDynamicsEngine.db_to_linear(-7.0 * tts - 2.5 * voc)
        if bus == BusId.AMBIENT_REVERB:
            return HeadroomDynamicsEngine.db_to_linear(-10.0 * tts - 4.0 * voc - 1.5 * fol)
        if bus == BusId.BABYLONIAN_RAW:
            return HeadroomDynamicsEngine.db_to_linear(-12.0 * tts - 3.0 * voc)
        return 0.0

    def evaluate_mix_frame(
        self,
        bus_rms: Sequence[float],
        active_char_is_babylonian: bool,
        requested_reverb_send: float,
    ) -> MixFrameReport:
        padded = [max(0.0, bus_rms[i]) if i < len(bus_rms) else 0.0 for i in range(BUS_COUNT)]
        tts_act = max(0.0, min(1.0, padded[0] * 2.5))
        voc_act = max(0.0, min(1.0, padded[1] * 2.0))
        fol_act = max(0.0, min(1.0, padded[2] * 2.0))

        gains = []
        energy_sum = 0.0
        peak_sum = 0.0
        for b in range(BUS_COUNT):
            g = self.bus_duck_gain(BusId(b), tts_act, voc_act, fol_act)
            if b == int(BusId.BABYLONIAN_RAW) and not active_char_is_babylonian:
                g = 0.0
            if b == int(BusId.CRAFTED_VOCAL) and active_char_is_babylonian:
                g = 0.0
            gains.append(g)
            scaled = padded[b] * g
            energy_sum += scaled * scaled
            peak_sum += scaled * 1.4142135623730951

        crafted_send = 0.0 if active_char_is_babylonian else max(0.0, min(1.0, requested_reverb_send))
        rms_total = math.sqrt(energy_sum)
        lufs = max(-70.0, min(0.0, -0.691 + 10.0 * math.log10(energy_sum))) if energy_sum > 1e-12 else -70.0
        crest = 20.0 * math.log10(peak_sum / rms_total) if (rms_total > 1e-12 and peak_sum > 1e-12) else 0.0
        gr_db = self.soft_knee_gain_db(self.linear_to_db(peak_sum), self._threshold_db, self._ratio, self._knee_width_db)
        limited_peak = self.process_sample(peak_sum)
        return MixFrameReport(
            tuple(padded), tuple(gains), crafted_send, 0.0, limited_peak, gr_db, lufs, crest, True
        )

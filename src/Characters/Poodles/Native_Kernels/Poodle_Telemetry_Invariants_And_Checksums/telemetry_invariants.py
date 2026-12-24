# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntFlag
import math
import struct

CRC32C_POLY = 0x82F63B78
ABIGAY_BARK_GAIN = 0.5125
PET_GAIN_CORE = 1.040
PET_GAIN_ABIGAIL = 1.050
GALLOP_A_MS = 400.0
GALLOP_AA_MS = 300.0
ANNINNE_TAIL_DEG = 45.0
SKY_RAMP_FT = 19.5


class CraftFaultFlag(IntFlag):
    NONE = 0
    BARK_GAIN = 1 << 0
    PET_GAIN = 1 << 1
    GALLOP_TIMING = 1 << 2
    TAIL_ANGLE = 1 << 3
    HEAD_STABILITY = 1 << 4
    SKY_RAMP_DIM = 1 << 5
    HUD_BELOW_CANVAS = 1 << 6
    BABYLON_LEAK = 1 << 7


@dataclass(frozen=True)
class CraftTelemetry:
    abigay_bark_gain: float
    core_pet_gain: float
    abigail_pet_gain: float
    gallop_a_ms: float
    gallop_aa_ms: float
    anninne_tail_deg: float
    poodle_y: float
    head_y: float
    rider_lean_y: float
    sky_ramp_width_ft: float
    hud_bottom_y: float
    canvas_top_y: float
    babylonian_shares_crafted_audio: bool


class WelfordStats:
    def __init__(self) -> None:
        self.count = 0
        self.mean = 0.0
        self._m2 = 0.0
        self.min_val = math.inf
        self.max_val = -math.inf

    def push(self, x: float) -> None:
        if not math.isfinite(x):
            return
        self.count += 1
        d = x - self.mean
        self.mean += d / self.count
        self._m2 += d * (x - self.mean)
        if x < self.min_val:
            self.min_val = x
        if x > self.max_val:
            self.max_val = x

    def stddev(self) -> float:
        if self.count < 2:
            return 0.0
        return math.sqrt(max(0.0, self._m2 / (self.count - 1)))


class CusumDetector:
    def __init__(self, target_mean: float, slack_k: float, threshold_h: float) -> None:
        self.target_mean = target_mean
        self.slack_k = abs(slack_k)
        self.threshold_h = max(1e-9, abs(threshold_h))
        self.s_pos = 0.0
        self.s_neg = 0.0
        self.alarm_count = 0

    def update(self, x: float) -> bool:
        if not math.isfinite(x):
            return True
        self.s_pos = max(0.0, self.s_pos + (x - self.target_mean - self.slack_k))
        self.s_neg = max(0.0, self.s_neg + (self.target_mean - x - self.slack_k))
        tripped = self.s_pos > self.threshold_h or self.s_neg > self.threshold_h
        if tripped:
            self.alarm_count += 1
        return tripped


def crc32c(seed: int, data: bytes) -> int:
    crc = (~seed) & 0xFFFFFFFF
    for b in data:
        crc ^= b
        for _ in range(8):
            if crc & 1:
                crc = (crc >> 1) ^ CRC32C_POLY
            else:
                crc >>= 1
    return (~crc) & 0xFFFFFFFF


def telemetry_digest(t: CraftTelemetry) -> int:
    packed = struct.pack(
        "<12dB",
        t.abigay_bark_gain,
        t.core_pet_gain,
        t.abigail_pet_gain,
        t.gallop_a_ms,
        t.gallop_aa_ms,
        t.anninne_tail_deg,
        t.poodle_y,
        t.head_y,
        t.rider_lean_y,
        t.sky_ramp_width_ft,
        t.hud_bottom_y,
        t.canvas_top_y,
        1 if t.babylonian_shares_crafted_audio else 0,
    )
    return crc32c(0, packed)


def audit_telemetry(t: CraftTelemetry) -> int:
    f = CraftFaultFlag.NONE
    if abs(t.abigay_bark_gain - ABIGAY_BARK_GAIN) > 1e-6:
        f |= CraftFaultFlag.BARK_GAIN
    if abs(t.core_pet_gain - PET_GAIN_CORE) > 1e-6 or abs(t.abigail_pet_gain - PET_GAIN_ABIGAIL) > 1e-6:
        f |= CraftFaultFlag.PET_GAIN
    if abs(t.gallop_a_ms - GALLOP_A_MS) > 1e-6 or abs(t.gallop_aa_ms - GALLOP_AA_MS) > 1e-6:
        f |= CraftFaultFlag.GALLOP_TIMING
    if abs(t.anninne_tail_deg - ANNINNE_TAIL_DEG) > 1e-6:
        f |= CraftFaultFlag.TAIL_ANGLE
    if abs(t.head_y - t.poodle_y) > 1e-9 or not math.isfinite(t.rider_lean_y):
        f |= CraftFaultFlag.HEAD_STABILITY
    if abs(t.sky_ramp_width_ft - SKY_RAMP_FT) > 1e-6:
        f |= CraftFaultFlag.SKY_RAMP_DIM
    if t.hud_bottom_y > t.canvas_top_y + 1e-9:
        f |= CraftFaultFlag.HUD_BELOW_CANVAS
    if t.babylonian_shares_crafted_audio:
        f |= CraftFaultFlag.BABYLON_LEAK
    return int(f)

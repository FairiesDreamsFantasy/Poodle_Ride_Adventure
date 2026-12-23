# SPDX-License-Identifier: GPL-3.0-or-later
"""Drift Guard AI: Two-Sided CUSUM, EWMA Control Chart, Welford Tracker & Invariant Sentinel."""

from dataclasses import dataclass
from enum import IntEnum, IntFlag
import math
from typing import Tuple

ABIGAY_BARK_GAIN: float = 0.5125
PET_GAIN_STD_A: float = 1.040
PET_GAIN_ABIGAIL: float = 1.050
GALLOP_MS_STD_A: float = 400.0
GALLOP_MS_STD_AA: float = 300.0
SKY_RAMP_WIDTH_FT: float = 19.5
ANNINNE_TAIL_DEG: float = 45.0
OFFICIAL_LEVEL_ZERO: int = 0


class DriftSeverity(IntEnum):
    NONE = 0
    WATCH = 1
    WARNING = 2
    CRITICAL = 3


class InvariantViolation(IntFlag):
    NONE = 0
    BARK_GAIN = 1 << 0
    PET_GAIN = 1 << 1
    GALLOP_MS = 1 << 2
    SKY_RAMP_WIDTH = 1 << 3
    HEAD_STABILITY = 1 << 4
    HUD_PLACEMENT = 1 << 5
    LEVEL_ZERO = 1 << 6
    TAIL_ANGLE = 1 << 7


@dataclass
class CusumDetector:
    target_mean: float = 0.0
    allowance_k: float = 0.5
    threshold_h: float = 5.0
    s_pos: float = 0.0
    s_neg: float = 0.0
    sample_count: int = 0
    alarm_count: int = 0

    def reset(self) -> None:
        self.s_pos = 0.0
        self.s_neg = 0.0

    def update(self, sample: float) -> DriftSeverity:
        if not math.isfinite(sample):
            return DriftSeverity.CRITICAL
        diff = sample - self.target_mean
        self.s_pos = max(0.0, self.s_pos + diff - self.allowance_k)
        self.s_neg = max(0.0, self.s_neg - diff - self.allowance_k)
        self.sample_count += 1
        peak = max(self.s_pos, self.s_neg)
        if peak >= self.threshold_h:
            self.alarm_count += 1
            return DriftSeverity.CRITICAL
        if peak >= self.threshold_h * 0.70:
            return DriftSeverity.WARNING
        if peak >= self.threshold_h * 0.40:
            return DriftSeverity.WATCH
        return DriftSeverity.NONE


@dataclass
class EwmaChart:
    lambda_weight: float = 0.2
    control_sigma: float = 3.0
    mean: float = 0.0
    variance_ema: float = 1e-6
    sample_count: int = 0
    initialized: bool = False

    def update(self, sample: float) -> Tuple[DriftSeverity, float]:
        if not math.isfinite(sample):
            return DriftSeverity.CRITICAL, 0.0
        lam = min(0.95, max(0.01, self.lambda_weight))
        sig_lim = min(8.0, max(1.0, self.control_sigma))
        if not self.initialized:
            self.mean = sample
            self.variance_ema = 1e-6
            self.sample_count = 1
            self.initialized = True
            return DriftSeverity.NONE, 0.0
        residual = sample - self.mean
        z = abs(residual) / math.sqrt(max(self.variance_ema, 1e-9))
        self.mean = lam * sample + (1.0 - lam) * self.mean
        self.variance_ema = max(1e-9, lam * residual * residual + (1.0 - lam) * self.variance_ema)
        self.sample_count += 1
        if self.sample_count < 5:
            return DriftSeverity.NONE, z
        if z >= sig_lim:
            return DriftSeverity.CRITICAL, z
        if z >= sig_lim * 0.75:
            return DriftSeverity.WARNING, z
        if z >= sig_lim * 0.50:
            return DriftSeverity.WATCH, z
        return DriftSeverity.NONE, z


@dataclass
class WelfordTracker:
    count: int = 0
    mean: float = 0.0
    m2: float = 0.0
    min_val: float = math.inf
    max_val: float = -math.inf

    def push(self, value: float) -> None:
        if not math.isfinite(value):
            return
        self.count += 1
        delta = value - self.mean
        self.mean += delta / self.count
        self.m2 += delta * (value - self.mean)
        self.min_val = min(self.min_val, value)
        self.max_val = max(self.max_val, value)

    @property
    def variance(self) -> float:
        return 0.0 if self.count < 2 else self.m2 / (self.count - 1)

    @property
    def stddev(self) -> float:
        return math.sqrt(max(0.0, self.variance))

    def zscore(self, value: float) -> float:
        sd = self.stddev
        if self.count < 2 or sd < 1e-12 or not math.isfinite(value):
            return 0.0
        return (value - self.mean) / sd


@dataclass(frozen=True)
class InvariantSnapshot:
    abigay_bark_gain: float = ABIGAY_BARK_GAIN
    std_a_pet_gain: float = PET_GAIN_STD_A
    abigail_pet_gain: float = PET_GAIN_ABIGAIL
    std_a_gallop_ms: float = GALLOP_MS_STD_A
    std_aa_gallop_ms: float = GALLOP_MS_STD_AA
    sky_ramp_width_ft: float = SKY_RAMP_WIDTH_FT
    anninne_tail_deg: float = ANNINNE_TAIL_DEG
    head_y_offset: float = 0.0
    poodle_y_offset: float = 0.0
    rider_y_offset: float = 0.0
    hud_top_px: float = 0.0
    canvas_top_px: float = 64.0
    start_level_id: int = OFFICIAL_LEVEL_ZERO


@dataclass(frozen=True)
class InvariantAudit:
    violations: InvariantViolation
    violation_count: int
    severity: DriftSeverity
    max_relative_error: float


def _rel_err(actual: float, expected: float) -> float:
    if not (math.isfinite(actual) and math.isfinite(expected)):
        return 1.0
    denom = abs(expected) if abs(expected) > 1e-12 else 1.0
    return abs(actual - expected) / denom


def head_stability_ok(
    head_y_offset: float,
    poodle_y_offset: float,
    rider_y_offset: float,
    tolerance: float = 1e-6,
) -> bool:
    _ = rider_y_offset
    if not (math.isfinite(head_y_offset) and math.isfinite(poodle_y_offset)):
        return False
    return abs(head_y_offset - poodle_y_offset) <= max(0.0, tolerance)


def audit_invariants(snap: InvariantSnapshot, rel_tolerance: float = 1e-6) -> InvariantAudit:
    tol = rel_tolerance if math.isfinite(rel_tolerance) and rel_tolerance >= 0.0 else 1e-6
    checks = (
        (snap.abigay_bark_gain, ABIGAY_BARK_GAIN, InvariantViolation.BARK_GAIN),
        (snap.std_a_pet_gain, PET_GAIN_STD_A, InvariantViolation.PET_GAIN),
        (snap.abigail_pet_gain, PET_GAIN_ABIGAIL, InvariantViolation.PET_GAIN),
        (snap.std_a_gallop_ms, GALLOP_MS_STD_A, InvariantViolation.GALLOP_MS),
        (snap.std_aa_gallop_ms, GALLOP_MS_STD_AA, InvariantViolation.GALLOP_MS),
        (snap.sky_ramp_width_ft, SKY_RAMP_WIDTH_FT, InvariantViolation.SKY_RAMP_WIDTH),
        (snap.anninne_tail_deg, ANNINNE_TAIL_DEG, InvariantViolation.TAIL_ANGLE),
    )
    flags = InvariantViolation.NONE
    max_err = 0.0
    for actual, expected, flag in checks:
        err = _rel_err(actual, expected)
        max_err = max(max_err, err)
        if err > tol:
            flags |= flag

    if not head_stability_ok(snap.head_y_offset, snap.poodle_y_offset, snap.rider_y_offset, tol):
        flags |= InvariantViolation.HEAD_STABILITY
    if not (math.isfinite(snap.hud_top_px) and math.isfinite(snap.canvas_top_px) and snap.hud_top_px < snap.canvas_top_px):
        flags |= InvariantViolation.HUD_PLACEMENT
    if snap.start_level_id != OFFICIAL_LEVEL_ZERO:
        flags |= InvariantViolation.LEVEL_ZERO

    count = int(flags).bit_count()
    crit = InvariantViolation.HUD_PLACEMENT | InvariantViolation.LEVEL_ZERO | InvariantViolation.HEAD_STABILITY
    if count >= 2 or (flags & crit) != 0:
        sev = DriftSeverity.CRITICAL
    elif count == 1:
        sev = DriftSeverity.WARNING
    else:
        sev = DriftSeverity.NONE
    return InvariantAudit(flags, count, sev, max_err)

# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum

IPAD_MAX_W: int = 1200
IPAD_MAX_H: int = 800
IPAD_MAX_DPR: float = 1.0
DEFAULT_TARGET_MS: float = 16.6666667
DEFAULT_CAP_BYTES: int = 48 * 1024 * 1024


class LodTier(IntEnum):
    ULTRA = 0
    HIGH = 1
    MEDIUM = 2
    ECO = 3


@dataclass(frozen=True)
class CanvasClampResult:
    backing_w: int
    backing_h: int
    effective_dpr: float
    rgba8_bytes: int


def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


def estimate_surface_bytes(w: int, h: int, with_mipmaps: bool = False) -> int:
    base = max(0, w) * max(0, h) * 4
    return (base * 4) // 3 if with_mipmaps else base


def clamp_canvas(css_w: int, css_h: int, device_dpr: float, is_ipados_safari: bool) -> CanvasClampResult:
    dpr = device_dpr if device_dpr > 0.5 else 1.0
    eff_dpr = min(dpr, IPAD_MAX_DPR if is_ipados_safari else 2.0)
    raw_w = float(css_w if css_w > 0 else 320) * eff_dpr
    raw_h = float(css_h if css_h > 0 else 240) * eff_dpr
    cap_w = float(IPAD_MAX_W) if is_ipados_safari else 2560.0
    cap_h = float(IPAD_MAX_H) if is_ipados_safari else 1440.0

    if raw_w > cap_w or raw_h > cap_h:
        s = min(cap_w / raw_w, cap_h / raw_h)
        raw_w *= s
        raw_h *= s

    bw = int(_clamp(round(raw_w), 160.0, cap_w))
    bh = int(_clamp(round(raw_h), 120.0, cap_h))
    return CanvasClampResult(bw, bh, eff_dpr, estimate_surface_bytes(bw, bh, False))


class VramLodGovernor:
    def __init__(self, cap_bytes: int = DEFAULT_CAP_BYTES, target_frame_ms: float = DEFAULT_TARGET_MS) -> None:
        self.tier: LodTier = LodTier.HIGH
        self.target_ms: float = target_frame_ms if target_frame_ms > 4.0 else DEFAULT_TARGET_MS
        self.cap_bytes: int = cap_bytes if cap_bytes > 0 else DEFAULT_CAP_BYTES
        self.used_bytes: int = 0
        self.quality_scale: float = 1.0
        self._integral_err: float = 0.0
        self._prev_err: float = 0.0
        self._down_streak: int = 0
        self._up_streak: int = 0

    def allocate_surface(self, num_bytes: int) -> bool:
        if self.used_bytes + num_bytes > self.cap_bytes:
            return False
        self.used_bytes += num_bytes
        return True

    def release_surface(self, num_bytes: int) -> None:
        self.used_bytes = max(0, self.used_bytes - num_bytes)

    def step_frame(self, frame_ms: float) -> float:
        clamped = _clamp(frame_ms, 2.0, 200.0)
        err = (self.target_ms - clamped) / self.target_ms
        self._integral_err = _clamp(self._integral_err + err, -8.0, 8.0)
        deriv = err - self._prev_err
        self._prev_err = err
        self.quality_scale = _clamp(
            self.quality_scale + 0.035 * err + 0.008 * self._integral_err + 0.015 * deriv,
            0.50,
            1.00,
        )

        pressure = self.used_bytes / float(self.cap_bytes)
        if clamped > self.target_ms * 1.18 or pressure > 0.85:
            self._down_streak += 1
            self._up_streak = 0
            if self._down_streak >= 12 and self.tier < LodTier.ECO:
                self.tier = LodTier(int(self.tier) + 1)
                self._down_streak = 0
        elif clamped < self.target_ms * 0.84 and pressure < 0.65:
            self._up_streak += 1
            self._down_streak = 0
            if self._up_streak >= 45 and self.tier > LodTier.ULTRA:
                self.tier = LodTier(int(self.tier) - 1)
                self._up_streak = 0
        else:
            self._down_streak = 0
            self._up_streak = 0
        return self.quality_scale

    @staticmethod
    def particle_budget_scale(tier: LodTier) -> float:
        return {LodTier.ULTRA: 1.00, LodTier.HIGH: 0.80, LodTier.MEDIUM: 0.55, LodTier.ECO: 0.30}.get(tier, 0.55)

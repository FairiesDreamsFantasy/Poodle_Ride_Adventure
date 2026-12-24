# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


NIGHT_MODE_START_HOUR = 16
NIGHT_MODE_END_HOUR = 3


class StorybookTheme(IntEnum):
    WHITE = 0
    CREAM = 1
    NIGHT = 2


@dataclass(frozen=True)
class Rgb:
    r: float
    g: float
    b: float


@dataclass(frozen=True)
class WcagReport:
    lum_fg: float
    lum_bg: float
    contrast_ratio: float
    passes_aa: bool
    passes_aaa: bool


def srgb_to_linear(c: float) -> float:
    x = max(0.0, min(1.0, c))
    return (x / 12.92) if x <= 0.04045 else (((x + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(c: float) -> float:
    x = max(0.0, min(1.0, c))
    return (x * 12.92) if x <= 0.0031308 else (1.055 * (x ** (1.0 / 2.4)) - 0.055)


def relative_luminance(srgb: Rgb) -> float:
    return (
        0.2126 * srgb_to_linear(srgb.r)
        + 0.7152 * srgb_to_linear(srgb.g)
        + 0.0722 * srgb_to_linear(srgb.b)
    )


def evaluate_wcag_contrast(fg: Rgb, bg: Rgb) -> WcagReport:
    lf = relative_luminance(fg)
    lb = relative_luminance(bg)
    hi = max(lf, lb)
    lo = min(lf, lb)
    ratio = (hi + 0.05) / (lo + 0.05)
    return WcagReport(lf, lb, ratio, ratio >= 4.5, ratio >= 7.0)


def is_night_mode_hour(local_hour_24: int) -> bool:
    h = local_hour_24 % 24
    return h >= NIGHT_MODE_START_HOUR or h < NIGHT_MODE_END_HOUR


def night_mode_strength(local_hour_24: int, local_minute: int) -> float:
    h = local_hour_24 % 24
    m = max(0, min(59, local_minute))
    if not is_night_mode_hour(h):
        return 0.0
    if h == NIGHT_MODE_START_HOUR and m < 30:
        return 0.35 + 0.65 * (m / 30.0)
    return 1.0


def apply_circadian_blue_filter(srgb: Rgb, strength: float, theme: StorybookTheme) -> Rgb:
    s = max(0.0, min(1.0, strength))
    rl = srgb_to_linear(srgb.r)
    gl = srgb_to_linear(srgb.g)
    bl = srgb_to_linear(srgb.b)
    lum_before = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl

    rl *= 1.0 + 0.04 * s
    gl *= 1.0 - 0.09 * s
    bl *= 1.0 - 0.38 * s

    if theme == StorybookTheme.CREAM:
        gl *= 0.97
        bl *= 0.89
    elif theme == StorybookTheme.NIGHT:
        rl *= 0.92
        gl *= 0.86
        bl *= 0.74

    lum_after = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl
    if lum_after > 1e-6:
        gain = max(0.88, min(1.12, lum_before / lum_after))
        restore = 1.0 + (gain - 1.0) * (0.35 * s)
        rl *= restore
        gl *= restore
        bl *= restore

    return Rgb(linear_to_srgb(rl), linear_to_srgb(gl), linear_to_srgb(bl))


def nose_specular(ndoth: float, warm_and_dry: bool) -> float:
    c = max(0.0, min(1.0, ndoth))
    return (0.78 * (c ** 96.0)) if warm_and_dry else (0.45 * (c ** 40.0))

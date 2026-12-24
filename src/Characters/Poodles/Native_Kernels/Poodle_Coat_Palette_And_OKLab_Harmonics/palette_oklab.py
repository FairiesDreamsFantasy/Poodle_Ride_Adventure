# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass


def _cbrt(x: float) -> float:
    return math.copysign(abs(x) ** (1.0 / 3.0), x)


import math


@dataclass(frozen=True)
class Rgb:
    r: float
    g: float
    b: float


@dataclass(frozen=True)
class Oklab:
    L: float
    a: float
    b: float


def srgb_to_linear(c: float) -> float:
    x = max(0.0, min(1.0, c))
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def linear_to_srgb(l: float) -> float:
    x = max(0.0, min(1.0, l))
    return 12.92 * x if x <= 0.0031308 else 1.055 * (x ** (1.0 / 2.4)) - 0.055


def srgb_to_oklab(c: Rgb) -> Oklab:
    r, g, b = srgb_to_linear(c.r), srgb_to_linear(c.g), srgb_to_linear(c.b)
    l = _cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = _cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = _cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return Oklab(
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    )


def oklab_to_srgb(lab: Oklab) -> Rgb:
    l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b
    m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b
    s_ = lab.L - 0.0894841775 * lab.a - 1.2914855480 * lab.b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    return Rgb(
        linear_to_srgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        linear_to_srgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        linear_to_srgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s),
    )


def is_night_wellness_hour(hour_24: int) -> bool:
    h = hour_24 % 24
    return h >= 16 or h < 3

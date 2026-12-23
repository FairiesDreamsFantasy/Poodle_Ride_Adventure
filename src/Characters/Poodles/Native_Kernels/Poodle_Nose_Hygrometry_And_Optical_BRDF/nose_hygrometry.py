# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


class NoseStandard(IntEnum):
    REJECTED = 0
    STANDARD_A_WARM_DRY = 1
    STANDARD_C_COLD_WET = 2


class NoseBreedId(IntEnum):
    UNKNOWN = 0
    ABIGAY = 1
    ANNINNE_AMELIA = 2
    DYMOND = 3
    ABIGAIL = 4
    OLGA_OLIVIA = 5


@dataclass(frozen=True)
class NoseBrdfResult:
    standard: NoseStandard
    surface_temp_c: float
    moisture_film_um: float
    roughness: float
    smith_ggx_specular: float
    mirror_catchlight_gain: float
    warm_and_dry: bool


def classify_nose(breed_id: NoseBreedId) -> NoseStandard:
    if breed_id in (NoseBreedId.ABIGAY, NoseBreedId.ANNINNE_AMELIA, NoseBreedId.DYMOND, NoseBreedId.ABIGAIL):
        return NoseStandard.STANDARD_A_WARM_DRY
    if breed_id == NoseBreedId.OLGA_OLIVIA:
        return NoseStandard.STANDARD_C_COLD_WET
    return NoseStandard.REJECTED


def cauchy_water_ior(wavelength_nm: float) -> float:
    um = max(380.0, min(750.0, wavelength_nm)) * 1e-3
    return 1.3242 + 0.00304 / (um * um)


def smith_geometry(ndv: float, ndl: float, roughness: float) -> float:
    v = max(1e-4, min(1.0, ndv))
    l = max(1e-4, min(1.0, ndl))
    r = max(0.02, min(1.0, roughness))
    k = ((r + 1.0) ** 2) / 8.0
    return (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k))


def evaluate_nose_brdf(
    breed_id: NoseBreedId, ndl: float, ndv: float, ndh: float, humidity_norm: float
) -> NoseBrdfResult:
    std_mode = classify_nose(breed_id)
    if std_mode == NoseStandard.REJECTED:
        return NoseBrdfResult(std_mode, 0.0, 0.0, 1.0, 0.0, 0.0, False)
    l = max(0.0, min(1.0, ndl))
    v = max(1e-3, min(1.0, ndv))
    h = max(0.0, min(1.0, ndh))
    hum = max(0.0, min(1.0, humidity_norm))
    dry = std_mode == NoseStandard.STANDARD_A_WARM_DRY
    rough = 0.140 if dry else 0.032
    a2 = (rough * rough) ** 2
    denom = (h * h) * (a2 - 1.0) + 1.0
    ndf = a2 / (math.pi * denom * denom + 1e-12)
    f0 = 0.048 if dry else ((1.333 - 1.0) / 2.333) ** 2
    fres = f0 + (1.0 - f0) * ((1.0 - h) ** 5)
    spec = (ndf * smith_geometry(v, l, rough) * fres) / (4.0 * v * max(l, 1e-3) + 1e-6)
    gain = max(0.35, min(1.85, 0.35 + 1.25 * spec)) if dry else max(0.15, min(1.40, 0.15 + 0.90 * spec))
    return NoseBrdfResult(
        standard=std_mode,
        surface_temp_c=(36.8 - 0.15 * hum) if dry else (26.4 - 1.8 * (1.0 - hum)),
        moisture_film_um=0.0 if dry else (14.0 + 18.0 * hum),
        roughness=rough,
        smith_ggx_specular=spec,
        mirror_catchlight_gain=gain,
        warm_and_dry=dry,
    )

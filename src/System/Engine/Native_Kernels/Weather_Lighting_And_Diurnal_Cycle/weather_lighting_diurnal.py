# SPDX-License-Identifier: GPL-3.0-or-later
"""Solar ephemeris, Storybook 16:00-03:00 Night Mode wellness schedule, and surface wetness."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Tuple

WEATHER_CLEAR = 0
WEATHER_OVERCAST = 1
WEATHER_LIGHT_RAIN = 2
WEATHER_HEAVY_RAIN = 3
WEATHER_MORNING_MIST = 4


def is_storybook_night_mode(hour_24: int, minute: int) -> bool:
    if not (0 <= hour_24 <= 23 and 0 <= minute <= 59):
        return False
    return hour_24 >= 16 or hour_24 < 3 or (hour_24 == 3 and minute == 0)


@dataclass(frozen=True)
class SolarPosition:
    declination_deg: float
    hour_angle_deg: float
    elevation_deg: float
    azimuth_deg: float
    air_mass: float


def compute_solar_position(day_of_year: int, local_solar_hour: float, latitude_deg: float) -> SolarPosition:
    d = max(1, min(366, int(day_of_year)))
    lat = max(-89.9, min(89.9, float(latitude_deg)))
    decl = 23.44 * math.sin(math.radians((360.0 / 365.0) * (284 + d)))
    ha = 15.0 * (local_solar_hour - 12.0)
    lat_r, dec_r, ha_r = math.radians(lat), math.radians(decl), math.radians(ha)
    sin_el = max(-1.0, min(1.0, math.sin(lat_r) * math.sin(dec_r) + math.cos(lat_r) * math.cos(dec_r) * math.cos(ha_r)))
    el_r = math.asin(sin_el)
    el_deg = math.degrees(el_r)
    cos_el = math.cos(el_r)
    az = 180.0
    if abs(cos_el) > 1e-6:
        cos_az = max(-1.0, min(1.0, (math.sin(dec_r) - sin_el * math.sin(lat_r)) / (cos_el * math.cos(lat_r))))
        az = math.degrees(math.acos(cos_az))
        if ha > 0.0:
            az = 360.0 - az
    am = 1.0 / (sin_el + 0.50572 * ((el_deg + 6.07995) ** -1.6364)) if el_deg > 0.5 else 38.0
    return SolarPosition(decl, ha, el_deg, az, am)


def kelvin_to_rgb(kelvin: float) -> Tuple[float, float, float]:
    t = max(1000.0, min(40000.0, kelvin)) / 100.0
    if t <= 66.0:
        r = 255.0
        g = 99.4708025861 * math.log(t) - 161.1195681661
        b = 0.0 if t <= 19.0 else 138.5177312231 * math.log(t - 10.0) - 305.0447927307
    else:
        r = 329.698727446 * ((t - 60.0) ** -0.1332047592)
        g = 288.1221695283 * ((t - 60.0) ** -0.0755148492)
        b = 255.0
    return (max(0.0, min(1.0, r / 255.0)), max(0.0, min(1.0, g / 255.0)), max(0.0, min(1.0, b / 255.0)))


def fog_visibility_factor(distance_ft: float, density_per_ft: float, squared_exp: bool = True) -> float:
    if distance_ft <= 0.0 or density_per_ft <= 0.0:
        return 1.0
    x = distance_ft * density_per_ft
    return max(0.0, min(1.0, math.exp(-(x * x)) if squared_exp else math.exp(-x)))

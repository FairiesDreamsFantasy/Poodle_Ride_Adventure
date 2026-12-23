# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (Python 3)."""

from dataclasses import dataclass
import math

FT_TO_METERS = 0.3048
LB_TO_KG = 0.45359237
KELVIN_OFFSET = 273.15
STD_ATM_PA = 101325.0


@dataclass(frozen=True)
class RoomGeometry:
    length_ft: float
    width_ft: float
    height_ft: float
    volume_m3: float
    surface_area_m2: float
    mean_free_path_m: float
    axial_mode_x_hz: float
    axial_mode_y_hz: float
    axial_mode_z_hz: float
    schroeder_freq_hz: float


def ft_to_m(ft: float) -> float:
    return ft * FT_TO_METERS if math.isfinite(ft) else 0.0


def m_to_ft(m: float) -> float:
    return m / FT_TO_METERS if math.isfinite(m) else 0.0


def lb_to_kg(lb: float) -> float:
    return lb * LB_TO_KG if math.isfinite(lb) else 0.0


def f_to_c(f: float) -> float:
    return (f - 32.0) * (5.0 / 9.0)


def c_to_f(c: float) -> float:
    return c * (9.0 / 5.0) + 32.0


def speed_of_sound_mps(temp_c: float, rh: float = 0.45) -> float:
    tc = max(-40.0, min(60.0, temp_c))
    h = max(0.0, min(1.0, rh))
    c_dry = 331.3 * math.sqrt(1.0 + tc / KELVIN_OFFSET)
    p_sat = 610.94 * math.exp((17.625 * tc) / (tc + 243.04))
    return c_dry * (1.0 + 0.16 * (h * p_sat / STD_ATM_PA))


def normalize_degrees_360(deg: float) -> float:
    return deg % 360.0 if math.isfinite(deg) else 0.0


def bearing_to_8way_index(deg: float) -> int:
    return int(math.floor((normalize_degrees_360(deg) + 22.5) / 45.0)) & 7


def compute_room_geometry(l_ft: float, w_ft: float, h_ft: float, temp_c: float = 20.0, rt60_sec: float = 0.8) -> RoomGeometry:
    lf, wf, hf = max(1.0, min(5000.0, l_ft)), max(1.0, min(5000.0, w_ft)), max(1.0, min(500.0, h_ft))
    lm, wm, hm = ft_to_m(lf), ft_to_m(wf), ft_to_m(hf)
    vol = lm * wm * hm
    area = 2.0 * (lm * wm + lm * hm + wm * hm)
    c = speed_of_sound_mps(temp_c, 0.45)
    rt = max(0.05, min(15.0, rt60_sec))
    return RoomGeometry(lf, wf, hf, vol, area, 4.0 * vol / area,
                        c / (2.0 * lm), c / (2.0 * wm), c / (2.0 * hm), 2000.0 * math.sqrt(rt / vol))

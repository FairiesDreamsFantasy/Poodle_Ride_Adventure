# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


class CoatStyle(IntEnum):
    CLASSIC_CONTINENTAL = 0
    LONG_WAVY_ANNINNE = 1
    TEDDY_CURL = 2
    SLENDER_MARIGOLD = 3


@dataclass(frozen=True)
class PomPomSpec:
    rest_radius_cm: float
    curl_frequency_hz: float
    wave_amplitude_cm: float
    spring_k_n_per_m: float
    damping_ratio: float
    rest_volume_cm3: float


@dataclass(frozen=True)
class SquashDeformation:
    scale_x: float
    scale_y: float
    scale_z: float
    volume_cm3: float
    volume_error_rel: float


@dataclass(frozen=True)
class HelixPoint:
    x: float
    y: float
    z: float
    tangent_x: float
    tangent_y: float
    tangent_z: float


@dataclass
class EarPendulumState:
    theta_rad: float = 0.0
    omega_rad_s: float = 0.0
    length_m: float = 0.16
    damping: float = 1.45


def get_spec(style: CoatStyle, base_radius_cm: float) -> PomPomSpec:
    r = max(1.5, min(28.0, base_radius_cm))
    v = (4.0 / 3.0) * math.pi * (r ** 3)
    if style == CoatStyle.LONG_WAVY_ANNINNE:
        return PomPomSpec(r, 2.4, 1.65, 42.0, 0.28, v)
    if style == CoatStyle.TEDDY_CURL:
        return PomPomSpec(r, 5.6, 0.95, 68.0, 0.36, v)
    if style == CoatStyle.SLENDER_MARIGOLD:
        return PomPomSpec(r, 4.2, 0.78, 60.0, 0.32, v)
    return PomPomSpec(r, 6.0, 1.10, 74.0, 0.38, v)


def conserve_volume(rest_radius_cm: float, vertical_squash: float) -> SquashDeformation:
    r = max(1.5, min(28.0, rest_radius_cm))
    sy = max(0.55, min(1.45, vertical_squash))
    lat = 1.0 / math.sqrt(sy)
    v_rest = (4.0 / 3.0) * math.pi * (r ** 3)
    v_def = (4.0 / 3.0) * math.pi * (r * lat) * (r * sy) * (r * lat)
    return SquashDeformation(lat, sy, lat, v_def, abs(v_def - v_rest) / v_rest)


def eval_curl(spec: PomPomSpec, phase_t: float, time_s: float, poodle_y_offset: float) -> HelixPoint:
    t = max(0.0, min(1.0, phase_t))
    omega = 2.0 * math.pi * spec.curl_frequency_hz
    angle = omega * t + 1.8 * math.sin(2.0 * math.pi * 1.3 * time_s)
    rad = spec.wave_amplitude_cm * (0.25 + 0.75 * math.sin(math.pi * t))
    x = rad * math.cos(angle)
    y = poodle_y_offset + spec.rest_radius_cm * (1.0 - 2.0 * t)
    z = rad * math.sin(angle)
    tx, ty, tz = -rad * omega * math.sin(angle), -2.0 * spec.rest_radius_cm, rad * omega * math.cos(angle)
    mag = max(1e-12, math.sqrt(tx * tx + ty * ty + tz * tz))
    return HelixPoint(x, y, z, tx / mag, ty / mag, tz / mag)


def step_ear_pendulum(ear: EarPendulumState, ax_mps2: float, ay_mps2: float, dt_s: float) -> None:
    if dt_s <= 0.0:
        return
    dt = min(0.033, dt_s)
    length = max(0.05, ear.length_m)
    g_eff = 9.80665 + ay_mps2
    damp = max(0.0, min(5.0, ear.damping))

    def deriv(th: float, om: float) -> tuple[float, float]:
        return om, -(g_eff / length) * math.sin(th) - (ax_mps2 / length) * math.cos(th) - damp * om

    k1 = deriv(ear.theta_rad, ear.omega_rad_s)
    k2 = deriv(ear.theta_rad + 0.5 * dt * k1[0], ear.omega_rad_s + 0.5 * dt * k1[1])
    k3 = deriv(ear.theta_rad + 0.5 * dt * k2[0], ear.omega_rad_s + 0.5 * dt * k2[1])
    k4 = deriv(ear.theta_rad + dt * k3[0], ear.omega_rad_s + dt * k3[1])
    ear.theta_rad = max(-1.35, min(1.35, ear.theta_rad + (dt / 6.0) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])))
    ear.omega_rad_s += (dt / 6.0) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])

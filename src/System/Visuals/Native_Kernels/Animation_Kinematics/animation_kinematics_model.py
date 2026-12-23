# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Quadruped Animation Kinematics Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


STD_A_GALLOP_MS = 400.0
STD_AA_GALLOP_MS = 300.0
ANNINNE_TAIL_DEG = 45.0
GRAVITY_FPS2 = 32.174


class PoodleProfile(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    BABYLONIAN_ISOLATED = 4


class GaitTier(IntEnum):
    IDLE = 0
    VERY_SLOW_NYHABINGHI = 1
    SLOW_NYHABINGHI = 2
    WALK = 3
    TROT = 4
    GALLOP_123 = 5


@dataclass(frozen=True)
class QuadrupedPose:
    poodle_y_offset: float
    head_y_offset: float
    front_left_phase: float = 0.0
    front_right_phase: float = 0.0
    hind_left_phase: float = 0.0
    hind_right_phase: float = 0.0
    tail_angle_deg: float = 38.0
    gallop_beat: int = 0
    uses_crafted_architecture: bool = True


@dataclass(frozen=True)
class JumpArcSample:
    height_ft: float = 0.0
    vertical_vel_fps: float = 0.0
    pitch_rad: float = 0.0
    progress: float = 0.0
    forepaw_window: bool = False
    hindpaw_window: bool = False
    landed: bool = False


def gallop_period_ms(profile: PoodleProfile) -> float:
    if profile == PoodleProfile.ABIGAIL:
        return STD_AA_GALLOP_MS
    if profile in (PoodleProfile.ABIGAY, PoodleProfile.ANNINNE_AMELIA, PoodleProfile.DYMOND):
        return STD_A_GALLOP_MS
    return 0.0


def evaluate_gait_pose(
    profile: PoodleProfile,
    gait: GaitTier,
    elapsed_ms: float,
    rider_lean_rad: float = 0.0,
) -> QuadrupedPose:
    _ = rider_lean_rad
    if profile == PoodleProfile.BABYLONIAN_ISOLATED:
        jerky = 0.12 if (int(elapsed_ms / 135.0) % 2 == 0) else -0.09
        return QuadrupedPose(
            poodle_y_offset=jerky,
            head_y_offset=jerky,
            tail_angle_deg=12.0,
            uses_crafted_architecture=False,
        )

    tail_deg = ANNINNE_TAIL_DEG if profile == PoodleProfile.ANNINNE_AMELIA else 38.0
    if gait == GaitTier.IDLE:
        breathe = 0.025 * math.sin(elapsed_ms * 0.0025)
        return QuadrupedPose(
            poodle_y_offset=breathe,
            head_y_offset=breathe,
            tail_angle_deg=tail_deg,
            uses_crafted_architecture=True,
        )

    period_map = {
        GaitTier.VERY_SLOW_NYHABINGHI: (1120.0, 0.05),
        GaitTier.SLOW_NYHABINGHI: (860.0, 0.07),
        GaitTier.WALK: (640.0, 0.09),
        GaitTier.TROT: (480.0, 0.14),
        GaitTier.GALLOP_123: (gallop_period_ms(profile), 0.24),
    }
    period_ms, bounce = period_map.get(gait, (640.0, 0.09))
    norm = (max(0.0, elapsed_ms) % period_ms) / period_ms
    rad = norm * 2.0 * math.pi

    beat = 0
    if gait == GaitTier.GALLOP_123:
        hl = math.sin(rad)
        hr = math.sin(rad - 0.65)
        fl = math.sin(rad - 1.55)
        fr = math.sin(rad - 2.15)
        y_off = bounce * abs(math.sin(rad))
        beat = 1 if norm < 0.30 else (2 if norm < 0.60 else 3)
    elif gait in (GaitTier.VERY_SLOW_NYHABINGHI, GaitTier.SLOW_NYHABINGHI):
        pulse = 0.65 * math.sin(rad) + 0.35 * math.sin(2.0 * rad)
        fl = math.sin(rad)
        hr = math.sin(rad + math.pi * 0.5)
        fr = math.sin(rad + math.pi)
        hl = math.sin(rad + math.pi * 1.5)
        y_off = bounce * abs(pulse)
    else:
        fl = math.sin(rad)
        hr = math.sin(rad)
        fr = math.sin(rad + math.pi)
        hl = math.sin(rad + math.pi)
        y_off = bounce * abs(math.sin(rad))

    return QuadrupedPose(
        poodle_y_offset=y_off,
        head_y_offset=y_off,
        front_left_phase=fl,
        front_right_phase=fr,
        hind_left_phase=hl,
        hind_right_phase=hr,
        tail_angle_deg=tail_deg,
        gallop_beat=beat,
        uses_crafted_architecture=True,
    )


def evaluate_jump_arc(
    profile: PoodleProfile,
    initial_v_fps: float,
    forward_speed_fps: float,
    time_since_launch_sec: float,
) -> JumpArcSample:
    if profile == PoodleProfile.BABYLONIAN_ISOLATED or initial_v_fps <= 0.0:
        return JumpArcSample(landed=True)

    t = max(0.0, time_since_launch_sec)
    flight_sec = (2.0 * initial_v_fps) / GRAVITY_FPS2
    height = initial_v_fps * t - 0.5 * GRAVITY_FPS2 * t * t
    vel = initial_v_fps - GRAVITY_FPS2 * t

    if height <= 0.0 and t > 0.0:
        post_ms = (t - flight_sec) * 1000.0
        return JumpArcSample(
            progress=1.0,
            forepaw_window=0.0 <= post_ms <= 28.0,
            hindpaw_window=42.0 <= post_ms <= 82.0,
            landed=True,
        )

    return JumpArcSample(
        height_ft=max(0.0, height),
        vertical_vel_fps=vel,
        pitch_rad=math.atan2(vel, max(1.0, forward_speed_fps)) * 0.35,
        progress=(t / flight_sec) if flight_sec > 1e-6 else 0.0,
        landed=False,
    )

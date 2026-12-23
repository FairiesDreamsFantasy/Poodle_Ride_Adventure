# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass

SHOULDER_HEIGHT_FT: float = 5.25
HEAD_HEIGHT_FT: float = 7.0
PONY_COLOR_RGB: int = 0xF48FB1
MANE_COLOR_RGB: int = 0xFFFFFF
EYE_COLOR_RGB: int = 0x03A9F4


@dataclass(frozen=True)
class EquinePose:
    shoulder_y_ft: float
    head_y_ft: float
    neck_lift_ft: float
    stride_phase_rad: float
    coat_mane_contrast_ratio: float
    eye_coat_delta_luma: float
    doorway_clearance_ok: bool


def _srgb_channel_to_linear(ch: int) -> float:
    c = ch / 255.0
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def relative_luminance(hex_rgb: int) -> float:
    r = _srgb_channel_to_linear((hex_rgb >> 16) & 0xFF)
    g = _srgb_channel_to_linear((hex_rgb >> 8) & 0xFF)
    b = _srgb_channel_to_linear(hex_rgb & 0xFF)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def eval_pose(
    gait_phase_rad: float,
    speed_fps: float,
    overhead_clearance_ft: float,
) -> EquinePose:
    amp = min(0.22, max(0.0, speed_fps) * 0.012)
    bob = math.sin(gait_phase_rad) * amp
    shoulder_y = SHOULDER_HEIGHT_FT + bob
    head_y = HEAD_HEIGHT_FT + bob * 0.85

    l_pony = relative_luminance(PONY_COLOR_RGB)
    l_mane = relative_luminance(MANE_COLOR_RGB)
    l_eye = relative_luminance(EYE_COLOR_RGB)
    hi = max(l_pony, l_mane)
    lo = min(l_pony, l_mane)

    return EquinePose(
        shoulder_y_ft=shoulder_y,
        head_y_ft=head_y,
        neck_lift_ft=head_y - shoulder_y,
        stride_phase_rad=gait_phase_rad,
        coat_mane_contrast_ratio=(hi + 0.05) / (lo + 0.05),
        eye_coat_delta_luma=abs(l_pony - l_eye),
        doorway_clearance_ok=(head_y <= overhead_clearance_ft),
    )


def verify_constants() -> bool:
    return (
        abs(SHOULDER_HEIGHT_FT - 5.25) <= 1e-9
        and abs(HEAD_HEIGHT_FT - 7.0) <= 1e-9
        and PONY_COLOR_RGB == 0xF48FB1
        and MANE_COLOR_RGB == 0xFFFFFF
        and EYE_COLOR_RGB == 0x03A9F4
    )

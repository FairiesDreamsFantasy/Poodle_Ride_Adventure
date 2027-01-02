# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def compute_room_echo_delay_ms(room_width_feet: float, room_depth_feet: float, speed_of_sound_fps: float = 1125.0) -> float:
    diagonal = math.hypot(max(10.0, room_width_feet), max(10.0, room_depth_feet))
    return round((diagonal / speed_of_sound_fps) * 1000.0, 2)

# SPDX-License-Identifier: GPL-3.0-or-later
"""Rasta-Manor Dishwasher Room hydraulics, Lobby Elevator kinematics, and Tea Room audit."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List, Tuple

TEA_ROOM_DOOR_MIN_FT = 30.0
TEA_ROOM_DOOR_MAX_FT = 40.0
TEA_ROOM_CORRIDOR_Y_FT = 200.0
TEA_ROOM_CORRIDOR_HALF_W_FT = 12.0


@dataclass
class DishwasherRoom:
    hot_water_valve_on: bool = True
    supply_temp_f: float = 135.0
    supply_pressure_psi: float = 55.0
    ambient_temp_f: float = 70.0

    @property
    def valve_label(self) -> str:
        return "ON" if self.hot_water_valve_on else "OFF"

    def solve_bay(self, pipe_len_ft: float, insulation_in: float, active_bays: int = 1) -> Tuple[float, float, float]:
        if not self.hot_water_valve_on or active_bays <= 0:
            return 0.0, 0.0, self.ambient_temp_f
        load = 1.0 / (1.0 + 0.08 * (active_bays - 1)) if active_bays > 1 else 1.0
        psi = max(5.0, self.supply_pressure_psi * load - 0.14 * pipe_len_ft)
        flow = 1.65 * math.sqrt(psi / 55.0)
        insul = 1.0 / (1.0 + 2.4 * max(0.1, insulation_in))
        decay = 0.0085 * insul / max(0.25, flow)
        temp = self.ambient_temp_f + (self.supply_temp_f - self.ambient_temp_f) * math.exp(-decay * pipe_len_ft)
        return psi, flow, temp


def audit_tea_room(east_door_ft: float, south_door_ft: float, tables_y_radius: List[Tuple[float, float]]) -> Tuple[bool, int]:
    east_ok = TEA_ROOM_DOOR_MIN_FT <= east_door_ft <= TEA_ROOM_DOOR_MAX_FT
    south_ok = TEA_ROOM_DOOR_MIN_FT <= south_door_ft <= TEA_ROOM_DOOR_MAX_FT
    conflicts = sum(1 for y, r in tables_y_radius if abs(y - TEA_ROOM_CORRIDOR_Y_FT) < r + TEA_ROOM_CORRIDOR_HALF_W_FT)
    return (east_ok and south_ok and conflicts == 0), conflicts

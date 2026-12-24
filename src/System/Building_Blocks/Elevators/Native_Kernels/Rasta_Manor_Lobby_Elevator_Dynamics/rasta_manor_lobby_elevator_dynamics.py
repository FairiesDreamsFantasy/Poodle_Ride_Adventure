# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BB_ELV_CAB_W_FT: float = 12.0
PRA_BB_ELV_FLOORS: float = 3.0
PRA_BB_ELV_HUM_HZ: float = 110.0


@dataclass(frozen=True)
class PraBbElvState:
    hoist_velocity_fps: float
    beep_freq_hz: float
    doors_interlocked: bool


def pra_bb_elv_eval(target_floor: float, current_y_ft: float, door_gap_px: float) -> PraBbElvState:
    fl = max(0.0, min(2.0, target_floor))
    target_y = fl * 14.0
    err = target_y - current_y_ft
    doors_interlocked = door_gap_px <= 0.5
    raw_v = (err * 0.65) if doors_interlocked else 0.0
    hoist_velocity_fps = max(-6.5, min(6.5, raw_v))
    beep_freq_hz = PRA_BB_ELV_HUM_HZ + fl * 220.0 + (440.0 if abs(err) < 0.25 else 0.0)
    return PraBbElvState(hoist_velocity_fps=hoist_velocity_fps, beep_freq_hz=beep_freq_hz, doors_interlocked=doors_interlocked)


def pra_bb_elv_verify_invariants() -> bool:
    p = pra_bb_elv_eval(2.0, 0.0, 0.0)
    return p.doors_interlocked and abs(PRA_BB_ELV_CAB_W_FT - 12.0) < 1e-9 and p.hoist_velocity_fps > 4.0

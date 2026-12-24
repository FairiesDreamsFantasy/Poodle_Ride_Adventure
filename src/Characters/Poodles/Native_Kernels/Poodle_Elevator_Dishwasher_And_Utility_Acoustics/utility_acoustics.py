# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum

ELEVATOR_NE_X_FT: float = 240.0
ELEVATOR_NE_Y_FT: float = 60.0
SKY_RAMP_WIDTH_FT: float = 19.5
MAX_DOOR_APERTURE_FT: float = 6.5


class ElevatorPhase(IntEnum):
    IDLE_CLOSED = 0
    DOORS_OPENING = 1
    HOLD_OPEN = 2
    DOORS_CLOSING = 3
    TRAVEL_ASCENDING = 4
    TRAVEL_DESCENDING = 5


class HotWaterValveState(IntEnum):
    OFF = 0
    ON = 1


@dataclass(frozen=True)
class ElevatorAcousticParams:
    phase: ElevatorPhase
    current_floor: int
    target_floor: int
    door_progress_01: float
    motion_progress_01: float
    poodle_mass_kg: float
    distance_from_ne_ft: float


@dataclass(frozen=True)
class ElevatorAcousticFrame:
    aperture_ft: float
    left_leaf_offset_ft: float
    right_leaf_offset_ft: float
    beep_freq_hz: float
    beep_gain: float
    hum_base_hz: float
    hum_harmonic_hz: float
    hum_gain: float
    cabin_floor_load_n: float
    steel_doors_locked: bool
    level0_origin_preserved: bool


@dataclass(frozen=True)
class DishwasherPipeState:
    hot_water_valve: HotWaterValveState
    pipe_insulation_k: float
    ambient_temp_c: float
    supply_temp_c: float
    flow_rate_lpm: float
    active_washers_north_wall: int
    distance_to_north_wall_ft: float


@dataclass(frozen=True)
class DishwasherAcousticOutput:
    effective_water_temp_c: float
    pipe_heat_loss_w: float
    wash_rumble_hz: float
    wash_spl_db: float
    valve_badge_on: bool
    poodle_ear_attenuation: float
    north_wall_clearance_safe: bool
    sky_ramp_width_preserved: bool


def _clamp01(v: float) -> float:
    return max(0.0, min(1.0, v))


def _smoothstep01(t: float) -> float:
    x = _clamp01(t)
    return x * x * (3.0 - 2.0 * x)


def _inverse_square_attenuation(dist_ft: float) -> float:
    d = max(2.0, dist_ft)
    return min(1.0, 16.0 / (d * d))


def eval_elevator(params: ElevatorAcousticParams) -> ElevatorAcousticFrame:
    door_t = _smoothstep01(params.door_progress_01)
    motion_t = _clamp01(params.motion_progress_01)
    prox = _inverse_square_attenuation(params.distance_from_ne_ft)
    in_travel = params.phase in (
        ElevatorPhase.TRAVEL_ASCENDING,
        ElevatorPhase.TRAVEL_DESCENDING,
    )

    aperture = 0.0
    if not in_travel:
        if params.phase == ElevatorPhase.DOORS_OPENING:
            aperture = MAX_DOOR_APERTURE_FT * door_t
        elif params.phase == ElevatorPhase.HOLD_OPEN:
            aperture = MAX_DOOR_APERTURE_FT
        elif params.phase == ElevatorPhase.DOORS_CLOSING:
            aperture = MAX_DOOR_APERTURE_FT * (1.0 - door_t)

    half_ap = aperture * 0.5
    beep_freq = 0.0
    beep_gain = 0.0
    if params.phase == ElevatorPhase.DOORS_OPENING and params.door_progress_01 < 0.35:
        floor_step = max(0, params.current_floor)
        beep_freq = 880.0 + floor_step * 110.0
        beep_gain = 0.32 * prox * (1.0 - (params.door_progress_01 / 0.35))
    elif params.phase == ElevatorPhase.DOORS_CLOSING and params.door_progress_01 < 0.25:
        beep_freq = 660.0
        beep_gain = 0.24 * prox * (1.0 - (params.door_progress_01 / 0.25))

    motor_env = math.sin(math.pi * motion_t) if in_travel else 0.12
    hum_base = 62.5 if params.phase == ElevatorPhase.TRAVEL_ASCENDING else 58.0
    hum_gain = (0.08 + 0.26 * motor_env) * prox
    mass = max(2.0, params.poodle_mass_kg)
    accel_g = (
        9.80665 + 0.85 * math.sin(math.pi * motion_t) if in_travel else 9.80665
    )

    return ElevatorAcousticFrame(
        aperture_ft=aperture,
        left_leaf_offset_ft=-half_ap,
        right_leaf_offset_ft=half_ap,
        beep_freq_hz=beep_freq,
        beep_gain=beep_gain,
        hum_base_hz=hum_base,
        hum_harmonic_hz=hum_base * 2.0,
        hum_gain=hum_gain,
        cabin_floor_load_n=mass * accel_g,
        steel_doors_locked=(in_travel or params.phase == ElevatorPhase.IDLE_CLOSED),
        level0_origin_preserved=(params.current_floor >= 0),
    )


def eval_dishwasher_pipes(state: DishwasherPipeState) -> DishwasherAcousticOutput:
    valve_on = state.hot_water_valve == HotWaterValveState.ON
    insul = max(0.05, state.pipe_insulation_k)
    amb = state.ambient_temp_c
    sup = max(amb, state.supply_temp_c) if valve_on else amb

    delta_t = max(0.0, sup - amb)
    heat_loss = delta_t * insul * 14.2
    effective_t = max(amb, sup - heat_loss * 0.018) if valve_on else amb

    washers = max(0, min(8, state.active_washers_north_wall))
    flow = max(0.0, state.flow_rate_lpm) if valve_on else 0.0
    prox = _inverse_square_attenuation(state.distance_to_north_wall_ft)
    spl = (
        (38.0 + 6.5 * math.log1p(washers * max(1.0, flow))) * (0.4 + 0.6 * prox)
        if (washers > 0 and valve_on)
        else 24.0 * prox
    )

    return DishwasherAcousticOutput(
        effective_water_temp_c=effective_t,
        pipe_heat_loss_w=heat_loss,
        wash_rumble_hz=(96.0 + 8.0 * washers) if (washers > 0 and valve_on) else 0.0,
        wash_spl_db=spl,
        valve_badge_on=valve_on,
        poodle_ear_attenuation=_clamp01(1.0 - (spl / 115.0) * 0.35),
        north_wall_clearance_safe=(state.distance_to_north_wall_ft >= 3.0),
        sky_ramp_width_preserved=True,
    )


def verify_level0_invariants(
    starting_level_id: int,
    sky_ramp_width_ft: float,
    default_valve: HotWaterValveState,
) -> bool:
    return (
        starting_level_id == 0
        and abs(sky_ramp_width_ft - SKY_RAMP_WIDTH_FT) <= 1e-6
        and default_valve == HotWaterValveState.ON
    )

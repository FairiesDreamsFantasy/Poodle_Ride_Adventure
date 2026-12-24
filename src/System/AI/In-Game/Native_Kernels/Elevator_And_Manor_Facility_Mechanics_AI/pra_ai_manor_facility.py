# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (Python 3)."""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum

START_LEVEL_ID = 0
SKY_RAMP_WIDTH_FT = 19.5
ELEVATOR_MIN_FLOOR = 0
ELEVATOR_MAX_FLOOR = 5
FLOOR_HEIGHT_FT = 14.0


class ElevatorState(IntEnum):
    IDLE_CLOSED = 0
    OPENING = 1
    OPEN_HOLD = 2
    CLOSING = 3
    MOVING = 4


class ManorZone(IntEnum):
    FOYER = 0
    SKY_RAMP = 1
    DISHWASHER_ROOM = 2
    TEA_ROOM = 3
    RUGGED_PLAY_FIELD = 4
    SIMULATED_GARDEN = 5
    LOBBY_ELEVATOR = 6


@dataclass(frozen=True)
class PlumbingConfig:
    red_valve_on: bool = True
    supply_temp_c: float = 60.0
    ambient_temp_c: float = 21.0
    pipe_length_ft: float = 24.0
    insulation_r_value: float = 4.0
    active_dishwashers: int = 3
    supply_pressure_psi: float = 55.0


@dataclass(frozen=True)
class PlumbingReport:
    valve_renders_on: bool
    delivered_temp_c: float
    thermal_loss_c: float
    flow_per_unit_gpm: float
    total_flow_gpm: float
    pressure_safe: bool
    thermal_efficient: bool


@dataclass(frozen=True)
class ManorIntegrity:
    starting_level_is_zero: bool
    sky_ramp_exact_width: bool
    elevator_in_ne_quadrant: bool
    dishwasher_valve_on: bool
    all_protected_crafts_valid: bool


class RastaManorFacilityAI:
    """Rasta-Manor NE Lobby Elevator FSM, Dishwasher Room plumbing & Level 0 auditor."""

    def __init__(self, initial_floor: int = 0) -> None:
        f = max(ELEVATOR_MIN_FLOOR, min(ELEVATOR_MAX_FLOOR, initial_floor))
        self.state = ElevatorState.IDLE_CLOSED
        self.current_floor = f
        self.target_floor = f
        self.altitude_ft = float(f) * FLOOR_HEIGHT_FT
        self.velocity_ft_s = 0.0
        self.door_open_ratio = 0.0
        self.hold_timer_sec = 0.0
        self.emit_floor_beep = False
        self.beep_freq_hz = 880.0 + 55.0 * f
        self.motor_hum_gain = 0.0
        self.motor_hum_freq_hz = 60.0

    def call_elevator(self, requested_floor: int) -> bool:
        if requested_floor < ELEVATOR_MIN_FLOOR or requested_floor > ELEVATOR_MAX_FLOOR:
            return False
        self.target_floor = requested_floor
        if self.current_floor == requested_floor and self.state in (ElevatorState.IDLE_CLOSED, ElevatorState.CLOSING):
            self.state = ElevatorState.OPENING
        elif self.current_floor != requested_floor:
            if self.state in (ElevatorState.OPEN_HOLD, ElevatorState.OPENING):
                self.state = ElevatorState.CLOSING
            elif self.state == ElevatorState.IDLE_CLOSED:
                self.state = ElevatorState.MOVING
        return True

    def step_elevator(self, dt_sec: float) -> None:
        if dt_sec <= 0.0:
            return
        door_speed = 0.85
        hold_duration = 3.5
        max_speed = 10.5
        accel = 14.0
        self.emit_floor_beep = False

        if self.state == ElevatorState.IDLE_CLOSED:
            self.velocity_ft_s = 0.0
            self.motor_hum_gain = 0.0
            if self.target_floor != self.current_floor:
                self.state = ElevatorState.MOVING
        elif self.state == ElevatorState.OPENING:
            self.velocity_ft_s = 0.0
            self.motor_hum_gain = 0.08
            self.motor_hum_freq_hz = 92.0
            self.door_open_ratio += door_speed * dt_sec
            if self.door_open_ratio >= 1.0:
                self.door_open_ratio = 1.0
                self.hold_timer_sec = hold_duration
                self.state = ElevatorState.OPEN_HOLD
                self.motor_hum_gain = 0.0
        elif self.state == ElevatorState.OPEN_HOLD:
            self.velocity_ft_s = 0.0
            self.motor_hum_gain = 0.0
            self.hold_timer_sec -= dt_sec
            if self.hold_timer_sec <= 0.0 or self.target_floor != self.current_floor:
                self.hold_timer_sec = 0.0
                self.state = ElevatorState.CLOSING
        elif self.state == ElevatorState.CLOSING:
            self.velocity_ft_s = 0.0
            self.motor_hum_gain = 0.08
            self.motor_hum_freq_hz = 86.0
            self.door_open_ratio -= door_speed * dt_sec
            if self.door_open_ratio <= 0.0:
                self.door_open_ratio = 0.0
                self.motor_hum_gain = 0.0
                self.state = ElevatorState.MOVING if self.target_floor != self.current_floor else ElevatorState.IDLE_CLOSED
        elif self.state == ElevatorState.MOVING:
            target_alt = float(self.target_floor) * FLOOR_HEIGHT_FT
            delta = target_alt - self.altitude_ft
            dist = abs(delta)
            direction = 1.0 if delta >= 0.0 else -1.0
            speed = abs(self.velocity_ft_s)
            brake_dist = (speed * speed) / (2.0 * accel)
            speed = max(1.2, speed - accel * dt_sec) if dist <= brake_dist + 0.25 else min(max_speed, speed + accel * dt_sec)
            step_ft = speed * dt_sec
            prev_floor = round(self.altitude_ft / FLOOR_HEIGHT_FT)
            if step_ft >= dist:
                self.altitude_ft = target_alt
                self.velocity_ft_s = 0.0
                self.current_floor = self.target_floor
                self.emit_floor_beep = True
                self.beep_freq_hz = 880.0 + 55.0 * self.current_floor
                self.motor_hum_gain = 0.0
                self.state = ElevatorState.OPENING
            else:
                self.altitude_ft += direction * step_ft
                self.velocity_ft_s = direction * speed
                new_floor = round(self.altitude_ft / FLOOR_HEIGHT_FT)
                if new_floor != prev_floor:
                    self.current_floor = max(ELEVATOR_MIN_FLOOR, min(ELEVATOR_MAX_FLOOR, new_floor))
                    self.emit_floor_beep = True
                    self.beep_freq_hz = 740.0 + 45.0 * self.current_floor
                self.motor_hum_gain = 0.14 + 0.12 * (speed / max_speed)
                self.motor_hum_freq_hz = 58.0 + 24.0 * (speed / max_speed)

    @staticmethod
    def is_ne_corner(x_ft: float, y_ft: float, lobby_w_ft: float, lobby_h_ft: float) -> bool:
        return lobby_w_ft > 0.0 and lobby_h_ft > 0.0 and 0.65 * lobby_w_ft <= x_ft <= lobby_w_ft and 0.0 <= y_ft <= 0.35 * lobby_h_ft

    @staticmethod
    def evaluate_dishwasher_pipes(cfg: PlumbingConfig) -> PlumbingReport:
        units = max(0, min(8, cfg.active_dishwashers))
        if not cfg.red_valve_on:
            return PlumbingReport(False, cfg.ambient_temp_c, 0.0, 0.0, 0.0, True, False)
        r_val = max(0.5, cfg.insulation_r_value)
        len_ft = max(0.0, cfg.pipe_length_ft)
        pressure = max(0.0, cfg.supply_pressure_psi)
        delivered = cfg.ambient_temp_c + (cfg.supply_temp_c - cfg.ambient_temp_c) * math.exp(-(0.028 / r_val) * len_ft)
        loss = cfg.supply_temp_c - delivered
        base_gpm = 2.4 * math.sqrt(pressure / 50.0)
        per_unit = 0.0 if units == 0 else min(2.2, (base_gpm * 1.85) / (0.85 + units))
        return PlumbingReport(
            True, delivered, loss, per_unit, per_unit * units,
            35.0 <= pressure <= 80.0, loss <= 4.5 and delivered >= 52.0,
        )

    @staticmethod
    def zone_is_outdoor(zone: ManorZone) -> bool:
        return zone in (ManorZone.RUGGED_PLAY_FIELD, ManorZone.SIMULATED_GARDEN)

    @staticmethod
    def audit_level0(
        configured_start_level: int,
        sky_ramp_width_ft: float,
        elev_x: float,
        elev_y: float,
        lobby_w: float,
        lobby_h: float,
        dishwasher_valve_on: bool,
    ) -> ManorIntegrity:
        s0 = configured_start_level == START_LEVEL_ID
        ramp = abs(sky_ramp_width_ft - SKY_RAMP_WIDTH_FT) <= 1e-6
        ne = RastaManorFacilityAI.is_ne_corner(elev_x, elev_y, lobby_w, lobby_h)
        return ManorIntegrity(s0, ramp, ne, dishwasher_valve_on, s0 and ramp and ne and dishwasher_valve_on)

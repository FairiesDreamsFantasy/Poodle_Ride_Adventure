// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (Rust)

pub const START_LEVEL_ID: i32 = 0;
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const ELEVATOR_MIN_FLOOR: i32 = 0;
pub const ELEVATOR_MAX_FLOOR: i32 = 5;
pub const FLOOR_HEIGHT_FT: f64 = 14.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum ElevatorState {
    IdleClosed = 0,
    Opening = 1,
    OpenHold = 2,
    Closing = 3,
    Moving = 4,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum ManorZone {
    Foyer = 0,
    SkyRamp = 1,
    DishwasherRoom = 2,
    TeaRoom = 3,
    RuggedPlayField = 4,
    SimulatedGarden = 5,
    LobbyElevator = 6,
}

#[derive(Debug, Clone, Copy)]
pub struct PlumbingConfig {
    pub red_valve_on: bool,
    pub supply_temp_c: f64,
    pub ambient_temp_c: f64,
    pub pipe_length_ft: f64,
    pub insulation_r_value: f64,
    pub active_dishwashers: u32,
    pub supply_pressure_psi: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct PlumbingReport {
    pub valve_renders_on: bool,
    pub delivered_temp_c: f64,
    pub thermal_loss_c: f64,
    pub flow_per_unit_gpm: f64,
    pub total_flow_gpm: f64,
    pub pressure_safe: bool,
    pub thermal_efficient: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct ManorIntegrity {
    pub starting_level_is_zero: bool,
    pub sky_ramp_exact_width: bool,
    pub elevator_in_ne_quadrant: bool,
    pub dishwasher_valve_on: bool,
    pub all_protected_crafts_valid: bool,
}

pub struct RastaManorFacilityAI {
    pub state: ElevatorState,
    pub current_floor: i32,
    pub target_floor: i32,
    pub altitude_ft: f64,
    pub velocity_ft_s: f64,
    pub door_open_ratio: f64,
    pub hold_timer_sec: f64,
    pub emit_floor_beep: bool,
    pub beep_freq_hz: f64,
    pub motor_hum_gain: f64,
    pub motor_hum_freq_hz: f64,
}

impl RastaManorFacilityAI {
    pub fn new(initial_floor: i32) -> Self {
        let f = initial_floor.clamp(ELEVATOR_MIN_FLOOR, ELEVATOR_MAX_FLOOR);
        Self {
            state: ElevatorState::IdleClosed,
            current_floor: f,
            target_floor: f,
            altitude_ft: f64::from(f) * FLOOR_HEIGHT_FT,
            velocity_ft_s: 0.0,
            door_open_ratio: 0.0,
            hold_timer_sec: 0.0,
            emit_floor_beep: false,
            beep_freq_hz: 880.0 + 55.0 * f64::from(f),
            motor_hum_gain: 0.0,
            motor_hum_freq_hz: 60.0,
        }
    }

    pub fn call_elevator(&mut self, requested_floor: i32) -> bool {
        if !(ELEVATOR_MIN_FLOOR..=ELEVATOR_MAX_FLOOR).contains(&requested_floor) {
            return false;
        }
        self.target_floor = requested_floor;
        if self.current_floor == requested_floor
            && matches!(self.state, ElevatorState::IdleClosed | ElevatorState::Closing)
        {
            self.state = ElevatorState::Opening;
        } else if self.current_floor != requested_floor {
            if matches!(self.state, ElevatorState::OpenHold | ElevatorState::Opening) {
                self.state = ElevatorState::Closing;
            } else if self.state == ElevatorState::IdleClosed {
                self.state = ElevatorState::Moving;
            }
        }
        true
    }

    pub fn step_elevator(&mut self, dt_sec: f64) {
        if dt_sec <= 0.0 {
            return;
        }
        const DOOR_SPEED: f64 = 0.85;
        const HOLD_DURATION: f64 = 3.5;
        const MAX_SPEED: f64 = 10.5;
        const ACCEL: f64 = 14.0;
        self.emit_floor_beep = false;

        match self.state {
            ElevatorState::IdleClosed => {
                self.velocity_ft_s = 0.0;
                self.motor_hum_gain = 0.0;
                if self.target_floor != self.current_floor {
                    self.state = ElevatorState::Moving;
                }
            }
            ElevatorState::Opening => {
                self.velocity_ft_s = 0.0;
                self.motor_hum_gain = 0.08;
                self.motor_hum_freq_hz = 92.0;
                self.door_open_ratio += DOOR_SPEED * dt_sec;
                if self.door_open_ratio >= 1.0 {
                    self.door_open_ratio = 1.0;
                    self.hold_timer_sec = HOLD_DURATION;
                    self.state = ElevatorState::OpenHold;
                    self.motor_hum_gain = 0.0;
                }
            }
            ElevatorState::OpenHold => {
                self.velocity_ft_s = 0.0;
                self.motor_hum_gain = 0.0;
                self.hold_timer_sec -= dt_sec;
                if self.hold_timer_sec <= 0.0 || self.target_floor != self.current_floor {
                    self.hold_timer_sec = 0.0;
                    self.state = ElevatorState::Closing;
                }
            }
            ElevatorState::Closing => {
                self.velocity_ft_s = 0.0;
                self.motor_hum_gain = 0.08;
                self.motor_hum_freq_hz = 86.0;
                self.door_open_ratio -= DOOR_SPEED * dt_sec;
                if self.door_open_ratio <= 0.0 {
                    self.door_open_ratio = 0.0;
                    self.motor_hum_gain = 0.0;
                    self.state = if self.target_floor != self.current_floor {
                        ElevatorState::Moving
                    } else {
                        ElevatorState::IdleClosed
                    };
                }
            }
            ElevatorState::Moving => {
                let target_alt = f64::from(self.target_floor) * FLOOR_HEIGHT_FT;
                let delta = target_alt - self.altitude_ft;
                let dist = delta.abs();
                let dir = if delta >= 0.0 { 1.0 } else { -1.0 };
                let mut speed = self.velocity_ft_s.abs();
                let brake_dist = (speed * speed) / (2.0 * ACCEL);
                speed = if dist <= brake_dist + 0.25 {
                    (speed - ACCEL * dt_sec).max(1.2)
                } else {
                    (speed + ACCEL * dt_sec).min(MAX_SPEED)
                };
                let step_ft = speed * dt_sec;
                let prev_floor = (self.altitude_ft / FLOOR_HEIGHT_FT).round() as i32;
                if step_ft >= dist {
                    self.altitude_ft = target_alt;
                    self.velocity_ft_s = 0.0;
                    self.current_floor = self.target_floor;
                    self.emit_floor_beep = true;
                    self.beep_freq_hz = 880.0 + 55.0 * f64::from(self.current_floor);
                    self.motor_hum_gain = 0.0;
                    self.state = ElevatorState::Opening;
                } else {
                    self.altitude_ft += dir * step_ft;
                    self.velocity_ft_s = dir * speed;
                    let new_floor = (self.altitude_ft / FLOOR_HEIGHT_FT).round() as i32;
                    if new_floor != prev_floor {
                        self.current_floor = new_floor.clamp(ELEVATOR_MIN_FLOOR, ELEVATOR_MAX_FLOOR);
                        self.emit_floor_beep = true;
                        self.beep_freq_hz = 740.0 + 45.0 * f64::from(self.current_floor);
                    }
                    self.motor_hum_gain = 0.14 + 0.12 * (speed / MAX_SPEED);
                    self.motor_hum_freq_hz = 58.0 + 24.0 * (speed / MAX_SPEED);
                }
            }
        }
    }

    pub fn is_ne_corner(x_ft: f64, y_ft: f64, lobby_w_ft: f64, lobby_h_ft: f64) -> bool {
        lobby_w_ft > 0.0
            && lobby_h_ft > 0.0
            && x_ft >= 0.65 * lobby_w_ft
            && x_ft <= lobby_w_ft
            && y_ft >= 0.0
            && y_ft <= 0.35 * lobby_h_ft
    }

    pub fn evaluate_dishwasher_pipes(cfg: &PlumbingConfig) -> PlumbingReport {
        let units = cfg.active_dishwashers.min(8);
        if !cfg.red_valve_on {
            return PlumbingReport {
                valve_renders_on: false,
                delivered_temp_c: cfg.ambient_temp_c,
                thermal_loss_c: 0.0,
                flow_per_unit_gpm: 0.0,
                total_flow_gpm: 0.0,
                pressure_safe: true,
                thermal_efficient: false,
            };
        }
        let r_val = cfg.insulation_r_value.max(0.5);
        let len_ft = cfg.pipe_length_ft.max(0.0);
        let pressure = cfg.supply_pressure_psi.max(0.0);
        let delivered =
            cfg.ambient_temp_c + (cfg.supply_temp_c - cfg.ambient_temp_c) * (-(0.028 / r_val) * len_ft).exp();
        let loss = cfg.supply_temp_c - delivered;
        let base_gpm = 2.4 * (pressure / 50.0).sqrt();
        let per_unit = if units == 0 {
            0.0
        } else {
            ((base_gpm * 1.85) / (0.85 + f64::from(units))).min(2.2)
        };
        PlumbingReport {
            valve_renders_on: true,
            delivered_temp_c: delivered,
            thermal_loss_c: loss,
            flow_per_unit_gpm: per_unit,
            total_flow_gpm: per_unit * f64::from(units),
            pressure_safe: (35.0..=80.0).contains(&pressure),
            thermal_efficient: loss <= 4.5 && delivered >= 52.0,
        }
    }

    pub fn zone_is_outdoor(zone: ManorZone) -> bool {
        matches!(zone, ManorZone::RuggedPlayField | ManorZone::SimulatedGarden)
    }

    pub fn audit_level0(
        configured_start_level: i32,
        sky_ramp_width_ft: f64,
        elev_x: f64,
        elev_y: f64,
        lobby_w: f64,
        lobby_h: f64,
        dishwasher_valve_on: bool,
    ) -> ManorIntegrity {
        let s0 = configured_start_level == START_LEVEL_ID;
        let ramp = (sky_ramp_width_ft - SKY_RAMP_WIDTH_FT).abs() <= 1e-6;
        let ne = Self::is_ne_corner(elev_x, elev_y, lobby_w, lobby_h);
        ManorIntegrity {
            starting_level_is_zero: s0,
            sky_ramp_exact_width: ramp,
            elevator_in_ne_quadrant: ne,
            dishwasher_valve_on,
            all_protected_crafts_valid: s0 && ramp && ne && dishwasher_valve_on,
        }
    }
}

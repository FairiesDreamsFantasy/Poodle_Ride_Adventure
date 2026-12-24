// SPDX-License-Identifier: GPL-3.0-or-later

pub const ELEVATOR_NE_X_FT: f64 = 240.0;
pub const ELEVATOR_NE_Y_FT: f64 = 60.0;
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const MAX_DOOR_APERTURE_FT: f64 = 6.5;

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ElevatorPhase {
    IdleClosed = 0,
    DoorsOpening = 1,
    HoldOpen = 2,
    DoorsClosing = 3,
    TravelAscending = 4,
    TravelDescending = 5,
}

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HotWaterValveState {
    Off = 0,
    On = 1,
}

#[derive(Clone, Copy, Debug)]
pub struct ElevatorAcousticParams {
    pub phase: ElevatorPhase,
    pub current_floor: i32,
    pub target_floor: i32,
    pub door_progress_01: f64,
    pub motion_progress_01: f64,
    pub poodle_mass_kg: f64,
    pub distance_from_ne_ft: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct ElevatorAcousticFrame {
    pub aperture_ft: f64,
    pub left_leaf_offset_ft: f64,
    pub right_leaf_offset_ft: f64,
    pub beep_freq_hz: f64,
    pub beep_gain: f64,
    pub hum_base_hz: f64,
    pub hum_harmonic_hz: f64,
    pub hum_gain: f64,
    pub cabin_floor_load_n: f64,
    pub steel_doors_locked: bool,
    pub level0_origin_preserved: bool,
}

#[derive(Clone, Copy, Debug)]
pub struct DishwasherPipeState {
    pub hot_water_valve: HotWaterValveState,
    pub pipe_insulation_k: f64,
    pub ambient_temp_c: f64,
    pub supply_temp_c: f64,
    pub flow_rate_lpm: f64,
    pub active_washers_north_wall: i32,
    pub distance_to_north_wall_ft: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct DishwasherAcousticOutput {
    pub effective_water_temp_c: f64,
    pub pipe_heat_loss_w: f64,
    pub wash_rumble_hz: f64,
    pub wash_spl_db: f64,
    pub valve_badge_on: bool,
    pub poodle_ear_attenuation: f64,
    pub north_wall_clearance_safe: bool,
    pub sky_ramp_width_preserved: bool,
}

fn clamp01(v: f64) -> f64 {
    v.clamp(0.0, 1.0)
}

fn smoothstep01(t: f64) -> f64 {
    let x = clamp01(t);
    x * x * (3.0 - 2.0 * x)
}

fn inverse_square_attenuation(dist_ft: f64) -> f64 {
    let d = dist_ft.max(2.0);
    (16.0 / (d * d)).min(1.0)
}

pub fn eval_elevator(params: &ElevatorAcousticParams) -> ElevatorAcousticFrame {
    let door_t = smoothstep01(params.door_progress_01);
    let motion_t = clamp01(params.motion_progress_01);
    let prox = inverse_square_attenuation(params.distance_from_ne_ft);
    let in_travel = matches!(
        params.phase,
        ElevatorPhase::TravelAscending | ElevatorPhase::TravelDescending
    );

    let aperture = if in_travel {
        0.0
    } else {
        match params.phase {
            ElevatorPhase::DoorsOpening => MAX_DOOR_APERTURE_FT * door_t,
            ElevatorPhase::HoldOpen => MAX_DOOR_APERTURE_FT,
            ElevatorPhase::DoorsClosing => MAX_DOOR_APERTURE_FT * (1.0 - door_t),
            _ => 0.0,
        }
    };

    let half_ap = aperture * 0.5;
    let mut beep_freq = 0.0;
    let mut beep_gain = 0.0;
    if params.phase == ElevatorPhase::DoorsOpening && params.door_progress_01 < 0.35 {
        let floor_step = params.current_floor.max(0) as f64;
        beep_freq = 880.0 + floor_step * 110.0;
        beep_gain = 0.32 * prox * (1.0 - (params.door_progress_01 / 0.35));
    } else if params.phase == ElevatorPhase::DoorsClosing && params.door_progress_01 < 0.25 {
        beep_freq = 660.0;
        beep_gain = 0.24 * prox * (1.0 - (params.door_progress_01 / 0.25));
    }

    let motor_env = if in_travel {
        (std::f64::consts::PI * motion_t).sin()
    } else {
        0.12
    };
    let hum_base = if params.phase == ElevatorPhase::TravelAscending {
        62.5
    } else {
        58.0
    };
    let hum_gain = (0.08 + 0.26 * motor_env) * prox;
    let mass = params.poodle_mass_kg.max(2.0);
    let accel_g = if in_travel {
        9.80665 + 0.85 * (std::f64::consts::PI * motion_t).sin()
    } else {
        9.80665
    };

    ElevatorAcousticFrame {
        aperture_ft: aperture,
        left_leaf_offset_ft: -half_ap,
        right_leaf_offset_ft: half_ap,
        beep_freq_hz: beep_freq,
        beep_gain,
        hum_base_hz: hum_base,
        hum_harmonic_hz: hum_base * 2.0,
        hum_gain,
        cabin_floor_load_n: mass * accel_g,
        steel_doors_locked: in_travel || params.phase == ElevatorPhase::IdleClosed,
        level0_origin_preserved: params.current_floor >= 0,
    }
}

pub fn eval_dishwasher_pipes(state: &DishwasherPipeState) -> DishwasherAcousticOutput {
    let valve_on = state.hot_water_valve == HotWaterValveState::On;
    let insul = state.pipe_insulation_k.max(0.05);
    let amb = state.ambient_temp_c;
    let sup = if valve_on {
        state.supply_temp_c.max(amb)
    } else {
        amb
    };

    let delta_t = (sup - amb).max(0.0);
    let heat_loss = delta_t * insul * 14.2;
    let effective_t = if valve_on {
        (sup - heat_loss * 0.018).max(amb)
    } else {
        amb
    };

    let washers = state.active_washers_north_wall.clamp(0, 8);
    let flow = if valve_on {
        state.flow_rate_lpm.max(0.0)
    } else {
        0.0
    };
    let prox = inverse_square_attenuation(state.distance_to_north_wall_ft);
    let spl = if washers > 0 && valve_on {
        (38.0 + 6.5 * ((washers as f64) * flow.max(1.0)).ln_1p()) * (0.4 + 0.6 * prox)
    } else {
        24.0 * prox
    };

    DishwasherAcousticOutput {
        effective_water_temp_c: effective_t,
        pipe_heat_loss_w: heat_loss,
        wash_rumble_hz: if washers > 0 && valve_on {
            96.0 + 8.0 * (washers as f64)
        } else {
            0.0
        },
        wash_spl_db: spl,
        valve_badge_on: valve_on,
        poodle_ear_attenuation: clamp01(1.0 - (spl / 115.0) * 0.35),
        north_wall_clearance_safe: state.distance_to_north_wall_ft >= 3.0,
        sky_ramp_width_preserved: true,
    }
}

pub fn verify_level0_invariants(
    starting_level_id: i32,
    sky_ramp_width_ft: f64,
    default_valve: HotWaterValveState,
) -> bool {
    starting_level_id == 0
        && (sky_ramp_width_ft - SKY_RAMP_WIDTH_FT).abs() <= 1e-6
        && default_valve == HotWaterValveState::On
}

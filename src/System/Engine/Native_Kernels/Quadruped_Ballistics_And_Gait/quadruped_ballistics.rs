// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (Rust)

use std::f64::consts::TAU;

pub const GRAVITY_FT_S2: f64 = 32.1740485564;
pub const FT_TO_METERS: f64 = 0.3048;
pub const FORELIMB_LOAD_FRACTION: f64 = 0.62;
pub const HINDLIMB_LOAD_FRACTION: f64 = 0.38;
pub const STD_A_GALLOP_PERIOD_MS: f64 = 400.0;
pub const STD_AA_GALLOP_PERIOD_MS: f64 = 300.0;

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum PoodleLineage {
    AbigayRoseKone = 0,
    AnninneAmelia = 1,
    DymondDaisy = 2,
    AbigailMarigold = 3,
    ClassicWhite = 4,
    BabylonianOlgaOlivia = 90,
    BabylonianPriscilla = 91,
}

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum GaitMode {
    Idle,
    VerySlowWalkNyhabinghi,
    SlowWalkNyhabinghi,
    Walk,
    Trot,
    Canter,
    Gallop,
}

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum JumpKind {
    None,
    Standing,
    Forward,
    Running,
}

#[derive(Clone, Debug)]
pub struct GaitMetrics {
    pub cycle_period_ms: f64,
    pub speed_ft_s: f64,
    pub stride_length_ft: f64,
    pub poodle_y_offset_ft: f64,
    pub rider_y_offset_ft: f64,
    pub head_y_offset_ft: f64,
    pub phase_0_to_1: f64,
    pub beat_index: i32,
    pub step_unit_0_to_15: i32,
    pub footfall_triggered: bool,
}

#[derive(Clone, Debug)]
pub struct LandingTelemetry {
    pub touchdown_vz_ft_s: f64,
    pub forelimb_impulse_ns: f64,
    pub hindlimb_impulse_ns: f64,
    pub landing_kinetic_j: f64,
}

pub fn is_babylonian(l: PoodleLineage) -> bool {
    matches!(l, PoodleLineage::BabylonianOlgaOlivia | PoodleLineage::BabylonianPriscilla)
}

pub fn gallop_period_ms(l: PoodleLineage) -> f64 {
    if is_babylonian(l) { return 0.0; }
    if l == PoodleLineage::AbigailMarigold { STD_AA_GALLOP_PERIOD_MS } else { STD_A_GALLOP_PERIOD_MS }
}

pub fn compute_apex_ft(vz0: f64) -> f64 {
    if vz0.is_finite() && vz0 > 0.0 { (vz0 * vz0) / (2.0 * GRAVITY_FT_S2) } else { 0.0 }
}

pub fn compute_flight_time_sec(vz0: f64) -> f64 {
    if vz0.is_finite() && vz0 > 0.0 { (2.0 * vz0) / GRAVITY_FT_S2 } else { 0.0 }
}

fn beat_for_phase(mode: GaitMode, phase: f64) -> i32 {
    match mode {
        GaitMode::Gallop | GaitMode::Canter => {
            if phase < 0.28 { 1 } else if phase < 0.60 { 2 } else { 3 }
        }
        _ => ((phase * 4.0) as i32 + 1).min(4),
    }
}

pub fn evaluate_gait(lineage: PoodleLineage, mode: GaitMode, elapsed_ms: f64,
                     prev_elapsed_ms: f64, rider_lean_ratio: f64) -> Option<GaitMetrics> {
    if is_babylonian(lineage) { return None; }
    let period = match mode {
        GaitMode::Idle => 1000.0,
        GaitMode::VerySlowWalkNyhabinghi => 1200.0,
        GaitMode::SlowWalkNyhabinghi => 900.0,
        GaitMode::Walk => 680.0,
        GaitMode::Trot => 520.0,
        GaitMode::Canter => 450.0,
        GaitMode::Gallop => gallop_period_ms(lineage),
    };
    let scale = if lineage == PoodleLineage::AbigailMarigold { 1.12 } else { 1.0 };
    let speed = match mode {
        GaitMode::Idle => 0.0,
        GaitMode::VerySlowWalkNyhabinghi => 2.4 * scale,
        GaitMode::SlowWalkNyhabinghi => 4.2 * scale,
        GaitMode::Walk => 7.5 * scale,
        GaitMode::Trot => 12.0 * scale,
        GaitMode::Canter => 17.5 * scale,
        GaitMode::Gallop => 24.0 * scale,
    };
    let amp = match mode {
        GaitMode::Idle => 0.02,
        GaitMode::VerySlowWalkNyhabinghi => 0.06,
        GaitMode::SlowWalkNyhabinghi => 0.09,
        GaitMode::Walk => 0.14,
        GaitMode::Trot => 0.24,
        GaitMode::Canter => 0.34,
        GaitMode::Gallop => 0.46,
    };
    let t_now = if elapsed_ms.is_finite() { elapsed_ms.max(0.0) } else { 0.0 };
    let t_prev = if prev_elapsed_ms.is_finite() { prev_elapsed_ms.max(0.0) } else { 0.0 };
    let phase = (t_now % period) / period;
    let prev_phase = (t_prev % period) / period;
    let poodle_y = amp * (TAU * phase).sin();
    let lean = if rider_lean_ratio.is_finite() { rider_lean_ratio.clamp(0.0, 1.0) } else { 0.0 };
    let beat_now = beat_for_phase(mode, phase);
    let beat_prev = beat_for_phase(mode, prev_phase);
    let step_unit = ((phase * 16.0).floor() as i32).clamp(0, 15);
    Some(GaitMetrics {
        cycle_period_ms: period,
        speed_ft_s: speed,
        stride_length_ft: speed * period / 1000.0,
        poodle_y_offset_ft: poodle_y,
        rider_y_offset_ft: poodle_y - 0.38 * lean,
        head_y_offset_ft: poodle_y,
        phase_0_to_1: phase,
        beat_index: beat_now,
        step_unit_0_to_15: step_unit,
        footfall_triggered: mode != GaitMode::Idle && (beat_now != beat_prev || phase < prev_phase),
    })
}

pub struct QuadrupedBallisticBody {
    pub lineage: PoodleLineage,
    pub jump_kind: JumpKind,
    pub airborne: bool,
    pub mass_kg: f64,
    pub x_ft: f64,
    pub y_ft: f64,
    pub z_ft: f64,
    pub vx_ft_s: f64,
    pub vy_ft_s: f64,
    pub vz_ft_s: f64,
    pub peak_alt_ft: f64,
}

impl QuadrupedBallisticBody {
    pub fn new(lineage: PoodleLineage, mass_kg: f64, x_ft: f64, y_ft: f64) -> Self {
        Self {
            lineage, jump_kind: JumpKind::None, airborne: false,
            mass_kg: mass_kg.clamp(12.0, 180.0),
            x_ft, y_ft, z_ft: 0.0, vx_ft_s: 0.0, vy_ft_s: 0.0, vz_ft_s: 0.0, peak_alt_ft: 0.0,
        }
    }

    pub fn launch(&mut self, kind: JumpKind, heading_rad: f64, ground_speed_ft_s: f64, boost: f64) -> bool {
        if is_babylonian(self.lineage) || kind == JumpKind::None { return false; }
        let mut spd = ground_speed_ft_s.clamp(0.0, 48.0);
        let (base_vz, mult) = match kind {
            JumpKind::Standing => (15.2, 0.0),
            JumpKind::Forward => { spd = spd.max(6.0); (16.4, 1.05) }
            JumpKind::Running => { spd = spd.max(14.0); (19.6, 1.18) }
            JumpKind::None => return false,
        };
        let vz0 = (base_vz + boost).clamp(6.0, 38.0);
        let vh = spd * mult;
        self.jump_kind = kind;
        self.airborne = true;
        self.z_ft = 0.0;
        self.vx_ft_s = vh * heading_rad.cos();
        self.vy_ft_s = vh * heading_rad.sin();
        self.vz_ft_s = vz0;
        self.peak_alt_ft = compute_apex_ft(vz0);
        true
    }

    pub fn step(&mut self, dt_sec: f64) -> Option<LandingTelemetry> {
        if is_babylonian(self.lineage) || !self.airborne { return None; }
        let dt = dt_sec.clamp(0.0, 0.1);
        if dt <= 0.0 { return None; }
        let drag = (-0.018 * dt).exp();
        let (nvx, nvy, nvz) = (self.vx_ft_s * drag, self.vy_ft_s * drag, self.vz_ft_s - GRAVITY_FT_S2 * dt);
        let (avx, avy, avz) = (0.5 * (self.vx_ft_s + nvx), 0.5 * (self.vy_ft_s + nvy), 0.5 * (self.vz_ft_s + nvz));
        let nz = self.z_ft + avz * dt;
        self.peak_alt_ft = self.peak_alt_ft.max(nz);
        if nz <= 0.0 && self.vz_ft_s <= 0.0 {
            let frac = if self.z_ft > 0.0 && (self.z_ft - nz) > 1e-9 {
                (self.z_ft / (self.z_ft - nz)).clamp(0.0, 1.0)
            } else { 1.0 };
            let sub_dt = dt * frac;
            self.x_ft += avx * sub_dt;
            self.y_ft += avy * sub_dt;
            self.z_ft = 0.0;
            let imp_ft_s = (self.vz_ft_s - GRAVITY_FT_S2 * sub_dt).abs();
            let imp_m_s = imp_ft_s * FT_TO_METERS;
            let total_imp = self.mass_kg * imp_m_s;
            self.vz_ft_s = 0.0;
            self.airborne = false;
            self.jump_kind = JumpKind::None;
            return Some(LandingTelemetry {
                touchdown_vz_ft_s: imp_ft_s,
                forelimb_impulse_ns: total_imp * FORELIMB_LOAD_FRACTION,
                hindlimb_impulse_ns: total_imp * HINDLIMB_LOAD_FRACTION,
                landing_kinetic_j: 0.5 * self.mass_kg * imp_m_s * imp_m_s,
            });
        }
        self.x_ft += avx * dt;
        self.y_ft += avy * dt;
        self.z_ft = nz;
        self.vx_ft_s = nvx;
        self.vy_ft_s = nvy;
        self.vz_ft_s = nvz;
        None
    }

    pub fn cancel_on_pause_or_exit(&mut self) {
        self.airborne = false;
        self.jump_kind = JumpKind::None;
        self.z_ft = 0.0; self.vx_ft_s = 0.0; self.vy_ft_s = 0.0; self.vz_ft_s = 0.0;
    }
}

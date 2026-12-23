// SPDX-License-Identifier: GPL-3.0-or-later

pub const GAIT_STEP_DIVISIONS: u32 = 16;
pub const GALLOP_STD_A_MS: f64 = 400.0;
pub const GALLOP_STD_AA_MS: f64 = 300.0;
pub const NYHABINGHI_SLOW_MS: f64 = 820.0;
pub const NYHABINGHI_VERY_SLOW_MS: f64 = 1180.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum GaitStandard {
    StandardA,
    StandardAA,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum GaitRegime {
    Stand,
    NyhabinghiVerySlow,
    NyhabinghiSlow,
    Gallop123,
}

#[derive(Debug, Clone, Copy)]
pub struct QuadrupedFrame {
    pub master_phase_norm: f64,
    pub step_unit_16: u32,
    pub beat_123: u32,
    pub poodle_y_offset: f64,
    pub head_y_offset: f64,
}

pub fn nyhabinghi_groove(phase_norm: f64, very_slow: bool) -> f64 {
    let p = phase_norm.rem_euclid(1.0);
    let w = if very_slow { 0.085 } else { 0.065 };
    let inv2 = 1.0 / (2.0 * w * w);
    let a1 = (-(p * p) * inv2).exp();
    let a2 = 0.72 * (-(p - 0.3125).powi(2) * inv2).exp();
    let a3 = 0.90 * (-(p - 0.6250).powi(2) * inv2).exp();
    (a1 + a2 + a3).min(1.0)
}

pub fn advance_quadruped_gait(
    phase_norm: &mut f64,
    std_mode: GaitStandard,
    regime: GaitRegime,
    dt_ms: f64,
) -> QuadrupedFrame {
    let period = match regime {
        GaitRegime::NyhabinghiVerySlow => NYHABINGHI_VERY_SLOW_MS,
        GaitRegime::NyhabinghiSlow => NYHABINGHI_SLOW_MS,
        GaitRegime::Gallop123 => match std_mode {
            GaitStandard::StandardAA => GALLOP_STD_AA_MS,
            GaitStandard::StandardA => GALLOP_STD_A_MS,
        },
        GaitRegime::Stand => 1600.0,
    };
    *phase_norm = (*phase_norm + dt_ms.max(0.0) / period).rem_euclid(1.0);
    let p = *phase_norm;
    let step_unit_16 = ((p * 16.0).floor() as u32) & 15;
    let beat_123 = if p >= 2.0 / 3.0 { 3 } else if p >= 1.0 / 3.0 { 2 } else { 1 };
    let poodle_y = match regime {
        GaitRegime::Gallop123 => 3.20 * (0.68 * (2.0 * std::f64::consts::PI * p).sin()
            + 0.32 * (6.0 * std::f64::consts::PI * p - 0.22).sin()),
        GaitRegime::NyhabinghiSlow => 1.75 * nyhabinghi_groove(p, false),
        GaitRegime::NyhabinghiVerySlow => 1.15 * nyhabinghi_groove(p, true),
        GaitRegime::Stand => 0.40 * (2.0 * std::f64::consts::PI * p).sin(),
    };
    QuadrupedFrame {
        master_phase_norm: p,
        step_unit_16,
        beat_123,
        poodle_y_offset: poodle_y,
        head_y_offset: poodle_y,
    }
}

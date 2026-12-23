// SPDX-License-Identifier: GPL-3.0-or-later

pub const ABIGAY_BARK_MAIN_GAIN: f64 = 0.5125;
pub const ABIGAY_PETTING_GAIN: f64 = 1.040;
pub const ABIGAY_GALLOP_PERIOD_MS: f64 = 400.0;
pub const ABIGAY_ECHO_PRIMARY_MS: f64 = 150.0;
pub const ABIGAY_ECHO_SECONDARY_MS: f64 = 300.0;
pub const ABIGAY_DRY_NOSE_ROUGHNESS: f64 = 0.140;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AbigayGaitMode {
    Idle,
    NyhabinghiVerySlow,
    NyhabinghiSlow,
    Gallop123,
    JumpArc,
}

#[derive(Debug, Clone, Copy)]
pub struct AbigayKineticsState {
    pub phase_norm: f64,
    pub poodle_y_offset: f64,
    pub rider_lean_y_offset: f64,
    pub head_y_offset: f64,
    pub nose_mirror_radiance: f64,
    pub beat_123: u32,
}

impl Default for AbigayKineticsState {
    fn default() -> Self {
        Self {
            phase_norm: 0.0,
            poodle_y_offset: 0.0,
            rider_lean_y_offset: 0.0,
            head_y_offset: 0.0,
            nose_mirror_radiance: 1.0,
            beat_123: 1,
        }
    }
}

pub fn dry_nose_mirror_brdf(cos_half_angle: f64, roughness: f64) -> f64 {
    let ndh = cos_half_angle.clamp(0.0, 1.0);
    let r = if roughness > 0.05 { roughness } else { ABIGAY_DRY_NOSE_ROUGHNESS };
    let alpha = r * r;
    let a2 = alpha * alpha;
    let denom = (ndh * ndh) * (a2 - 1.0) + 1.0;
    let ndf = a2 / (std::f64::consts::PI * denom * denom);
    let fresnel = 0.042 + 0.958 * (1.0 - ndh).powi(5);
    (ndf * fresnel) / (1.0 + ndf * 0.08)
}

pub fn nyhabinghi_rhythm(phase_norm: f64, very_slow: bool) -> f64 {
    let p = phase_norm.rem_euclid(1.0);
    let sigma = if very_slow { 0.085 } else { 0.065 };
    let two_var = 2.0 * sigma * sigma;
    let e1 = -(p * p / two_var);
    let e2 = -((p - 0.3125).powi(2) / two_var);
    let e3 = -((p - 0.6250).powi(2) / two_var);
    (e1.exp() + 0.72 * e2.exp() + 0.90 * e3.exp()).clamp(0.0, 1.0)
}

impl AbigayKineticsState {
    pub fn step(
        &mut self,
        mode: AbigayGaitMode,
        dt_ms: f64,
        rider_lean_y: f64,
        cos_half_angle: f64,
    ) {
        let period = match mode {
            AbigayGaitMode::Gallop123 => ABIGAY_GALLOP_PERIOD_MS,
            AbigayGaitMode::NyhabinghiSlow => 820.0,
            AbigayGaitMode::NyhabinghiVerySlow => 1180.0,
            AbigayGaitMode::JumpArc => 400.0,
            AbigayGaitMode::Idle => 1600.0,
        };
        self.phase_norm = (self.phase_norm + dt_ms.max(0.0) / period).rem_euclid(1.0);
        self.rider_lean_y_offset = rider_lean_y;
        self.beat_123 = if self.phase_norm >= 2.0 / 3.0 {
            3
        } else if self.phase_norm >= 1.0 / 3.0 {
            2
        } else {
            1
        };

        let poodle_y = match mode {
            AbigayGaitMode::Gallop123 => {
                3.25 * (0.68 * (2.0 * std::f64::consts::PI * self.phase_norm).sin()
                    + 0.32 * (6.0 * std::f64::consts::PI * self.phase_norm - 0.25).sin())
            }
            AbigayGaitMode::NyhabinghiSlow => 1.75 * nyhabinghi_rhythm(self.phase_norm, false),
            AbigayGaitMode::NyhabinghiVerySlow => 1.15 * nyhabinghi_rhythm(self.phase_norm, true),
            AbigayGaitMode::JumpArc => 5.0 * (std::f64::consts::PI * self.phase_norm).sin(),
            AbigayGaitMode::Idle => 0.45 * (2.0 * std::f64::consts::PI * self.phase_norm).sin(),
        };

        self.poodle_y_offset = poodle_y;
        self.head_y_offset = self.poodle_y_offset;
        self.nose_mirror_radiance = dry_nose_mirror_brdf(cos_half_angle, ABIGAY_DRY_NOSE_ROUGHNESS);
    }

    pub fn head_invariant_ok(&self, eps: f64) -> bool {
        (self.head_y_offset - self.poodle_y_offset).abs() <= eps
    }
}

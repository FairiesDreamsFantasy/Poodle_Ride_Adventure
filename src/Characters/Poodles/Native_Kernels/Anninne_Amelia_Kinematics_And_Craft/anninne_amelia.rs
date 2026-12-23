// SPDX-License-Identifier: GPL-3.0-or-later

pub const ANNINNE_TAIL_STANCE_DEG: f64 = 45.0;
pub const ANNINNE_PETTING_GAIN: f64 = 1.040;
pub const ANNINNE_GALLOP_PERIOD_MS: f64 = 400.0;
pub const ANNINNE_ECHO_PRIMARY_MS: f64 = 120.0;
pub const ANNINNE_ECHO_SECONDARY_MS: f64 = 250.0;
pub const ANNINNE_PAW_PAD_RGB: u32 = 0xB83A14;
pub const ANNINNE_SHINY_TAN_RGB: u32 = 0xD2A072;

#[derive(Debug, Clone, Copy)]
pub struct AnninneCraftState {
    pub phase_norm: f64,
    pub poodle_y_offset: f64,
    pub rider_lean_y_offset: f64,
    pub head_y_offset: f64,
    pub tail_angle_deg: f64,
    pub wavy_hair_displacement: f64,
    pub skin_tan_specular: f64,
    pub nose_mirror_radiance: f64,
    pub beat_123: u32,
}

impl Default for AnninneCraftState {
    fn default() -> Self {
        Self {
            phase_norm: 0.0,
            poodle_y_offset: 0.0,
            rider_lean_y_offset: 0.0,
            head_y_offset: 0.0,
            tail_angle_deg: ANNINNE_TAIL_STANCE_DEG,
            wavy_hair_displacement: 0.0,
            skin_tan_specular: 0.65,
            nose_mirror_radiance: 1.0,
            beat_123: 1,
        }
    }
}

pub fn wavy_hair_harmonic(strand_u: f64, phase_rad: f64, wind_velocity: f64) -> f64 {
    let u = strand_u.clamp(0.0, 1.0);
    let env = u * u * (1.25 - 0.25 * u);
    let h1 = (5.0 * std::f64::consts::PI * u - phase_rad).sin();
    let h2 = 0.48 * (10.0 * std::f64::consts::PI * u - 1.4 * phase_rad + 0.35).sin();
    let h3 = 0.22 * (15.0 * std::f64::consts::PI * u - 2.1 * phase_rad).cos();
    env * (0.45 + 0.12 * wind_velocity.abs()) * (h1 + h2 + h3)
}

impl AnninneCraftState {
    pub fn step(
        &mut self,
        dt_ms: f64,
        rider_lean_y: f64,
        wind_velocity: f64,
        cos_view_angle: f64,
        galloping: bool,
    ) {
        let period = if galloping { ANNINNE_GALLOP_PERIOD_MS } else { 1200.0 };
        self.phase_norm = (self.phase_norm + dt_ms.max(0.0) / period).rem_euclid(1.0);
        self.rider_lean_y_offset = rider_lean_y;
        self.beat_123 = if self.phase_norm >= 2.0 / 3.0 {
            3
        } else if self.phase_norm >= 1.0 / 3.0 {
            2
        } else {
            1
        };
        let phase_rad = 2.0 * std::f64::consts::PI * self.phase_norm;
        self.poodle_y_offset = if galloping {
            3.15 * (0.70 * phase_rad.sin() + 0.30 * (3.0 * phase_rad).sin())
        } else {
            0.42 * phase_rad.sin()
        };
        self.head_y_offset = self.poodle_y_offset;
        self.tail_angle_deg = ANNINNE_TAIL_STANCE_DEG;
        self.wavy_hair_displacement = wavy_hair_harmonic(0.75, phase_rad, wind_velocity);
        let ndh = cos_view_angle.clamp(0.0, 1.0);
        self.skin_tan_specular = 0.28 + 0.62 * ndh.powi(12);
        self.nose_mirror_radiance = 0.045 + 0.955 * ndh.powi(28);
    }

    pub fn invariants_hold(&self, eps: f64) -> bool {
        (self.head_y_offset - self.poodle_y_offset).abs() <= eps
            && (self.tail_angle_deg - ANNINNE_TAIL_STANCE_DEG).abs() <= eps
    }
}

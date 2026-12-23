// SPDX-License-Identifier: GPL-3.0-or-later

pub const ABIGAIL_PETTING_GAIN: f64 = 1.050;
pub const ABIGAIL_GALLOP_PERIOD_MS: f64 = 300.0;
pub const ABIGAIL_ECHO_PRIMARY_MS: f64 = 150.0;
pub const ABIGAIL_ECHO_SECONDARY_MS: f64 = 300.0;
pub const ABIGAIL_SLENDER_HEAD_ASPECT: f64 = 0.72;
pub const ABIGAIL_BARK_PITCH_HZ: f64 = 715.0;

#[derive(Debug, Clone, Copy)]
pub struct AbigailState {
    pub phase_norm: f64,
    pub poodle_y_offset: f64,
    pub head_y_offset: f64,
    pub coat_shading: f64,
    pub nose_mirror_radiance: f64,
    pub beat_123: u32,
}

impl Default for AbigailState {
    fn default() -> Self {
        Self {
            phase_norm: 0.0,
            poodle_y_offset: 0.0,
            head_y_offset: 0.0,
            coat_shading: 0.88,
            nose_mirror_radiance: 1.0,
            beat_123: 1,
        }
    }
}

impl AbigailState {
    pub fn step(
        &mut self,
        dt_ms: f64,
        _rider_lean_y: f64,
        light_dot_n: f64,
        cos_view_angle: f64,
        galloping: bool,
    ) {
        let period = if galloping { ABIGAIL_GALLOP_PERIOD_MS } else { 1120.0 };
        self.phase_norm = (self.phase_norm + dt_ms.max(0.0) / period).rem_euclid(1.0);
        self.beat_123 = if self.phase_norm >= 2.0 / 3.0 {
            3
        } else if self.phase_norm >= 1.0 / 3.0 {
            2
        } else {
            1
        };
        let p = self.phase_norm;
        self.poodle_y_offset = if galloping {
            3.05 * (0.65 * (2.0 * std::f64::consts::PI * p).sin()
                + 0.35 * (6.0 * std::f64::consts::PI * p - 0.15).sin())
        } else {
            0.40 * (2.0 * std::f64::consts::PI * p).sin()
        };
        self.head_y_offset = self.poodle_y_offset;
        let nl = light_dot_n.clamp(0.0, 1.0);
        self.coat_shading = (0.874 * (0.5 * nl + 0.5).powi(2)).clamp(0.18, 1.0);
        let ndh = cos_view_angle.clamp(0.0, 1.0);
        self.nose_mirror_radiance = 0.044 + 0.956 * ndh.powi(28);
    }

    pub fn head_stability_ok(&self, eps: f64) -> bool {
        (self.head_y_offset - self.poodle_y_offset).abs() <= eps
    }
}

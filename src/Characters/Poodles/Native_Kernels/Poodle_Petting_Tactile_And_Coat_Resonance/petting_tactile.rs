// SPDX-License-Identifier: GPL-3.0-or-later

pub const PET_GAIN_STD_A: f64 = 1.040;
pub const PET_GAIN_ABIGAIL: f64 = 1.050;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CraftedPetProfile {
    Unknown = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
}

#[derive(Debug, Clone, Copy)]
pub struct PettingState {
    pub profile: CraftedPetProfile,
    pub target_gain: f64,
    pub disp_mm: f64,
    pub vel_mm_s: f64,
    pub affection_norm: f64,
    z1: f64,
    z2: f64,
}

impl PettingState {
    pub fn canonical_gain(profile: CraftedPetProfile) -> f64 {
        match profile {
            CraftedPetProfile::Abigay | CraftedPetProfile::AnninneAmelia | CraftedPetProfile::Dymond => PET_GAIN_STD_A,
            CraftedPetProfile::Abigail => PET_GAIN_ABIGAIL,
            CraftedPetProfile::Unknown => 0.0,
        }
    }

    pub fn new(profile: CraftedPetProfile) -> Self {
        Self {
            profile,
            target_gain: Self::canonical_gain(profile),
            disp_mm: 0.0,
            vel_mm_s: 0.0,
            affection_norm: 0.0,
            z1: 0.0,
            z2: 0.0,
        }
    }

    pub fn step(&mut self, pressure_n: f64, speed_mps: f64, dt_sec: f64, fs_hz: f64) -> f64 {
        if self.target_gain <= 0.0 || dt_sec <= 0.0 {
            return 0.0;
        }
        let dt = dt_sec.clamp(1e-6, 0.05);
        let p = pressure_n.clamp(0.0, 45.0);
        let v = speed_mps.abs().clamp(0.0, 2.5);
        let accel = 320.0 * (p / 1.65 - self.disp_mm) - 34.0 * self.vel_mm_s;
        self.vel_mm_s += accel * dt;
        self.disp_mm = (self.disp_mm + self.vel_mm_s * dt).clamp(0.0, 28.0);

        let excit = (v * 0.48 + 0.04) * (0.3 + 0.7 * (self.disp_mm / 18.0));
        let w0 = 2.0 * std::f64::consts::PI * (340.0 + 480.0 * v) / fs_hz.max(8000.0);
        let alpha = w0.sin() / (2.0 * 1.45);
        let norm = 1.0 / (1.0 + alpha);
        let b0 = alpha * norm;
        let a1 = (-2.0 * w0.cos()) * norm;
        let a2 = (1.0 - alpha) * norm;

        let bp = b0 * excit + self.z1;
        self.z1 = -a1 * bp + self.z2;
        self.z2 = -b0 * excit - a2 * bp;

        self.affection_norm = (self.affection_norm + if p > 0.1 && v > 0.02 { 0.32 * dt } else { -0.08 * dt }).clamp(0.0, 1.0);
        self.target_gain * (bp.abs() + 0.28 * excit).clamp(0.0, 1.0)
    }
}

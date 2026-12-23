// SPDX-License-Identifier: GPL-3.0-or-later
pub const CRC32C_POLY: u32 = 0x82F6_3B78;
pub const ABIGAY_BARK_GAIN: f64 = 0.5125;
pub const PET_GAIN_CORE: f64 = 1.040;
pub const PET_GAIN_ABIGAIL: f64 = 1.050;
pub const GALLOP_A_MS: f64 = 400.0;
pub const GALLOP_AA_MS: f64 = 300.0;
pub const ANNINNE_TAIL_DEG: f64 = 45.0;
pub const SKY_RAMP_FT: f64 = 19.5;

pub mod fault {
    pub const NONE: u32 = 0;
    pub const BARK_GAIN: u32 = 1 << 0;
    pub const PET_GAIN: u32 = 1 << 1;
    pub const GALLOP_TIMING: u32 = 1 << 2;
    pub const TAIL_ANGLE: u32 = 1 << 3;
    pub const HEAD_STABILITY: u32 = 1 << 4;
    pub const SKY_RAMP_DIM: u32 = 1 << 5;
    pub const HUD_BELOW_CANVAS: u32 = 1 << 6;
    pub const BABYLON_LEAK: u32 = 1 << 7;
}

#[derive(Copy, Clone, Debug)]
pub struct CraftTelemetry {
    pub abigay_bark_gain: f64,
    pub core_pet_gain: f64,
    pub abigail_pet_gain: f64,
    pub gallop_a_ms: f64,
    pub gallop_aa_ms: f64,
    pub anninne_tail_deg: f64,
    pub poodle_y: f64,
    pub head_y: f64,
    pub rider_lean_y: f64,
    pub sky_ramp_width_ft: f64,
    pub hud_bottom_y: f64,
    pub canvas_top_y: f64,
    pub babylonian_shares_crafted_audio: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct WelfordStats {
    pub count: u64,
    pub mean: f64,
    m2: f64,
    pub min_val: f64,
    pub max_val: f64,
}

impl Default for WelfordStats {
    fn default() -> Self {
        Self { count: 0, mean: 0.0, m2: 0.0, min_val: f64::INFINITY, max_val: f64::NEG_INFINITY }
    }
}

impl WelfordStats {
    pub fn push(&mut self, x: f64) {
        if !x.is_finite() {
            return;
        }
        self.count += 1;
        let d = x - self.mean;
        self.mean += d / self.count as f64;
        self.m2 += d * (x - self.mean);
        if x < self.min_val { self.min_val = x; }
        if x > self.max_val { self.max_val = x; }
    }

    pub fn stddev(&self) -> f64 {
        if self.count < 2 { 0.0 } else { (self.m2 / (self.count - 1) as f64).max(0.0).sqrt() }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct CusumDetector {
    target_mean: f64,
    slack_k: f64,
    threshold_h: f64,
    s_pos: f64,
    s_neg: f64,
    pub alarm_count: u64,
}

impl CusumDetector {
    pub fn new(target_mean: f64, slack_k: f64, threshold_h: f64) -> Self {
        Self {
            target_mean,
            slack_k: slack_k.abs(),
            threshold_h: threshold_h.abs().max(1e-9),
            s_pos: 0.0,
            s_neg: 0.0,
            alarm_count: 0,
        }
    }

    pub fn update(&mut self, x: f64) -> bool {
        if !x.is_finite() {
            return true;
        }
        self.s_pos = (self.s_pos + (x - self.target_mean - self.slack_k)).max(0.0);
        self.s_neg = (self.s_neg + (self.target_mean - x - self.slack_k)).max(0.0);
        let tripped = self.s_pos > self.threshold_h || self.s_neg > self.threshold_h;
        if tripped {
            self.alarm_count += 1;
        }
        tripped
    }
}

pub fn crc32c(seed: u32, data: &[u8]) -> u32 {
    let mut crc = !seed;
    for &b in data {
        crc ^= b as u32;
        for _ in 0..8 {
            let mask = if (crc & 1) != 0 { 0xFFFF_FFFF } else { 0 };
            crc = (crc >> 1) ^ (CRC32C_POLY & mask);
        }
    }
    !crc
}

pub fn telemetry_digest(t: &CraftTelemetry) -> u32 {
    let vals = [
        t.abigay_bark_gain, t.core_pet_gain, t.abigail_pet_gain,
        t.gallop_a_ms, t.gallop_aa_ms, t.anninne_tail_deg,
        t.poodle_y, t.head_y, t.rider_lean_y,
        t.sky_ramp_width_ft, t.hud_bottom_y, t.canvas_top_y,
    ];
    let mut crc = 0u32;
    for v in vals {
        crc = crc32c(crc, &v.to_le_bytes());
    }
    let flag = [u8::from(t.babylonian_shares_crafted_audio)];
    crc32c(crc, &flag)
}

pub fn audit_telemetry(t: &CraftTelemetry) -> u32 {
    let mut f = fault::NONE;
    if (t.abigay_bark_gain - ABIGAY_BARK_GAIN).abs() > 1e-6 { f |= fault::BARK_GAIN; }
    if (t.core_pet_gain - PET_GAIN_CORE).abs() > 1e-6 || (t.abigail_pet_gain - PET_GAIN_ABIGAIL).abs() > 1e-6 {
        f |= fault::PET_GAIN;
    }
    if (t.gallop_a_ms - GALLOP_A_MS).abs() > 1e-6 || (t.gallop_aa_ms - GALLOP_AA_MS).abs() > 1e-6 {
        f |= fault::GALLOP_TIMING;
    }
    if (t.anninne_tail_deg - ANNINNE_TAIL_DEG).abs() > 1e-6 { f |= fault::TAIL_ANGLE; }
    if (t.head_y - t.poodle_y).abs() > 1e-9 || !t.rider_lean_y.is_finite() { f |= fault::HEAD_STABILITY; }
    if (t.sky_ramp_width_ft - SKY_RAMP_FT).abs() > 1e-6 { f |= fault::SKY_RAMP_DIM; }
    if t.hud_bottom_y > t.canvas_top_y + 1e-9 { f |= fault::HUD_BELOW_CANVAS; }
    if t.babylonian_shares_crafted_audio { f |= fault::BABYLON_LEAK; }
    f
}

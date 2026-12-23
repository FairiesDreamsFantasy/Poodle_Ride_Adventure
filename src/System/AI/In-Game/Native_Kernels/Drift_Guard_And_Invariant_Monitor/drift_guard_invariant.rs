// SPDX-License-Identifier: GPL-3.0-or-later

pub const ABIGAY_BARK_GAIN: f64 = 0.5125;
pub const PET_GAIN_STD_A: f64 = 1.040;
pub const PET_GAIN_ABIGAIL: f64 = 1.050;
pub const GALLOP_MS_STD_A: f64 = 400.0;
pub const GALLOP_MS_STD_AA: f64 = 300.0;
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const ANNINNE_TAIL_DEG: f64 = 45.0;
pub const OFFICIAL_LEVEL_ZERO: u32 = 0;

pub const FLAG_BARK_GAIN: u32 = 1 << 0;
pub const FLAG_PET_GAIN: u32 = 1 << 1;
pub const FLAG_GALLOP_MS: u32 = 1 << 2;
pub const FLAG_SKY_RAMP_WIDTH: u32 = 1 << 3;
pub const FLAG_HEAD_STABILITY: u32 = 1 << 4;
pub const FLAG_HUD_PLACEMENT: u32 = 1 << 5;
pub const FLAG_LEVEL_ZERO: u32 = 1 << 6;
pub const FLAG_TAIL_ANGLE: u32 = 1 << 7;

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum DriftSeverity {
    None = 0,
    Watch = 1,
    Warning = 2,
    Critical = 3,
}

#[derive(Copy, Clone, Debug)]
pub struct CusumDetector {
    pub target_mean: f64,
    pub allowance_k: f64,
    pub threshold_h: f64,
    pub s_pos: f64,
    pub s_neg: f64,
    pub sample_count: u64,
    pub alarm_count: u32,
}

impl CusumDetector {
    pub fn new(target_mean: f64, allowance_k: f64, threshold_h: f64) -> Self {
        Self {
            target_mean: if target_mean.is_finite() { target_mean } else { 0.0 },
            allowance_k: if allowance_k.is_finite() && allowance_k >= 0.0 { allowance_k } else { 0.5 },
            threshold_h: if threshold_h.is_finite() && threshold_h > 0.0 { threshold_h } else { 5.0 },
            s_pos: 0.0,
            s_neg: 0.0,
            sample_count: 0,
            alarm_count: 0,
        }
    }

    pub fn reset(&mut self) {
        self.s_pos = 0.0;
        self.s_neg = 0.0;
    }

    pub fn update(&mut self, sample: f64) -> DriftSeverity {
        if !sample.is_finite() {
            return DriftSeverity::Critical;
        }
        let diff = sample - self.target_mean;
        self.s_pos = (self.s_pos + diff - self.allowance_k).max(0.0);
        self.s_neg = (self.s_neg - diff - self.allowance_k).max(0.0);
        self.sample_count += 1;
        let peak = self.s_pos.max(self.s_neg);
        if peak >= self.threshold_h {
            self.alarm_count += 1;
            DriftSeverity::Critical
        } else if peak >= self.threshold_h * 0.70 {
            DriftSeverity::Warning
        } else if peak >= self.threshold_h * 0.40 {
            DriftSeverity::Watch
        } else {
            DriftSeverity::None
        }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct EwmaChart {
    pub lambda: f64,
    pub control_sigma: f64,
    pub mean: f64,
    pub variance_ema: f64,
    pub sample_count: u64,
    pub initialized: bool,
}

impl EwmaChart {
    pub fn new(lambda: f64, control_sigma: f64) -> Self {
        Self {
            lambda: if lambda.is_finite() { lambda.clamp(0.01, 0.95) } else { 0.2 },
            control_sigma: if control_sigma.is_finite() { control_sigma.clamp(1.0, 8.0) } else { 3.0 },
            mean: 0.0,
            variance_ema: 1e-6,
            sample_count: 0,
            initialized: false,
        }
    }

    pub fn update(&mut self, sample: f64) -> (DriftSeverity, f64) {
        if !sample.is_finite() {
            return (DriftSeverity::Critical, 0.0);
        }
        if !self.initialized {
            self.mean = sample;
            self.variance_ema = 1e-6;
            self.sample_count = 1;
            self.initialized = true;
            return (DriftSeverity::None, 0.0);
        }
        let residual = sample - self.mean;
        let sigma = self.variance_ema.max(1e-9).sqrt();
        let z = residual.abs() / sigma;
        self.mean = self.lambda * sample + (1.0 - self.lambda) * self.mean;
        self.variance_ema = (self.lambda * residual * residual + (1.0 - self.lambda) * self.variance_ema).max(1e-9);
        self.sample_count += 1;
        let sev = if self.sample_count < 5 {
            DriftSeverity::None
        } else if z >= self.control_sigma {
            DriftSeverity::Critical
        } else if z >= self.control_sigma * 0.75 {
            DriftSeverity::Warning
        } else if z >= self.control_sigma * 0.50 {
            DriftSeverity::Watch
        } else {
            DriftSeverity::None
        };
        (sev, z)
    }
}

#[derive(Copy, Clone, Debug)]
pub struct WelfordTracker {
    pub count: u64,
    pub mean: f64,
    pub m2: f64,
    pub min_val: f64,
    pub max_val: f64,
}

impl WelfordTracker {
    pub fn new() -> Self {
        Self {
            count: 0,
            mean: 0.0,
            m2: 0.0,
            min_val: f64::INFINITY,
            max_val: f64::NEG_INFINITY,
        }
    }

    pub fn push(&mut self, value: f64) {
        if !value.is_finite() {
            return;
        }
        self.count += 1;
        let d = value - self.mean;
        self.mean += d / self.count as f64;
        self.m2 += d * (value - self.mean);
        self.min_val = self.min_val.min(value);
        self.max_val = self.max_val.max(value);
    }

    pub fn variance(&self) -> f64 {
        if self.count < 2 { 0.0 } else { self.m2 / (self.count - 1) as f64 }
    }

    pub fn stddev(&self) -> f64 {
        self.variance().max(0.0).sqrt()
    }

    pub fn zscore(&self, value: f64) -> f64 {
        let sd = self.stddev();
        if self.count < 2 || sd < 1e-12 || !value.is_finite() { 0.0 } else { (value - self.mean) / sd }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct InvariantSnapshot {
    pub abigay_bark_gain: f64,
    pub std_a_pet_gain: f64,
    pub abigail_pet_gain: f64,
    pub std_a_gallop_ms: f64,
    pub std_aa_gallop_ms: f64,
    pub sky_ramp_width_ft: f64,
    pub anninne_tail_deg: f64,
    pub head_y_offset: f64,
    pub poodle_y_offset: f64,
    pub rider_y_offset: f64,
    pub hud_top_px: f64,
    pub canvas_top_px: f64,
    pub start_level_id: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct InvariantAudit {
    pub violation_mask: u32,
    pub violation_count: u32,
    pub severity: DriftSeverity,
    pub max_relative_error: f64,
}

fn rel_error(actual: f64, expected: f64) -> f64 {
    if !actual.is_finite() || !expected.is_finite() {
        return 1.0;
    }
    let denom = if expected.abs() > 1e-12 { expected.abs() } else { 1.0 };
    (actual - expected).abs() / denom
}

pub fn head_stability_ok(head_y: f64, poodle_y: f64, _rider_y: f64, tol: f64) -> bool {
    head_y.is_finite() && poodle_y.is_finite() && (head_y - poodle_y).abs() <= tol.max(0.0)
}

pub fn audit_invariants(snap: &InvariantSnapshot, rel_tol: f64) -> InvariantAudit {
    let tol = if rel_tol.is_finite() && rel_tol >= 0.0 { rel_tol } else { 1e-6 };
    let checks = [
        (snap.abigay_bark_gain, ABIGAY_BARK_GAIN, FLAG_BARK_GAIN),
        (snap.std_a_pet_gain, PET_GAIN_STD_A, FLAG_PET_GAIN),
        (snap.abigail_pet_gain, PET_GAIN_ABIGAIL, FLAG_PET_GAIN),
        (snap.std_a_gallop_ms, GALLOP_MS_STD_A, FLAG_GALLOP_MS),
        (snap.std_aa_gallop_ms, GALLOP_MS_STD_AA, FLAG_GALLOP_MS),
        (snap.sky_ramp_width_ft, SKY_RAMP_WIDTH_FT, FLAG_SKY_RAMP_WIDTH),
        (snap.anninne_tail_deg, ANNINNE_TAIL_DEG, FLAG_TAIL_ANGLE),
    ];

    let mut mask = 0u32;
    let mut max_err = 0.0f64;
    for (actual, expected, flag) in checks {
        let err = rel_error(actual, expected);
        max_err = max_err.max(err);
        if err > tol {
            mask |= flag;
        }
    }
    if !head_stability_ok(snap.head_y_offset, snap.poodle_y_offset, snap.rider_y_offset, tol) {
        mask |= FLAG_HEAD_STABILITY;
    }
    if !(snap.hud_top_px.is_finite() && snap.canvas_top_px.is_finite() && snap.hud_top_px < snap.canvas_top_px) {
        mask |= FLAG_HUD_PLACEMENT;
    }
    if snap.start_level_id != OFFICIAL_LEVEL_ZERO {
        mask |= FLAG_LEVEL_ZERO;
    }
    let count = mask.count_ones();
    let crit_mask = FLAG_HUD_PLACEMENT | FLAG_LEVEL_ZERO | FLAG_HEAD_STABILITY;
    let severity = if count >= 2 || (mask & crit_mask) != 0 {
        DriftSeverity::Critical
    } else if count == 1 {
        DriftSeverity::Warning
    } else {
        DriftSeverity::None
    };
    InvariantAudit {
        violation_mask: mask,
        violation_count: count,
        severity,
        max_relative_error: max_err,
    }
}

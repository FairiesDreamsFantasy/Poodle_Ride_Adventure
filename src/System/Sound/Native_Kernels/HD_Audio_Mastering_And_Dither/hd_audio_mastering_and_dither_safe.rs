// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::{FRAC_1_SQRT_2, PI};

pub struct TpdfDither {
    rng: u32,
    err1: f64,
    err2: f64,
}

impl TpdfDither {
    pub fn new(seed: u32) -> Self {
        Self { rng: if seed == 0 { 0x243F6A88 } else { seed }, err1: 0.0, err2: 0.0 }
    }

    fn next_u32(&mut self) -> u32 {
        let mut x = self.rng;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.rng = x;
        x
    }

    fn next_tpdf(&mut self) -> f64 {
        let u1 = ((self.next_u32() >> 8) as f64) * (1.0 / 16777216.0);
        let u2 = ((self.next_u32() >> 8) as f64) * (1.0 / 16777216.0);
        u1 - u2
    }

    pub fn quantize(&mut self, sample: f64, bits: u32, noise_shaping: bool) -> i32 {
        let s = if sample.is_finite() { sample.clamp(-1.0, 1.0) } else { 0.0 };
        let max_i: i32 = if bits == 24 { 8388607 } else { 32767 };
        let min_i: i32 = -max_i - 1;
        let scaled = s * (max_i as f64) + if noise_shaping { 1.60 * self.err1 - 0.65 * self.err2 } else { 0.0 };
        let rounded = (scaled + self.next_tpdf() + 0.5).floor();
        let mut q_err = scaled - rounded;
        if !q_err.is_finite() || q_err.abs() > 4.0 { q_err = 0.0; }
        self.err2 = self.err1;
        self.err1 = q_err;
        (rounded as i32).clamp(min_i, max_i)
    }
}

pub struct TruePeak4xMeter {
    h: [f64; 4],
    pub max_true_peak_linear: f64,
}

impl TruePeak4xMeter {
    pub fn new() -> Self {
        Self { h: [0.0; 4], max_true_peak_linear: 0.0 }
    }

    pub fn tick(&mut self, sample: f64) -> f64 {
        let x = if sample.is_finite() { sample } else { 0.0 };
        self.h[0] = self.h[1];
        self.h[1] = self.h[2];
        self.h[2] = self.h[3];
        self.h[3] = x;
        let (xm1, x0, x1, x2) = (self.h[0], self.h[1], self.h[2], self.h[3]);
        let c1 = 0.5 * (x1 - xm1);
        let c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
        let c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
        let mut peak = x0.abs();
        for sub in 1..=3 {
            let t = 0.25 * (sub as f64);
            let v = (((c3 * t + c2) * t + c1) * t + x0).abs();
            if v > peak { peak = v; }
        }
        if peak > self.max_true_peak_linear {
            self.max_true_peak_linear = peak;
        }
        peak
    }

    pub fn max_dbtp(&self) -> f64 {
        if self.max_true_peak_linear <= 1.0e-7 { -140.0 } else { 20.0 * self.max_true_peak_linear.log10() }
    }
}

pub struct MidSideImager {
    hp_a: f64,
    x1: f64,
    y1: f64,
    pub stereo_width: f64,
}

impl MidSideImager {
    pub fn new(sample_rate_hz: f64, stereo_width: f64, bass_mono_hz: f64) -> Self {
        let fs = sample_rate_hz.clamp(8000.0, 192000.0);
        let fc = bass_mono_hz.clamp(20.0, 400.0);
        let rc = 1.0 / (2.0 * PI * fc);
        Self {
            hp_a: rc / (rc + 1.0 / fs),
            x1: 0.0,
            y1: 0.0,
            stereo_width: stereo_width.clamp(0.0, 2.0),
        }
    }

    pub fn process_sample(&mut self, left: f64, right: f64) -> (f64, f64) {
        let l = if left.is_finite() { left } else { 0.0 };
        let r = if right.is_finite() { right } else { 0.0 };
        let mid = (l + r) * FRAC_1_SQRT_2;
        let side_raw = (l - r) * FRAC_1_SQRT_2;
        let mut side_hp = self.hp_a * (self.y1 + side_raw - self.x1);
        if side_hp.abs() < 1.0e-24 { side_hp = 0.0; }
        self.x1 = side_raw;
        self.y1 = side_hp;
        let side = side_hp * self.stereo_width;
        (
            ((mid + side) * FRAC_1_SQRT_2).clamp(-1.5, 1.5),
            ((mid - side) * FRAC_1_SQRT_2).clamp(-1.5, 1.5),
        )
    }
}

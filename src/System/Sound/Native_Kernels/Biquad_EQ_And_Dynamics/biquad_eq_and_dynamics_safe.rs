// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Biquad EQ & Dynamics Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const ISO_BAND_HZ: [f64; 10] = [
    31.5, 63.0, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0,
];

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BiquadType {
    Lowpass,
    Highpass,
    BandpassSkirt,
    BandpassPeak,
    Notch,
    Allpass,
    Peaking,
    LowShelf,
    HighShelf,
}

#[derive(Debug, Clone, Copy)]
pub struct BiquadCoeffs {
    pub b0: f64,
    pub b1: f64,
    pub b2: f64,
    pub a1: f64,
    pub a2: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct BiquadFilter {
    pub coeffs: BiquadCoeffs,
    z1: f64,
    z2: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct BodePoint {
    pub freq_hz: f64,
    pub mag_linear: f64,
    pub mag_db: f64,
    pub phase_rad: f64,
}

fn clamp_f(x: f64, lo: f64, hi: f64) -> f64 {
    if !x.is_finite() { lo } else { x.clamp(lo, hi) }
}

pub fn db_to_linear(db: f64) -> f64 {
    if !db.is_finite() { 0.0 } else { 10.0_f64.powf(clamp_f(db, -144.0, 48.0) / 20.0) }
}

pub fn linear_to_db(lin: f64) -> f64 {
    if !lin.is_finite() || lin <= 1.0e-7 { -140.0 } else { 20.0 * lin.log10() }
}

pub fn design_biquad(
    kind: BiquadType,
    sample_rate_hz: f64,
    freq_hz: f64,
    q_or_slope: f64,
    gain_db: f64,
) -> BiquadCoeffs {
    let fs = clamp_f(sample_rate_hz, 8000.0, 192000.0);
    let f0 = clamp_f(freq_hz, 10.0, fs * 0.485);
    let q = clamp_f(q_or_slope, 0.1, 40.0);
    let gdb = clamp_f(gain_db, -36.0, 36.0);

    let w0 = 2.0 * PI * f0 / fs;
    let cosw = w0.cos();
    let sinw = w0.sin();
    let alpha = sinw / (2.0 * q);
    let a = 10.0_f64.powf(gdb / 40.0);

    let (b0, b1, b2, a0, a1, a2) = match kind {
        BiquadType::Lowpass => ((1.0 - cosw) * 0.5, 1.0 - cosw, (1.0 - cosw) * 0.5, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::Highpass => ((1.0 + cosw) * 0.5, -(1.0 + cosw), (1.0 + cosw) * 0.5, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::BandpassSkirt => (sinw * 0.5, 0.0, -sinw * 0.5, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::BandpassPeak => (alpha, 0.0, -alpha, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::Notch => (1.0, -2.0 * cosw, 1.0, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::Allpass => (1.0 - alpha, -2.0 * cosw, 1.0 + alpha, 1.0 + alpha, -2.0 * cosw, 1.0 - alpha),
        BiquadType::Peaking => (1.0 + alpha * a, -2.0 * cosw, 1.0 - alpha * a, 1.0 + alpha / a, -2.0 * cosw, 1.0 - alpha / a),
        BiquadType::LowShelf => {
            let s = clamp_f(q_or_slope, 0.1, 4.0);
            let beta = sinw * 0.5 * ((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0).sqrt();
            let k = 2.0 * a.sqrt() * beta;
            (
                a * ((a + 1.0) - (a - 1.0) * cosw + k),
                2.0 * a * ((a - 1.0) - (a + 1.0) * cosw),
                a * ((a + 1.0) - (a - 1.0) * cosw - k),
                (a + 1.0) + (a - 1.0) * cosw + k,
                -2.0 * ((a - 1.0) + (a + 1.0) * cosw),
                (a + 1.0) + (a - 1.0) * cosw - k,
            )
        }
        BiquadType::HighShelf => {
            let s = clamp_f(q_or_slope, 0.1, 4.0);
            let beta = sinw * 0.5 * ((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0).sqrt();
            let k = 2.0 * a.sqrt() * beta;
            (
                a * ((a + 1.0) + (a - 1.0) * cosw + k),
                -2.0 * a * ((a - 1.0) + (a + 1.0) * cosw),
                a * ((a + 1.0) + (a - 1.0) * cosw - k),
                (a + 1.0) - (a - 1.0) * cosw + k,
                2.0 * ((a - 1.0) - (a + 1.0) * cosw),
                (a + 1.0) - (a - 1.0) * cosw - k,
            )
        }
    };

    if a0.abs() < 1.0e-12 || !a0.is_finite() {
        return BiquadCoeffs { b0: 1.0, b1: 0.0, b2: 0.0, a1: 0.0, a2: 0.0 };
    }
    BiquadCoeffs { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 }
}

impl BiquadFilter {
    pub fn new(coeffs: BiquadCoeffs) -> Self {
        Self { coeffs, z1: 0.0, z2: 0.0 }
    }

    pub fn tick(&mut self, input: f64) -> f64 {
        let x = if input.is_finite() { input } else { 0.0 };
        let mut y = self.coeffs.b0 * x + self.z1;
        let mut nz1 = self.coeffs.b1 * x - self.coeffs.a1 * y + self.z2;
        let mut nz2 = self.coeffs.b2 * x - self.coeffs.a2 * y;
        if !y.is_finite() || y.abs() < 1.0e-24 { y = 0.0; }
        if !nz1.is_finite() || nz1.abs() < 1.0e-24 { nz1 = 0.0; }
        if !nz2.is_finite() || nz2.abs() < 1.0e-24 { nz2 = 0.0; }
        self.z1 = nz1;
        self.z2 = nz2;
        y
    }
}

pub fn bode_point(c: BiquadCoeffs, sample_rate_hz: f64, freq_hz: f64) -> BodePoint {
    let fs = clamp_f(sample_rate_hz, 8000.0, 192000.0);
    let f = clamp_f(freq_hz, 1.0, fs * 0.499);
    let w = 2.0 * PI * f / fs;
    let n_re = c.b0 + c.b1 * w.cos() + c.b2 * (2.0 * w).cos();
    let n_im = -(c.b1 * w.sin() + c.b2 * (2.0 * w).sin());
    let d_re = 1.0 + c.a1 * w.cos() + c.a2 * (2.0 * w).cos();
    let d_im = -(c.a1 * w.sin() + c.a2 * (2.0 * w).sin());
    let d_sq = (d_re * d_re + d_im * d_im).max(1.0e-18);
    let h_re = (n_re * d_re + n_im * d_im) / d_sq;
    let h_im = (n_im * d_re - n_re * d_im) / d_sq;
    let mag = (h_re * h_re + h_im * h_im).sqrt();
    BodePoint { freq_hz: f, mag_linear: mag, mag_db: linear_to_db(mag), phase_rad: h_im.atan2(h_re) }
}

pub fn soft_knee_gain_reduction_db(in_db: f64, thresh_db: f64, ratio: f64, knee_db: f64) -> f64 {
    let r = clamp_f(ratio, 1.0, 100.0);
    let k = clamp_f(knee_db, 0.0, 24.0);
    let over = in_db - clamp_f(thresh_db, -60.0, 0.0);
    let slope = 1.0 - 1.0 / r;
    if k <= 0.001 {
        return if over <= 0.0 { 0.0 } else { over * slope };
    }
    let half = 0.5 * k;
    if over <= -half { 0.0 }
    else if over >= half { over * slope }
    else {
        let x = over + half;
        (slope * x * x) / (2.0 * k)
    }
}

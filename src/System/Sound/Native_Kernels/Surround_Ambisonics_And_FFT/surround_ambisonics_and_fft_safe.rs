// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WindowType {
    Rectangular,
    Hann,
    Hamming,
    BlackmanHarris,
    FlatTop,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct Complex64 {
    pub re: f64,
    pub im: f64,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct FoaFrame {
    pub w: f64,
    pub y: f64,
    pub z: f64,
    pub x: f64,
}

pub fn window_coeff(kind: WindowType, index: usize, len: usize) -> f64 {
    if len <= 1 || index >= len { return 1.0; }
    let p = 2.0 * PI * (index as f64) / ((len - 1) as f64);
    match kind {
        WindowType::Rectangular => 1.0,
        WindowType::Hann => 0.5 - 0.5 * p.cos(),
        WindowType::Hamming => 0.54 - 0.46 * p.cos(),
        WindowType::BlackmanHarris => 0.35875 - 0.48829 * p.cos() + 0.14128 * (2.0 * p).cos() - 0.01168 * (3.0 * p).cos(),
        WindowType::FlatTop => 0.21557895 - 0.41663158 * p.cos() + 0.277263158 * (2.0 * p).cos() - 0.083578947 * (3.0 * p).cos() + 0.006947368 * (4.0 * p).cos(),
    }
}

pub fn fft_radix2(buf: &mut [Complex64], inverse: bool) -> Result<(), &'static str> {
    let n = buf.len();
    if n < 2 || !n.is_power_of_two() || n > 4096 {
        return Err("FFT length must be power of two in [2, 4096]");
    }
    let mut j = 0usize;
    for i in 1..n {
        let mut bit = n >> 1;
        while (j & bit) != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            buf.swap(i, j);
        }
    }

    let sign = if inverse { 1.0 } else { -1.0 };
    let mut len = 2usize;
    while len <= n {
        let ang = sign * (2.0 * PI / (len as f64));
        let (wlen_im, wlen_re) = ang.sin_cos();
        let half = len >> 1;
        for i in (0..n).step_by(len) {
            let (mut w_re, mut w_im) = (1.0, 0.0);
            for k in 0..half {
                let u = buf[i + k];
                let v = buf[i + k + half];
                let vr = v.re * w_re - v.im * w_im;
                let vi = v.re * w_im + v.im * w_re;
                buf[i + k] = Complex64 { re: u.re + vr, im: u.im + vi };
                buf[i + k + half] = Complex64 { re: u.re - vr, im: u.im - vi };
                let nr = w_re * wlen_re - w_im * wlen_im;
                let ni = w_re * wlen_im + w_im * wlen_re;
                w_re = nr;
                w_im = ni;
            }
        }
        len <<= 1;
    }

    if inverse {
        let inv_n = 1.0 / (n as f64);
        for c in buf.iter_mut() {
            c.re *= inv_n;
            c.im *= inv_n;
        }
    }
    Ok(())
}

pub fn encode_foa(mono: f64, azimuth_rad: f64, elevation_rad: f64) -> FoaFrame {
    let s = if mono.is_finite() { mono } else { 0.0 };
    let el = elevation_rad.clamp(-0.5 * PI, 0.5 * PI);
    let cos_el = el.cos();
    FoaFrame {
        w: s,
        y: s * azimuth_rad.sin() * cos_el,
        z: s * el.sin(),
        x: s * azimuth_rad.cos() * cos_el,
    }
}

pub fn rotate_foa(f: FoaFrame, yaw: f64, pitch: f64, roll: f64) -> FoaFrame {
    let (sy, cy) = yaw.sin_cos();
    let (sp, cp) = pitch.sin_cos();
    let (sr, cr) = roll.sin_cos();

    let x1 = f.x;
    let y1 = f.y * cr - f.z * sr;
    let z1 = f.y * sr + f.z * cr;

    let x2 = x1 * cp + z1 * sp;
    let y2 = y1;
    let z2 = -x1 * sp + z1 * cp;

    FoaFrame {
        w: f.w,
        x: x2 * cy - y2 * sy,
        y: x2 * sy + y2 * cy,
        z: z2,
    }
}

pub fn decode_foa_ring(frame: FoaFrame, speaker_az_rad: &[f64], max_re: f64) -> Vec<f64> {
    if speaker_az_rad.is_empty() { return Vec::new(); }
    let norm = 1.0 / (speaker_az_rad.len() as f64);
    let w_re = max_re.clamp(0.2, 1.0);
    speaker_az_rad
        .iter()
        .map(|&az| {
            let dot = frame.x * az.cos() + frame.y * az.sin();
            (norm * (frame.w + 2.0 * w_re * dot)).clamp(-2.0, 2.0)
        })
        .collect()
}

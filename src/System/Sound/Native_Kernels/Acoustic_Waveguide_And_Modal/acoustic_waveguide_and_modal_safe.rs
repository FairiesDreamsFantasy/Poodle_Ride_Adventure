// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Safe Kernel (Rust)

#![allow(dead_code)]

pub const WG_MAX_DELAY: usize = 4096;
const WG_MASK: usize = WG_MAX_DELAY - 1;
pub const FDTD_DIM: usize = 16;

pub struct WaveguideString {
    delay_buf: [f32; WG_MAX_DELAY],
    delay_int: usize,
    write_idx: usize,
    damping: f64,
    brightness: f64,
    allpass_c: f64,
    ap_x1: f64,
    ap_y1: f64,
    lp_state: f64,
}

impl WaveguideString {
    pub fn new(sample_rate_hz: f64, freq_hz: f64, damping: f64, brightness: f64) -> Self {
        let fs = sample_rate_hz.clamp(8000.0, 192000.0);
        let f = freq_hz.clamp(27.5, fs * 0.25);
        let total = ((fs / f) - 0.5).clamp(2.0, (WG_MAX_DELAY - 4) as f64);
        let mut delay_int = total.floor() as usize;
        let mut frac = total - (delay_int as f64);
        if frac < 0.15 && delay_int > 2 {
            delay_int -= 1;
            frac += 1.0;
        }
        Self {
            delay_buf: [0.0; WG_MAX_DELAY],
            delay_int,
            write_idx: 0,
            damping: damping.clamp(0.90, 0.9995),
            brightness: brightness.clamp(0.05, 0.98),
            allpass_c: ((1.0 - frac) / (1.0 + frac)).clamp(-0.95, 0.95),
            ap_x1: 0.0,
            ap_y1: 0.0,
            lp_state: 0.0,
        }
    }

    pub fn pluck(&mut self, amplitude: f64, pick_pos: f64, mut seed: u32) {
        if seed == 0 { seed = 0x2026BEEF; }
        let amp = amplitude.clamp(0.01, 1.0);
        let pick_delay = ((pick_pos.clamp(0.08, 0.92) * (self.delay_int as f64)) as usize).clamp(1, self.delay_int - 1);
        let mut raw = vec![0.0_f64; self.delay_int];
        let mut mean = 0.0;
        for s in raw.iter_mut() {
            seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
            *s = ((((seed >> 8) as f64) / 8388608.0) - 1.0) * amp;
            mean += *s;
        }
        mean /= self.delay_int.max(1) as f64;
        for i in 0..self.delay_int {
            let mut v = raw[i] - mean;
            if i >= pick_delay { v -= 0.72 * (raw[i - pick_delay] - mean); }
            self.delay_buf[(self.write_idx + i) & WG_MASK] = v.clamp(-1.0, 1.0) as f32;
        }
        self.ap_x1 = 0.0;
        self.ap_y1 = 0.0;
        self.lp_state = 0.0;
    }

    pub fn tick(&mut self) -> f64 {
        let read_idx = self.write_idx.wrapping_sub(self.delay_int) & WG_MASK;
        let delayed = self.delay_buf[read_idx] as f64;
        let lp = self.damping * (self.brightness * delayed + (1.0 - self.brightness) * self.lp_state);
        self.lp_state = delayed;
        let mut y = self.allpass_c * lp + self.ap_x1 - self.allpass_c * self.ap_y1;
        if !y.is_finite() || y.abs() < 1.0e-24 { y = 0.0; }
        self.ap_x1 = lp;
        self.ap_y1 = y;
        self.delay_buf[self.write_idx] = y.clamp(-1.5, 1.5) as f32;
        self.write_idx = (self.write_idx + 1) & WG_MASK;
        y
    }
}

pub fn kl_reflection(area_left: f64, area_right: f64) -> f64 {
    let a1 = area_left.clamp(1.0e-6, 100.0);
    let a2 = area_right.clamp(1.0e-6, 100.0);
    ((a1 - a2) / (a1 + a2)).clamp(-0.995, 0.995)
}

pub fn is_fdtd_cfl_stable(courant_lambda: f64) -> bool {
    courant_lambda.is_finite() && courant_lambda > 0.0 && courant_lambda <= 0.7071067811865476
}

pub struct FdtdMembrane {
    pub lambda: f64,
    sigma: f64,
    curr: [f64; FDTD_DIM * FDTD_DIM],
    prev: [f64; FDTD_DIM * FDTD_DIM],
    next: [f64; FDTD_DIM * FDTD_DIM],
}

impl FdtdMembrane {
    pub fn new(sample_rate_hz: f64, wave_speed_mps: f64, grid_spacing_m: f64, damping_sigma: f64) -> Self {
        let fs = sample_rate_hz.clamp(8000.0, 192000.0);
        let c = wave_speed_mps.clamp(10.0, 1500.0);
        let dx = grid_spacing_m.clamp(0.005, 1.0);
        Self {
            lambda: ((c / fs) / dx).clamp(0.02, 0.68),
            sigma: damping_sigma.clamp(0.0001, 0.25),
            curr: [0.0; FDTD_DIM * FDTD_DIM],
            prev: [0.0; FDTD_DIM * FDTD_DIM],
            next: [0.0; FDTD_DIM * FDTD_DIM],
        }
    }

    pub fn strike(&mut self, gx: usize, gy: usize, amplitude: f64, radius: f64) {
        let amp = amplitude.clamp(-1.0, 1.0);
        let inv = 1.0 / (2.0 * radius.clamp(0.75, 6.0).powi(2));
        for y in 1..(FDTD_DIM - 1) {
            for x in 1..(FDTD_DIM - 1) {
                let dx = (x as f64) - (gx as f64);
                let dy = (y as f64) - (gy as f64);
                let idx = y * FDTD_DIM + x;
                self.curr[idx] = (self.curr[idx] + amp * (-(dx * dx + dy * dy) * inv).exp()).clamp(-1.5, 1.5);
            }
        }
    }

    pub fn step_and_sample(&mut self, lx: usize, ly: usize) -> f64 {
        let lam2 = self.lambda * self.lambda;
        let inv_den = 1.0 / (1.0 + self.sigma);
        for y in 1..(FDTD_DIM - 1) {
            for x in 1..(FDTD_DIM - 1) {
                let i = y * FDTD_DIM + x;
                let lap = self.curr[i - 1] + self.curr[i + 1] + self.curr[i - FDTD_DIM] + self.curr[i + FDTD_DIM] - 4.0 * self.curr[i];
                let mut u = inv_den * (2.0 * self.curr[i] - (1.0 - self.sigma) * self.prev[i] + lam2 * lap);
                if !u.is_finite() || u.abs() < 1.0e-24 { u = 0.0; }
                self.next[i] = u.clamp(-2.0, 2.0);
            }
        }
        self.prev = self.curr;
        self.curr = self.next;
        self.curr[ly.min(FDTD_DIM - 1) * FDTD_DIM + lx.min(FDTD_DIM - 1)]
    }
}

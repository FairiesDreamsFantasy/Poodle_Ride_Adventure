// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Modulation, Chorus & Hilbert Shifter Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

const HILBERT_I: [f64; 4] = [0.6923878, 0.9360654322959, 0.9882295226860, 0.9987488452737];
const HILBERT_Q: [f64; 4] = [0.4021921162426, 0.8561710882420, 0.9722909545651, 0.9952884791278];

#[derive(Debug, Clone, Copy, Default)]
pub struct Allpass1P {
    pub a: f64,
    x1: f64,
    y1: f64,
}

impl Allpass1P {
    pub fn tick(&mut self, x: f64) -> f64 {
        let mut y = self.a * x + self.x1 - self.a * self.y1;
        if !y.is_finite() || y.abs() < 1.0e-24 { y = 0.0; }
        self.x1 = x;
        self.y1 = y;
        y
    }
}

pub struct Phaser6 {
    fs: f64,
    pub lfo_rate_hz: f64,
    lfo_phase: f64,
    min_hz: f64,
    max_hz: f64,
    feedback: f64,
    wet_mix: f64,
    last_out: f64,
    stages: [Allpass1P; 6],
}

impl Phaser6 {
    pub fn new(fs: f64, lfo_rate_hz: f64, min_hz: f64, max_hz: f64, feedback: f64, wet_mix: f64) -> Self {
        let sr = fs.clamp(8000.0, 192000.0);
        let lo = min_hz.clamp(80.0, 4000.0);
        Self {
            fs: sr,
            lfo_rate_hz: lfo_rate_hz.clamp(0.05, 10.0),
            lfo_phase: 0.0,
            min_hz: lo,
            max_hz: max_hz.clamp(lo + 50.0, sr * 0.40),
            feedback: feedback.clamp(-0.82, 0.82),
            wet_mix: wet_mix.clamp(0.0, 1.0),
            last_out: 0.0,
            stages: [Allpass1P::default(); 6],
        }
    }

    pub fn tick(&mut self, input: f64) -> f64 {
        let x = if input.is_finite() { input } else { 0.0 };
        let lfo = 0.5 * (1.0 + self.lfo_phase.sin());
        let fc = self.min_hz * (self.max_hz / self.min_hz).powf(lfo);
        let t = (PI * fc / self.fs).tan();
        let a = ((1.0 - t) / (1.0 + t)).clamp(-0.995, 0.995);

        let mut sig = (x + self.feedback * self.last_out).clamp(-2.0, 2.0);
        for st in self.stages.iter_mut() {
            st.a = a;
            sig = st.tick(sig);
        }
        self.last_out = sig;
        self.lfo_phase = (self.lfo_phase + 2.0 * PI * self.lfo_rate_hz / self.fs) % (2.0 * PI);
        (x * (1.0 - 0.5 * self.wet_mix) + sig * (0.5 * self.wet_mix)).clamp(-1.5, 1.5)
    }
}

pub struct HilbertShifter {
    fs: f64,
    pub shift_hz: f64,
    phase: f64,
    delay_i: f64,
    branch_i: [Allpass1P; 4],
    branch_q: [Allpass1P; 4],
}

impl HilbertShifter {
    pub fn new(fs: f64, shift_hz: f64) -> Self {
        let mut bi = [Allpass1P::default(); 4];
        let mut bq = [Allpass1P::default(); 4];
        for k in 0..4 {
            bi[k].a = HILBERT_I[k];
            bq[k].a = HILBERT_Q[k];
        }
        Self {
            fs: fs.clamp(8000.0, 192000.0),
            shift_hz: shift_hz.clamp(-2000.0, 2000.0),
            phase: 0.0,
            delay_i: 0.0,
            branch_i: bi,
            branch_q: bq,
        }
    }

    pub fn tick(&mut self, input: f64) -> f64 {
        let x = if input.is_finite() { input } else { 0.0 };
        let (mut si, mut sq) = (x, x);
        for k in 0..4 {
            si = self.branch_i[k].tick(si);
            sq = self.branch_q[k].tick(sq);
        }
        let aligned_i = self.delay_i;
        self.delay_i = si;
        let out = aligned_i * self.phase.cos() - sq * self.phase.sin();
        self.phase = (self.phase + 2.0 * PI * self.shift_hz / self.fs).rem_euclid(2.0 * PI);
        out.clamp(-1.5, 1.5)
    }
}

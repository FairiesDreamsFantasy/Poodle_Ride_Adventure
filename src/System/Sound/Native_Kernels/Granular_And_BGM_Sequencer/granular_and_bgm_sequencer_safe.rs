// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Safe Kernel (Rust)

#![allow(dead_code)]

pub const BGM_PPQN: u64 = 960;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MusicScale {
    Major = 0,
    NaturalMinor = 1,
    Dorian = 2,
    Mixolydian = 3,
    PentatonicMajor = 4,
    Lydian = 5,
}

const SCALE_MASKS: [u16; 6] = [0x0AB5, 0x05AD, 0x06AD, 0x06B5, 0x0295, 0x0AD5];

pub struct BgmTransport {
    sample_rate_hz: f64,
    pub bpm: f64,
    pub target_bpm: f64,
    pub slew_bpm_per_sec: f64,
    pub swing_ratio: f64,
    pub beats_per_bar: u32,
    tick_accum: f64,
    pub total_ticks: u64,
    pub current_bar: u32,
    pub current_beat: u32,
    pub current_step16: u32,
}

impl BgmTransport {
    pub fn new(sample_rate_hz: f64, bpm: f64, beats_per_bar: u32) -> Self {
        let b = bpm.clamp(30.0, 300.0);
        Self {
            sample_rate_hz: sample_rate_hz.clamp(8000.0, 192000.0),
            bpm: b,
            target_bpm: b,
            slew_bpm_per_sec: 40.0,
            swing_ratio: 0.50,
            beats_per_bar: beats_per_bar.clamp(1, 16),
            tick_accum: 0.0,
            total_ticks: 0,
            current_bar: 0,
            current_beat: 0,
            current_step16: 0,
        }
    }

    pub fn advance(&mut self, frames: usize) -> u32 {
        if frames == 0 { return 0; }
        let dt = (frames as f64) / self.sample_rate_hz;
        let diff = self.target_bpm - self.bpm;
        let max_d = self.slew_bpm_per_sec * dt;
        if diff.abs() <= max_d {
            self.bpm = self.target_bpm;
        } else {
            self.bpm += if diff > 0.0 { max_d } else { -max_d };
        }
        self.tick_accum += (self.bpm / 60.0) * (BGM_PPQN as f64) * dt;
        let elapsed = self.tick_accum.floor() as u32;
        self.tick_accum -= elapsed as f64;
        self.total_ticks += elapsed as u64;

        let ticks_per_bar = BGM_PPQN * (self.beats_per_bar as u64);
        self.current_bar = (self.total_ticks / ticks_per_bar) as u32;
        let bar_ticks = self.total_ticks % ticks_per_bar;
        self.current_beat = (bar_ticks / BGM_PPQN) as u32;
        self.current_step16 = ((bar_ticks / (BGM_PPQN / 4)) % ((self.beats_per_bar * 4) as u64)) as u32;
        elapsed
    }
}

pub fn euclidean_rhythm(pulses: usize, steps: usize, rotation: usize) -> Vec<bool> {
    let n = steps.clamp(1, 32);
    let k = pulses.min(n);
    let mut raw = vec![false; n];
    let mut bucket = 0usize;
    for slot in raw.iter_mut() {
        bucket += k;
        if bucket >= n {
            bucket -= n;
            *slot = true;
        }
    }
    let mut out = vec![false; n];
    let r = rotation % n;
    for i in 0..n {
        out[(i + r) % n] = raw[i];
    }
    out
}

pub fn quantize_to_scale(midi_note: i32, root_pc: i32, scale: MusicScale) -> i32 {
    let clamped = midi_note.clamp(0, 127);
    let root = root_pc.rem_euclid(12);
    let mask = SCALE_MASKS[scale as usize];
    for d in 0..=6 {
        if clamped + d <= 127 {
            let pc = (clamped + d - root).rem_euclid(12);
            if (mask & (1u16 << pc)) != 0 { return clamped + d; }
        }
        if d > 0 && clamped - d >= 0 {
            let pc = (clamped - d - root).rem_euclid(12);
            if (mask & (1u16 << pc)) != 0 { return clamped - d; }
        }
    }
    clamped
}

pub fn swing_delay_seconds(bpm: f64, swing_ratio: f64, step16: u32) -> f64 {
    if (step16 & 1) == 0 { return 0.0; }
    let b = bpm.clamp(30.0, 300.0);
    let sw = swing_ratio.clamp(0.50, 0.72);
    (sw - 0.50) * (60.0 / (b * 2.0))
}

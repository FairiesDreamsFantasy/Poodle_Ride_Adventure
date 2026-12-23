// SPDX-License-Identifier: GPL-3.0-or-later
//! replay_determinism_auditor.rs — Rust RLE input tape & quantized state-hash verifier

const FNV_OFFSET_64: u64 = 14695981039346656037;
const FNV_PRIME_64: u64 = 1099511628211;

fn mix64(mut h: u64, v: u64) -> u64 {
    for b in v.to_le_bytes() {
        h ^= b as u64;
        h = h.wrapping_mul(FNV_PRIME_64);
    }
    h
}

#[derive(Debug, Clone, Copy)]
pub struct InputRun {
    pub input_mask: u32,
    pub repeat_frames: u32,
}

pub struct ReplayTape {
    pub initial_seed: u64,
    pub runs: Vec<InputRun>,
    pub total_frames: u64,
}

impl ReplayTape {
    pub fn new(seed: u64) -> Self {
        Self { initial_seed: seed, runs: Vec::new(), total_frames: 0 }
    }

    pub fn record(&mut self, mask: u32) {
        if let Some(last) = self.runs.last_mut() {
            if last.input_mask == mask && last.repeat_frames < u32::MAX {
                last.repeat_frames += 1;
                self.total_frames += 1;
                return;
            }
        }
        self.runs.push(InputRun { input_mask: mask, repeat_frames: 1 });
        self.total_frames += 1;
    }

    pub fn sample(&self, frame_index: u64) -> Option<u32> {
        let mut cursor = 0u64;
        for r in &self.runs {
            let next = cursor + r.repeat_frames as u64;
            if frame_index < next { return Some(r.input_mask); }
            cursor = next;
        }
        None
    }
}

pub struct DeterminismAuditor {
    pub rolling_hash: u64,
}

impl DeterminismAuditor {
    pub fn new(seed: u64) -> Self {
        Self { rolling_hash: mix64(FNV_OFFSET_64, seed) }
    }

    pub fn hash_step(&mut self, tick: u64, area_id: u32, poodle_id: u32, x: f64, y: f64, z: f64, heading: f64) -> u64 {
        let q = |v: f64| if v.is_finite() { (v * 1000.0).round() as i64 as u64 } else { 0u64 };
        let mut h = mix64(self.rolling_hash, tick);
        h = mix64(h, ((area_id as u64) << 32) | poodle_id as u64);
        h = mix64(h, q(x));
        h = mix64(h, q(y));
        h = mix64(h, q(z));
        self.rolling_hash = mix64(h, q(heading));
        self.rolling_hash
    }
}

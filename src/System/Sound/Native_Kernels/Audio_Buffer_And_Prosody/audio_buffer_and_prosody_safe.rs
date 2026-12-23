// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Ring Buffer, Resampler & Prosody Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const RING_CAPACITY: usize = 4096;
const RING_MASK: usize = RING_CAPACITY - 1;

pub struct StereoSpscRing {
    left: [f32; RING_CAPACITY],
    right: [f32; RING_CAPACITY],
    write_idx: usize,
    read_idx: usize,
    pub overruns: u64,
    pub underruns: u64,
}

impl StereoSpscRing {
    pub fn new() -> Self {
        Self {
            left: [0.0; RING_CAPACITY],
            right: [0.0; RING_CAPACITY],
            write_idx: 0,
            read_idx: 0,
            overruns: 0,
            underruns: 0,
        }
    }

    pub fn available_read(&self) -> usize { self.write_idx.wrapping_sub(self.read_idx) }
    pub fn available_write(&self) -> usize { RING_CAPACITY - self.available_read() }

    pub fn push(&mut self, left: &[f32], right: &[f32]) -> usize {
        let req = left.len().min(right.len());
        let avail = self.available_write();
        let n = req.min(avail);
        if req > avail {
            self.overruns += (req - avail) as u64;
        }
        for i in 0..n {
            let slot = self.write_idx.wrapping_add(i) & RING_MASK;
            self.left[slot] = if left[i].is_finite() { left[i] } else { 0.0 };
            self.right[slot] = if right[i].is_finite() { right[i] } else { 0.0 };
        }
        self.write_idx = self.write_idx.wrapping_add(n);
        n
    }

    pub fn pop(&mut self, left: &mut [f32], right: &mut [f32]) -> usize {
        let req = left.len().min(right.len());
        let avail = self.available_read();
        let n = req.min(avail);
        if req > avail {
            self.underruns += (req - avail) as u64;
        }
        for i in 0..n {
            let slot = self.read_idx.wrapping_add(i) & RING_MASK;
            left[i] = self.left[slot];
            right[i] = self.right[slot];
        }
        for i in n..req {
            left[i] = 0.0;
            right[i] = 0.0;
        }
        self.read_idx = self.read_idx.wrapping_add(n);
        n
    }
}

pub fn blackman_sinc(x: f64, half_taps: i32) -> f64 {
    if half_taps <= 0 { return 0.0; }
    let ax = x.abs();
    let ht = half_taps as f64;
    if ax >= ht { return 0.0; }
    let sinc = if ax < 1.0e-8 { 1.0 } else { (PI * x).sin() / (PI * x) };
    let r = x / ht;
    let win = 0.42 + 0.50 * (PI * r).cos() + 0.08 * (2.0 * PI * r).cos();
    sinc * win
}

pub fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut h: u64 = 14695981039346656037;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(1099511628211);
    }
    h
}

#[derive(Debug, Clone, Copy)]
pub struct TtsUtterance {
    pub text_hash: u64,
    pub priority: u32,
    pub scheduled_ms: f64,
    pub duration_est_ms: f64,
    pub interrupt_current: bool,
}

pub struct IpadosTtsScheduler {
    min_stagger_ms: f64,
    dedup_window_ms: f64,
    last_dispatch_ms: f64,
    last_spoken_ms: f64,
    last_spoken_hash: u64,
    queue: Vec<TtsUtterance>,
}

impl IpadosTtsScheduler {
    pub fn new(ipados_safe_mode: bool) -> Self {
        Self {
            min_stagger_ms: if ipados_safe_mode { 180.0 } else { 45.0 },
            dedup_window_ms: 650.0,
            last_dispatch_ms: -10000.0,
            last_spoken_ms: -10000.0,
            last_spoken_hash: 0,
            queue: Vec::with_capacity(32),
        }
    }

    pub fn enqueue(&mut self, text: &str, priority: u32, interrupt: bool, now_ms: f64) -> bool {
        if text.is_empty() { return false; }
        let h = fnv1a_64(text.as_bytes());
        if h == self.last_spoken_hash && (now_ms - self.last_spoken_ms) < self.dedup_window_ms {
            return false;
        }
        if self.queue.iter().any(|u| u.text_hash == h) {
            return false;
        }
        if interrupt { self.queue.clear(); }
        if self.queue.len() >= 32 { return false; }
        let entry = TtsUtterance {
            text_hash: h,
            priority,
            scheduled_ms: now_ms,
            duration_est_ms: ((text.len() as f64) * 62.0).clamp(260.0, 9000.0),
            interrupt_current: interrupt,
        };
        let pos = self.queue.iter().position(|u| u.priority < priority).unwrap_or(self.queue.len());
        self.queue.insert(pos, entry);
        true
    }

    pub fn poll_next(&mut self, now_ms: f64) -> Option<TtsUtterance> {
        if self.queue.is_empty() || (now_ms - self.last_dispatch_ms) < self.min_stagger_ms {
            return None;
        }
        let next = self.queue.remove(0);
        self.last_dispatch_ms = now_ms;
        self.last_spoken_hash = next.text_hash;
        self.last_spoken_ms = now_ms;
        Some(next)
    }
}

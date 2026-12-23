// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (Rust)

use std::f64::consts::TAU;

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum SchedCategory { General, Hoofstep, JumpLanding, ElevatorChime, PortalWarmup, AmbientCue }

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum RamPressureTier { Optimal, Moderate, Elevated, CriticalIpadOs }

#[derive(Clone, Debug)]
pub struct ScheduledEvent {
    pub event_id: u64,
    pub generation: u32,
    pub category: SchedCategory,
    pub fire_time_sec: f64,
    pub payload_a: i32,
    pub payload_b: f64,
}

pub struct FixedClock {
    pub fixed_dt_sec: f64,
    pub sim_time_sec: f64,
    pub alpha: f64,
    pub tick_count: u64,
    pub paused: bool,
    accum: f64,
}

impl FixedClock {
    pub fn new(fixed_dt_sec: f64) -> Self {
        let dt = if fixed_dt_sec.is_finite() && (0.001..=0.1).contains(&fixed_dt_sec) { fixed_dt_sec } else { 1.0 / 60.0 };
        Self { fixed_dt_sec: dt, sim_time_sec: 0.0, alpha: 0.0, tick_count: 0, paused: false, accum: 0.0 }
    }
    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
        if paused { self.accum = 0.0; self.alpha = 0.0; }
    }
    pub fn advance(&mut self, raw_dt: f64) -> usize {
        if self.paused || !raw_dt.is_finite() || raw_dt <= 0.0 { return 0; }
        self.accum += raw_dt.min(0.10);
        let mut steps = 0;
        while self.accum >= self.fixed_dt_sec && steps < 6 {
            self.accum -= self.fixed_dt_sec;
            self.sim_time_sec += self.fixed_dt_sec;
            self.tick_count += 1;
            steps += 1;
        }
        if self.accum > self.fixed_dt_sec { self.accum %= self.fixed_dt_sec; }
        self.alpha = (self.accum / self.fixed_dt_sec).clamp(0.0, 1.0);
        steps
    }
}

pub struct EventTimeline {
    now_sec: f64,
    gen: u32,
    next_id: u64,
    events: Vec<ScheduledEvent>,
}

impl EventTimeline {
    pub fn new() -> Self { Self { now_sec: 0.0, gen: 1, next_id: 1, events: Vec::new() } }
    pub fn schedule(&mut self, cat: SchedCategory, delay_sec: f64, payload_a: i32, payload_b: f64) -> u64 {
        if !delay_sec.is_finite() { return 0; }
        let id = self.next_id;
        self.next_id += 1;
        self.events.push(ScheduledEvent {
            event_id: id, generation: self.gen, category: cat,
            fire_time_sec: self.now_sec + delay_sec.max(0.0), payload_a, payload_b,
        });
        id
    }
    pub fn cancel_category(&mut self, cat: SchedCategory) -> usize {
        let before = self.events.len();
        self.events.retain(|e| e.category != cat);
        before - self.events.len()
    }
    pub fn invalidate_all_on_pause_or_exit(&mut self) -> u32 {
        self.gen = self.gen.wrapping_add(1);
        self.events.clear();
        self.gen
    }
    pub fn advance_and_pop(&mut self, dt_sec: f64) -> Vec<ScheduledEvent> {
        if !dt_sec.is_finite() || dt_sec < 0.0 { return Vec::new(); }
        self.now_sec += dt_sec;
        let cur_gen = self.gen;
        let now = self.now_sec;
        let mut fired = Vec::new();
        let mut keep = Vec::with_capacity(self.events.len());
        for e in self.events.drain(..) {
            if e.generation != cur_gen { continue; }
            if e.fire_time_sec <= now + 1e-12 { fired.push(e); } else { keep.push(e); }
        }
        self.events = keep;
        fired.sort_by(|a, b| a.fire_time_sec.total_cmp(&b.fire_time_sec).then(a.event_id.cmp(&b.event_id)));
        fired
    }
}

pub struct Xoshiro256SS { s: [u64; 4] }

impl Xoshiro256SS {
    pub fn new(seed: u64) -> Self {
        let mut sm = if seed != 0 { seed } else { 0x517cc1b727220a95 };
        let mut s = [0u64; 4];
        for slot in &mut s {
            sm = sm.wrapping_add(0x9e3779b97f4a7c15);
            let mut z = sm;
            z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
            *slot = z ^ (z >> 31);
        }
        Self { s }
    }
    pub fn next_u64(&mut self) -> u64 {
        let res = (self.s[1].wrapping_mul(5)).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0]; self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2]; self.s[0] ^= self.s[3];
        self.s[2] ^= t; self.s[3] = self.s[3].rotate_left(45);
        res
    }
    pub fn next_unit(&mut self) -> f64 { (self.next_u64() >> 11) as f64 * (1.0 / 9007199254740992.0) }
    pub fn next_gaussian(&mut self, mean: f64, stddev: f64) -> f64 {
        let u1 = self.next_unit().max(1e-12);
        let u2 = self.next_unit();
        mean + (-2.0 * u1.ln()).sqrt() * (TAU * u2).cos() * stddev.abs()
    }
}

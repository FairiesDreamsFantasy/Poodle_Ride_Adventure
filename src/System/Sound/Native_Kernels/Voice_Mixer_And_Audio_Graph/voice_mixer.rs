// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (Rust)

use std::collections::VecDeque;
use std::f64::consts::{FRAC_PI_2, FRAC_PI_4, SQRT_2};

pub const MAX_BUSES: usize = 32;
pub const MAX_VOICES: usize = 64;

#[repr(usize)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum BusId {
    Master = 0,
    PoodleVocals = 1,
    Hoofsteps = 2,
    JumpLandings = 3,
    EnvironmentReverb = 4,
    Ambience = 5,
    Bgm = 6,
    UiTts = 7,
    BabylonianIsolated = 8,
}

#[inline]
pub fn sanitize(x: f64) -> f64 {
    if !x.is_finite() || x.abs() < 1e-24 { 0.0 } else { x }
}

#[inline]
pub fn db_to_linear(db: f64) -> f64 {
    if !db.is_finite() || db <= -144.0 { 0.0 } else { 10.0_f64.powf(db.clamp(-144.0, 36.0) / 20.0) }
}

#[inline]
pub fn linear_to_db(lin: f64) -> f64 {
    if !lin.is_finite() || lin <= 1e-7 { -140.0 } else { 20.0 * lin.log10() }
}

#[inline]
pub fn time_const_coeff(time_sec: f64, sample_rate: f64) -> f64 {
    let sr = sample_rate.clamp(8000.0, 192000.0);
    if !time_sec.is_finite() || time_sec <= 1e-6 { 1.0 } else { 1.0 - (-1.0 / (time_sec * sr)).exp() }
}

#[inline]
pub fn equal_power_pan(pan: f64) -> (f64, f64) {
    let theta = (sanitize(pan).clamp(-1.0, 1.0) + 1.0) * FRAC_PI_4;
    (theta.cos(), theta.sin())
}

#[inline]
pub fn equal_power_crossfade(xfade: f64) -> (f64, f64) {
    let theta = sanitize(xfade).clamp(0.0, 1.0) * FRAC_PI_2;
    (theta.cos(), theta.sin())
}

#[inline]
pub fn soft_clip_tanh(x: f64, drive: f64) -> f64 {
    let c = sanitize(x);
    let d = sanitize(drive).clamp(0.25, 12.0);
    let norm = d.tanh();
    if norm.abs() < 1e-9 { c } else { (c * d).tanh() / norm }
}

#[derive(Clone, Debug)]
pub struct SmoothParam {
    pub current: f64,
    pub target: f64,
    pub coeff: f64,
    pub min_val: f64,
    pub max_val: f64,
}

impl SmoothParam {
    pub fn new(initial: f64, time_sec: f64, sr: f64, min_val: f64, max_val: f64) -> Self {
        let v = sanitize(initial).clamp(min_val, max_val);
        Self { current: v, target: v, coeff: time_const_coeff(time_sec, sr), min_val, max_val }
    }
    pub fn set_target(&mut self, value: f64) {
        self.target = sanitize(value).clamp(self.min_val, self.max_val);
    }
    pub fn step(&mut self) -> f64 {
        let delta = self.target - self.current;
        if delta.abs() < 1e-12 { self.current = self.target; } else { self.current += delta * self.coeff; }
        sanitize(self.current)
    }
}

#[derive(Clone, Debug)]
pub struct BusSend {
    pub target_bus: usize,
    pub gain: f64,
    pub pre_fader: bool,
}

#[derive(Clone, Debug)]
pub struct BusMeter {
    pub peak_l: f64,
    pub peak_r: f64,
    pub rms_sq_l: f64,
    pub rms_sq_r: f64,
    pub attack_coeff: f64,
    pub release_coeff: f64,
    pub clip_samples: u64,
}

impl BusMeter {
    pub fn new(sr: f64) -> Self {
        Self {
            peak_l: 0.0, peak_r: 0.0, rms_sq_l: 0.0, rms_sq_r: 0.0,
            attack_coeff: time_const_coeff(0.002, sr),
            release_coeff: time_const_coeff(0.250, sr),
            clip_samples: 0,
        }
    }
    pub fn update(&mut self, l: f64, r: f64) {
        let (al, ar) = (l.abs(), r.abs());
        if al > 1.0 || ar > 1.0 { self.clip_samples += 1; }
        let cl = if al > self.peak_l { self.attack_coeff } else { self.release_coeff };
        let cr = if ar > self.peak_r { self.attack_coeff } else { self.release_coeff };
        self.peak_l = sanitize(self.peak_l + (al - self.peak_l) * cl);
        self.peak_r = sanitize(self.peak_r + (ar - self.peak_r) * cr);
        self.rms_sq_l = sanitize(self.rms_sq_l + (l * l - self.rms_sq_l) * self.release_coeff);
        self.rms_sq_r = sanitize(self.rms_sq_r + (r * r - self.rms_sq_r) * self.release_coeff);
    }
}

#[derive(Clone, Debug)]
pub struct BusNode {
    pub active: bool,
    pub muted: bool,
    pub solo: bool,
    pub parent_bus: Option<usize>,
    pub soft_clip_enabled: bool,
    pub soft_clip_drive: f64,
    pub fader_gain: SmoothParam,
    pub pan: SmoothParam,
    pub sends: Vec<BusSend>,
    pub meter: BusMeter,
    pub accum_l: f64,
    pub accum_r: f64,
    pub out_l: f64,
    pub out_r: f64,
}

#[derive(Clone, Debug, Default)]
pub struct VoiceSlot {
    pub voice_id: u32,
    pub active: bool,
    pub bus_id: usize,
    pub priority: i32,
    pub age_sec: f64,
    pub rms_level: f64,
    pub is_protected_crafted: bool,
}

pub struct AudioGraphMixer {
    pub sample_rate: f64,
    pub max_voices: usize,
    pub buses: Vec<BusNode>,
    pub topo_order: Vec<usize>,
    pub voices: Vec<VoiceSlot>,
}

impl AudioGraphMixer {
    pub fn new(sample_rate: f64, max_voices: usize) -> Self {
        let sr = sample_rate.clamp(8000.0, 192000.0);
        let mut buses = Vec::with_capacity(MAX_BUSES);
        for _ in 0..MAX_BUSES {
            buses.push(BusNode {
                active: false, muted: false, solo: false, parent_bus: None,
                soft_clip_enabled: false, soft_clip_drive: 1.5,
                fader_gain: SmoothParam::new(1.0, 0.010, sr, 0.0, 8.0),
                pan: SmoothParam::new(0.0, 0.010, sr, -1.0, 1.0),
                sends: Vec::new(), meter: BusMeter::new(sr),
                accum_l: 0.0, accum_r: 0.0, out_l: 0.0, out_r: 0.0,
            });
        }
        buses[0].active = true;
        buses[0].soft_clip_enabled = true;
        buses[0].soft_clip_drive = 1.25;
        for i in 1..=(BusId::BabylonianIsolated as usize) {
            buses[i].active = true;
            buses[i].parent_bus = Some(0);
        }
        let mut m = Self {
            sample_rate: sr,
            max_voices: max_voices.clamp(4, MAX_VOICES),
            buses,
            topo_order: Vec::new(),
            voices: vec![VoiceSlot::default(); MAX_VOICES],
        };
        m.rebuild_topology();
        m
    }

    pub fn add_send(&mut self, src: usize, dst: usize, gain_db: f64, pre_fader: bool) -> bool {
        if src >= MAX_BUSES || dst >= MAX_BUSES || src == dst { return false; }
        if src == BusId::BabylonianIsolated as usize && dst == BusId::EnvironmentReverb as usize {
            return false;
        }
        self.buses[src].sends.push(BusSend { target_bus: dst, gain: db_to_linear(gain_db), pre_fader });
        self.rebuild_topology()
    }

    pub fn rebuild_topology(&mut self) -> bool {
        let mut in_deg = [0usize; MAX_BUSES];
        let mut active_total = 0usize;
        for b in &self.buses {
            if !b.active { continue; }
            active_total += 1;
            if let Some(p) = b.parent_bus {
                if p < MAX_BUSES && self.buses[p].active { in_deg[p] += 1; }
            }
            for s in &b.sends {
                if s.target_bus < MAX_BUSES && self.buses[s.target_bus].active { in_deg[s.target_bus] += 1; }
            }
        }
        let mut q = VecDeque::new();
        for i in 0..MAX_BUSES {
            if self.buses[i].active && in_deg[i] == 0 { q.push_back(i); }
        }
        self.topo_order.clear();
        while let Some(u) = q.pop_front() {
            self.topo_order.push(u);
            if let Some(p) = self.buses[u].parent_bus {
                if p < MAX_BUSES && self.buses[p].active {
                    in_deg[p] -= 1;
                    if in_deg[p] == 0 { q.push_back(p); }
                }
            }
            let targets: Vec<usize> = self.buses[u].sends.iter().map(|s| s.target_bus).collect();
            for dst in targets {
                if dst < MAX_BUSES && self.buses[dst].active {
                    in_deg[dst] -= 1;
                    if in_deg[dst] == 0 { q.push_back(dst); }
                }
            }
        }
        self.topo_order.len() == active_total
    }

    pub fn clear_accumulators(&mut self) {
        for b in &mut self.buses { b.accum_l = 0.0; b.accum_r = 0.0; }
    }

    pub fn inject_bus(&mut self, bus_id: usize, l: f64, r: f64) {
        if bus_id < MAX_BUSES && self.buses[bus_id].active {
            self.buses[bus_id].accum_l += sanitize(l);
            self.buses[bus_id].accum_r += sanitize(r);
        }
    }

    pub fn process_frame(&mut self) -> (f64, f64) {
        let any_solo = self.buses[1..].iter().any(|b| b.active && b.solo);
        let order = self.topo_order.clone();
        for id in order {
            let (in_l, in_r) = (sanitize(self.buses[id].accum_l), sanitize(self.buses[id].accum_r));
            let pre_sends: Vec<(usize, f64)> = self.buses[id].sends.iter()
                .filter(|s| s.pre_fader).map(|s| (s.target_bus, s.gain)).collect();
            for (dst, g) in pre_sends {
                self.buses[dst].accum_l += in_l * g;
                self.buses[dst].accum_r += in_r * g;
            }
            let gain = self.buses[id].fader_gain.step();
            let (pl, pr) = equal_power_pan(self.buses[id].pan.step());
            let audible = !self.buses[id].muted && (id == 0 || !any_solo || self.buses[id].solo);
            let mut out_l = if audible { in_l * gain * pl * SQRT_2 } else { 0.0 };
            let mut out_r = if audible { in_r * gain * pr * SQRT_2 } else { 0.0 };
            if self.buses[id].soft_clip_enabled {
                let d = self.buses[id].soft_clip_drive;
                out_l = soft_clip_tanh(out_l, d);
                out_r = soft_clip_tanh(out_r, d);
            }
            out_l = sanitize(out_l);
            out_r = sanitize(out_r);
            self.buses[id].out_l = out_l;
            self.buses[id].out_r = out_r;
            self.buses[id].meter.update(out_l, out_r);

            let post_sends: Vec<(usize, f64)> = self.buses[id].sends.iter()
                .filter(|s| !s.pre_fader).map(|s| (s.target_bus, s.gain)).collect();
            for (dst, g) in post_sends {
                self.buses[dst].accum_l += out_l * g;
                self.buses[dst].accum_r += out_r * g;
            }
            if let Some(p) = self.buses[id].parent_bus {
                self.buses[p].accum_l += out_l;
                self.buses[p].accum_r += out_r;
            }
        }
        (self.buses[0].out_l, self.buses[0].out_r)
    }

    pub fn allocate_voice(&mut self, voice_id: u32, bus_id: usize, priority: i32,
                          rms_level: f64, is_protected_crafted: bool) -> Option<usize> {
        if bus_id >= MAX_BUSES { return None; }
        let mut free_slot = None;
        for i in 0..self.max_voices {
            if self.voices[i].active && self.voices[i].voice_id == voice_id {
                self.voices[i].bus_id = bus_id;
                self.voices[i].priority = priority;
                self.voices[i].rms_level = sanitize(rms_level);
                self.voices[i].age_sec = 0.0;
                return Some(i);
            }
            if !self.voices[i].active && free_slot.is_none() { free_slot = Some(i); }
        }
        if let Some(idx) = free_slot {
            self.voices[idx] = VoiceSlot {
                voice_id, active: true, bus_id, priority, age_sec: 0.0,
                rms_level: sanitize(rms_level), is_protected_crafted,
            };
            return Some(idx);
        }
        let mut victim = None;
        let mut best_score = f64::MAX;
        for i in 0..self.max_voices {
            let v = &self.voices[i];
            if v.is_protected_crafted && !is_protected_crafted { continue; }
            if v.priority > priority { continue; }
            let score = (v.priority as f64) * 100.0 + v.rms_level * 20.0 - v.age_sec * 2.0;
            if score < best_score { best_score = score; victim = Some(i); }
        }
        if let Some(idx) = victim {
            self.voices[idx] = VoiceSlot {
                voice_id, active: true, bus_id, priority, age_sec: 0.0,
                rms_level: sanitize(rms_level), is_protected_crafted,
            };
        }
        victim
    }
}

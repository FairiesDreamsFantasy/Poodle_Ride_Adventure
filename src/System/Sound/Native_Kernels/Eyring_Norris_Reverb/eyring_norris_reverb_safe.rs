// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const SPEED_OF_SOUND_M_S: f64 = 343.2;
pub const FT_TO_METERS: f64 = 0.3048;
pub const MAX_BIBO_FEEDBACK: f64 = 0.96;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum AcousticEnclosure {
    IndoorRoom = 0,
    OpenPorch = 1,
    Archway = 2,
    MeditationHall = 3,
    OutdoorCourtyard = 4,
}

#[derive(Copy, Clone, Debug)]
pub struct RoomCavity {
    pub width_ft: f64,
    pub length_ft: f64,
    pub ceiling_ft: f64,
    pub floor_alpha: f64,
    pub ceiling_alpha: f64,
    pub wall_alpha: f64,
    pub temperature_c: f64,
    pub relative_humidity_pct: f64,
    pub listener_distance_m: f64,
    pub enclosure: AcousticEnclosure,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct EarlyReflectionTap {
    pub delay_sec: f64,
    pub gain: f64,
    pub pan: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct DerivedReverbProfile {
    pub volume_m3: f64,
    pub surface_area_m2: f64,
    pub mean_absorption: f64,
    pub air_attenuation_m: f64,
    pub rt60_sec: f64,
    pub room_constant_m2: f64,
    pub critical_distance_m: f64,
    pub wet_gain: f64,
    pub dry_gain: f64,
    pub pre_delay_sec: f64,
    pub schroeder_feedback: f64,
    pub hf_damping_hz: f64,
    pub bypass_dry_zone: bool,
    pub early_taps: [EarlyReflectionTap; 6],
}

fn safe_clamp(v: f64, lo: f64, hi: f64) -> f64 {
    if !v.is_finite() {
        lo
    } else {
        v.clamp(lo, hi)
    }
}

fn sanitize_f32(v: f32) -> f32 {
    if !v.is_finite() || v.abs() < 1e-24 {
        0.0
    } else {
        v.clamp(-2.0, 2.0)
    }
}

pub fn iso9613_air_absorption_m(freq_hz: f64, temp_c: f64, rh_pct: f64) -> f64 {
    let f = safe_clamp(freq_hz, 63.0, 16000.0);
    let t_k = safe_clamp(temp_c + 273.15, 240.0, 330.0);
    let t_rel = t_k / 293.15;
    let rh = safe_clamp(rh_pct, 5.0, 100.0);

    let c_sat = -6.8346 * (273.16 / t_k).powf(1.261) + 4.6151;
    let h_mol = rh * 10.0_f64.powf(c_sat);

    let fr_o = 24.0 + 4.04e4 * h_mol * ((0.02 + h_mol) / (0.391 + h_mol));
    let fr_n = t_rel.powf(-0.5)
        * (9.0 + 280.0 * h_mol * (-4.170 * (t_rel.powf(-1.0 / 3.0) - 1.0)).exp());

    let f2 = f * f;
    let classic = 1.84e-11 * t_rel.sqrt();
    let o2 = 0.01275 * (-2239.1 / t_k).exp() / (fr_o + f2 / fr_o);
    let n2 = 0.1068 * (-3352.0 / t_k).exp() / (fr_n + f2 / fr_n);

    let alpha_db_m = 8.686 * f2 * (classic + t_rel.powf(-2.5) * (o2 + n2));
    safe_clamp(alpha_db_m / 4.342944819, 0.0001, 0.08)
}

pub fn derive_eyring_reverb(cavity: &RoomCavity, sample_rate_hz: f64) -> DerivedReverbProfile {
    let fs = safe_clamp(sample_rate_hz, 22050.0, 192000.0);
    let w_m = safe_clamp(cavity.width_ft, 4.0, 5000.0) * FT_TO_METERS;
    let l_m = safe_clamp(cavity.length_ft, 4.0, 5000.0) * FT_TO_METERS;
    let h_m = safe_clamp(cavity.ceiling_ft, 7.0, 200.0) * FT_TO_METERS;

    let vol = w_m * l_m * h_m;
    let s_floor = w_m * l_m;
    let s_walls = 2.0 * (w_m + l_m) * h_m;
    let s_total = 2.0 * s_floor + s_walls;

    let a_floor = safe_clamp(cavity.floor_alpha, 0.01, 0.99);
    let mut a_ceil = safe_clamp(cavity.ceiling_alpha, 0.01, 0.99);
    let mut a_wall = safe_clamp(cavity.wall_alpha, 0.01, 0.99);

    if cavity.enclosure == AcousticEnclosure::OutdoorCourtyard {
        a_ceil = 0.99;
        a_wall = safe_clamp(a_wall + 0.55, 0.65, 0.98);
    }

    let alpha_bar = safe_clamp(
        (s_floor * a_floor + s_floor * a_ceil + s_walls * a_wall) / s_total,
        0.015,
        0.985,
    );
    let m_air = iso9613_air_absorption_m(2000.0, cavity.temperature_c, cavity.relative_humidity_pct);

    if matches!(
        cavity.enclosure,
        AcousticEnclosure::OpenPorch
            | AcousticEnclosure::Archway
            | AcousticEnclosure::MeditationHall
    ) {
        return DerivedReverbProfile {
            volume_m3: vol,
            surface_area_m2: s_total,
            mean_absorption: alpha_bar,
            air_attenuation_m: m_air,
            rt60_sec: 0.0,
            room_constant_m2: 0.0,
            critical_distance_m: 0.0,
            wet_gain: 0.0,
            dry_gain: 1.0,
            pre_delay_sec: 0.0,
            schroeder_feedback: 0.0,
            hf_damping_hz: safe_clamp(0.42 * fs, 1000.0, 18000.0),
            bypass_dry_zone: true,
            early_taps: [EarlyReflectionTap::default(); 6],
        };
    }

    let denom = -s_total * (1.0 - alpha_bar).ln() + 4.0 * m_air * vol;
    let mut rt60 = safe_clamp(if denom > 1e-6 { (0.161 * vol) / denom } else { 0.35 }, 0.08, 6.5);
    let room_const = (s_total * alpha_bar) / (1.0 - alpha_bar);
    let crit_dist = 0.141 * (1.6 * room_const).sqrt();
    let r_list = safe_clamp(cavity.listener_distance_m, 0.6, 40.0);
    let rev_ratio = (r_list * r_list) / (crit_dist * crit_dist + r_list * r_list);
    let mut wet = safe_clamp(0.10 + 0.48 * rev_ratio, 0.04, 0.58);

    if cavity.enclosure == AcousticEnclosure::OutdoorCourtyard {
        wet *= 0.28;
        rt60 = safe_clamp(rt60 * 0.45, 0.08, 0.85);
    }

    let w_r = (1.0 - a_wall).sqrt();
    let f_r = (1.0 - a_floor).sqrt();
    let c_r = (1.0 - a_ceil).sqrt();
    let dists = [0.50 * w_m, 0.62 * w_m, 0.50 * l_m, 0.68 * l_m, 0.85 * h_m, 1.15 * h_m];
    let refls = [w_r, w_r, w_r, w_r, f_r, c_r];
    let pans = [-0.75, 0.75, -0.35, 0.35, 0.0, 0.12];
    let mut taps = [EarlyReflectionTap::default(); 6];
    for i in 0..6 {
        let d = safe_clamp(dists[i], 1.2, 65.0);
        taps[i] = EarlyReflectionTap {
            delay_sec: d / SPEED_OF_SOUND_M_S,
            gain: safe_clamp((refls[i] * (-0.5 * m_air * d).exp()) / (1.0 + 0.25 * d), 0.01, 0.65),
            pan: pans[i],
        };
    }

    DerivedReverbProfile {
        volume_m3: vol,
        surface_area_m2: s_total,
        mean_absorption: alpha_bar,
        air_attenuation_m: m_air,
        rt60_sec: rt60,
        room_constant_m2: room_const,
        critical_distance_m: crit_dist,
        wet_gain: wet,
        dry_gain: (1.0 - 0.5 * wet * wet).sqrt(),
        pre_delay_sec: safe_clamp(((2.0 * vol) / s_total) / SPEED_OF_SOUND_M_S, 0.004, 0.065),
        schroeder_feedback: safe_clamp(10.0_f64.powf((-3.0 * 0.037) / rt60), 0.12, MAX_BIBO_FEEDBACK),
        hf_damping_hz: safe_clamp(11500.0 * (-18.0 * m_air).exp() * (1.0 - 0.35 * alpha_bar), 1400.0, 0.44 * fs),
        bypass_dry_zone: false,
        early_taps: taps,
    }
}

struct Comb {
    buf: Vec<f32>,
    idx: usize,
    feedback: f32,
    damp: f32,
    lp: f32,
}

impl Comb {
    fn new(len: usize) -> Self {
        Self { buf: vec![0.0; len.max(16)], idx: 0, feedback: 0.0, damp: 0.25, lp: 0.0 }
    }
    fn tick(&mut self, x: f32) -> f32 {
        let d = self.buf[self.idx];
        self.lp = sanitize_f32(d * (1.0 - self.damp) + self.lp * self.damp);
        self.buf[self.idx] = sanitize_f32(x + self.lp * self.feedback);
        self.idx = (self.idx + 1) % self.buf.len();
        d
    }
}

struct Allpass {
    buf: Vec<f32>,
    idx: usize,
    feedback: f32,
}

impl Allpass {
    fn new(len: usize) -> Self {
        Self { buf: vec![0.0; len.max(8)], idx: 0, feedback: 0.5 }
    }
    fn tick(&mut self, x: f32) -> f32 {
        let d = self.buf[self.idx];
        let o = sanitize_f32(-x + d);
        self.buf[self.idx] = sanitize_f32(x + d * self.feedback);
        self.idx = (self.idx + 1) % self.buf.len();
        o
    }
}

pub struct SchroederReverbTank {
    sample_rate_hz: f64,
    combs_l: [Comb; 4],
    combs_r: [Comb; 4],
    allpass_l: [Allpass; 2],
    allpass_r: [Allpass; 2],
    wet_gain: f32,
    dry_gain: f32,
    bypassed: bool,
}

impl SchroederReverbTank {
    pub fn new(sample_rate_hz: f64) -> Self {
        let fs = safe_clamp(sample_rate_hz, 22050.0, 192000.0);
        let mk_c = |ms: f64| Comb::new((ms * 0.001 * fs).round() as usize);
        let mk_a = |ms: f64| Allpass::new((ms * 0.001 * fs).round() as usize);
        Self {
            sample_rate_hz: fs,
            combs_l: [mk_c(29.7), mk_c(37.1), mk_c(41.1), mk_c(43.7)],
            combs_r: [mk_c(30.25), mk_c(37.65), mk_c(41.65), mk_c(44.25)],
            allpass_l: [mk_a(5.0), mk_a(1.7)],
            allpass_r: [mk_a(5.25), mk_a(1.95)],
            wet_gain: 0.0,
            dry_gain: 1.0,
            bypassed: true,
        }
    }

    pub fn configure(&mut self, profile: &DerivedReverbProfile) {
        self.bypassed = profile.bypass_dry_zone;
        self.wet_gain = safe_clamp(profile.wet_gain, 0.0, 0.85) as f32;
        self.dry_gain = safe_clamp(profile.dry_gain, 0.0, 1.0) as f32;
        let damp = safe_clamp((-2.0 * PI * profile.hf_damping_hz / self.sample_rate_hz).exp(), 0.02, 0.94) as f32;
        let rt60 = safe_clamp(profile.rt60_sec, 0.08, 6.5);
        for i in 0..4 {
            let tl = self.combs_l[i].buf.len() as f64 / self.sample_rate_hz;
            let tr = self.combs_r[i].buf.len() as f64 / self.sample_rate_hz;
            self.combs_l[i].feedback = if self.bypassed { 0.0 } else { safe_clamp(10.0_f64.powf((-3.0 * tl) / rt60), 0.0, MAX_BIBO_FEEDBACK) as f32 };
            self.combs_r[i].feedback = if self.bypassed { 0.0 } else { safe_clamp(10.0_f64.powf((-3.0 * tr) / rt60), 0.0, MAX_BIBO_FEEDBACK) as f32 };
            self.combs_l[i].damp = damp;
            self.combs_r[i].damp = damp;
        }
    }

    pub fn process_stereo(&mut self, in_l: &[f32], in_r: &[f32], out_l: &mut [f32], out_r: &mut [f32]) {
        let frames = in_l.len().min(in_r.len()).min(out_l.len()).min(out_r.len());
        if self.bypassed || self.wet_gain <= 1e-6 {
            for n in 0..frames {
                out_l[n] = sanitize_f32(in_l[n]);
                out_r[n] = sanitize_f32(in_r[n]);
            }
            return;
        }
        for n in 0..frames {
            let xl = sanitize_f32(in_l[n]);
            let xr = sanitize_f32(in_r[n]);
            let feed = 0.25 * (xl + xr);
            let mut sl = 0.0;
            let mut sr = 0.0;
            for i in 0..4 {
                sl += self.combs_l[i].tick(feed);
                sr += self.combs_r[i].tick(feed);
            }
            for i in 0..2 {
                sl = self.allpass_l[i].tick(sl);
                sr = self.allpass_r[i].tick(sr);
            }
            out_l[n] = sanitize_f32(xl * self.dry_gain + sl * self.wet_gain);
            out_r[n] = sanitize_f32(xr * self.dry_gain + sr * self.wet_gain);
        }
    }
}

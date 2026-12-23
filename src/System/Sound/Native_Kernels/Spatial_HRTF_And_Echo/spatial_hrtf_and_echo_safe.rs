// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const SPEED_OF_SOUND_MPS: f64 = 343.2;
pub const HEAD_RADIUS_M: f64 = 0.0875;
pub const MIN_REF_DISTANCE_M: f64 = 1.0;
pub const MAX_DISTANCE_M: f64 = 10000.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DistanceModel {
    Inverse,
    Linear,
    Exponential,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EchoCharacter {
    Abigay,
    AnninneAmelia,
    Dymond,
    Abigail,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EchoArea {
    FoyerGrand,
    ChamberIndoor,
    PorchSemiOpen,
    GardenOpen,
    DryBypass,
}

#[derive(Debug, Clone, Copy)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Vec3 {
    pub fn sub(self, o: Self) -> Self { Self { x: self.x - o.x, y: self.y - o.y, z: self.z - o.z } }
    pub fn dot(self, o: Self) -> f64 { self.x * o.x + self.y * o.y + self.z * o.z }
    pub fn cross(self, o: Self) -> Self {
        Self {
            x: self.y * o.z - self.z * o.y,
            y: self.z * o.x - self.x * o.z,
            z: self.x * o.y - self.y * o.x,
        }
    }
    pub fn normalize(self, fallback: Self) -> Self {
        let len_sq = self.dot(self);
        if !len_sq.is_finite() || len_sq < 1.0e-12 {
            return fallback;
        }
        let inv = 1.0 / len_sq.sqrt();
        Self { x: self.x * inv, y: self.y * inv, z: self.z * inv }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct EchoProfile {
    pub enabled: bool,
    pub primary_delay_ms: f64,
    pub secondary_delay_ms: f64,
    pub primary_gain: f64,
    pub secondary_gain: f64,
    pub feedback: f64,
    pub high_damping_cutoff_hz: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct SpatialSolution {
    pub distance_m: f64,
    pub azimuth_rad: f64,
    pub elevation_rad: f64,
    pub distance_gain: f64,
    pub itd_seconds: f64,
    pub stereo_left_gain: f64,
    pub stereo_right_gain: f64,
    pub doppler_ratio: f64,
}

fn clamp_f(x: f64, lo: f64, hi: f64) -> f64 {
    if !x.is_finite() { lo } else { x.clamp(lo, hi) }
}

pub fn distance_attenuation(
    distance_m: f64,
    ref_dist: f64,
    max_dist: f64,
    rolloff: f64,
    model: DistanceModel,
) -> f64 {
    let r = clamp_f(ref_dist, MIN_REF_DISTANCE_M, MAX_DISTANCE_M);
    let m = clamp_f(max_dist, r + 1.0, MAX_DISTANCE_M * 10.0);
    let k = clamp_f(rolloff, 0.0, 10.0);
    let d = clamp_f(if distance_m.is_finite() { distance_m.abs() } else { r }, r, m);
    match model {
        DistanceModel::Linear => clamp_f(1.0 - k * ((d - r) / (m - r).max(1.0e-6)), 0.0, 1.0),
        DistanceModel::Exponential => clamp_f((d / r).powf(-k), 0.0, 1.0),
        DistanceModel::Inverse => clamp_f(r / (r + k * (d - r)).max(1.0e-6), 0.0, 1.0),
    }
}

pub fn woodworth_itd(azimuth_rad: f64) -> f64 {
    let az = clamp_f(azimuth_rad, -PI, PI);
    let abs_az = az.abs();
    let theta = if abs_az <= 0.5 * PI { abs_az } else { PI - abs_az };
    let itd = (HEAD_RADIUS_M / SPEED_OF_SOUND_MPS) * (theta + theta.sin());
    if az >= 0.0 { itd } else { -itd }
}

pub fn resolve_echo_profile(character: EchoCharacter, area: EchoArea) -> EchoProfile {
    let (p_ms, s_ms) = match character {
        EchoCharacter::AnninneAmelia => (120.0, 250.0),
        _ => (150.0, 300.0),
    };
    match area {
        EchoArea::FoyerGrand => EchoProfile { enabled: true, primary_delay_ms: p_ms, secondary_delay_ms: s_ms, primary_gain: 0.34, secondary_gain: 0.21, feedback: 0.26, high_damping_cutoff_hz: 4600.0 },
        EchoArea::ChamberIndoor => EchoProfile { enabled: true, primary_delay_ms: p_ms, secondary_delay_ms: s_ms, primary_gain: 0.24, secondary_gain: 0.13, feedback: 0.18, high_damping_cutoff_hz: 3800.0 },
        EchoArea::PorchSemiOpen => EchoProfile { enabled: true, primary_delay_ms: p_ms, secondary_delay_ms: s_ms, primary_gain: 0.14, secondary_gain: 0.07, feedback: 0.09, high_damping_cutoff_hz: 3100.0 },
        EchoArea::GardenOpen => EchoProfile { enabled: true, primary_delay_ms: p_ms, secondary_delay_ms: s_ms, primary_gain: 0.08, secondary_gain: 0.03, feedback: 0.04, high_damping_cutoff_hz: 2500.0 },
        EchoArea::DryBypass => EchoProfile { enabled: false, primary_delay_ms: p_ms, secondary_delay_ms: s_ms, primary_gain: 0.0, secondary_gain: 0.0, feedback: 0.0, high_damping_cutoff_hz: 8000.0 },
    }
}

pub fn solve_spatial(
    listener_pos: Vec3,
    listener_fwd: Vec3,
    listener_up: Vec3,
    listener_vel: Vec3,
    source_pos: Vec3,
    source_vel: Vec3,
    ref_dist: f64,
    max_dist: f64,
    rolloff: f64,
    model: DistanceModel,
) -> SpatialSolution {
    let fwd = listener_fwd.normalize(Vec3 { x: 0.0, y: 0.0, z: -1.0 });
    let up = listener_up.normalize(Vec3 { x: 0.0, y: 1.0, z: 0.0 });
    let right = fwd.cross(up).normalize(Vec3 { x: 1.0, y: 0.0, z: 0.0 });
    let rel = source_pos.sub(listener_pos);
    let dist = rel.dot(rel).sqrt();
    let lx = rel.dot(right);
    let ly = rel.dot(up);
    let lz = rel.dot(fwd);
    let az = if dist > 1.0e-6 { lx.atan2(lz) } else { 0.0 };
    let el = if dist > 1.0e-6 { ly.atan2(lx.hypot(lz)) } else { 0.0 };
    let dist_gain = distance_attenuation(dist, ref_dist, max_dist, rolloff, model);
    let s = az.sin();
    let ild_l = clamp_f(0.74 - 0.26 * s, 0.35, 1.0);
    let ild_r = clamp_f(0.74 + 0.26 * s, 0.35, 1.0);
    let pan_angle = (s.clamp(-1.0, 1.0) + 1.0) * 0.25 * PI;
    let doppler = if dist > 1.0e-4 {
        let dir = Vec3 { x: rel.x / dist, y: rel.y / dist, z: rel.z / dist };
        let vs = clamp_f(source_vel.dot(dir), -80.0, 80.0);
        let vd = clamp_f(listener_vel.dot(dir), -80.0, 80.0);
        clamp_f((SPEED_OF_SOUND_MPS + vd) / (SPEED_OF_SOUND_MPS + vs).max(40.0), 0.5, 2.0)
    } else {
        1.0
    };

    SpatialSolution {
        distance_m: dist,
        azimuth_rad: az,
        elevation_rad: el,
        distance_gain: dist_gain,
        itd_seconds: woodworth_itd(az),
        stereo_left_gain: pan_angle.cos() * dist_gain * ild_l,
        stereo_right_gain: pan_angle.sin() * dist_gain * ild_r,
        doppler_ratio: doppler,
    }
}

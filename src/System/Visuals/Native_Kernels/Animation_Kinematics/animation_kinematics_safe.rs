// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Animation Kinematics Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const STD_A_GALLOP_MS: f64 = 400.0;
pub const STD_AA_GALLOP_MS: f64 = 300.0;
pub const ANNINNE_TAIL_DEG: f64 = 45.0;
pub const GRAVITY_FPS2: f64 = 32.174;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum PoodleProfile {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    BabylonianIsolated = 4,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum GaitTier {
    Idle = 0,
    VerySlowNyhabinghi = 1,
    SlowNyhabinghi = 2,
    Walk = 3,
    Trot = 4,
    Gallop123 = 5,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct QuadrupedPose {
    pub poodle_y_offset: f64,
    pub head_y_offset: f64,
    pub front_left_phase: f64,
    pub front_right_phase: f64,
    pub hind_left_phase: f64,
    pub hind_right_phase: f64,
    pub tail_angle_deg: f64,
    pub gallop_beat: u8,
    pub uses_crafted_architecture: bool,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct JumpArcSample {
    pub height_ft: f64,
    pub vertical_vel_fps: f64,
    pub pitch_rad: f64,
    pub progress: f64,
    pub forepaw_window: bool,
    pub hindpaw_window: bool,
    pub landed: bool,
}

pub fn gallop_period_ms(profile: PoodleProfile) -> f64 {
    match profile {
        PoodleProfile::Abigail => STD_AA_GALLOP_MS,
        PoodleProfile::Abigay | PoodleProfile::AnninneAmelia | PoodleProfile::Dymond => {
            STD_A_GALLOP_MS
        }
        PoodleProfile::BabylonianIsolated => 0.0,
    }
}

pub fn evaluate_gait_pose(
    profile: PoodleProfile,
    gait: GaitTier,
    elapsed_ms: f64,
    _rider_lean_rad: f64,
) -> QuadrupedPose {
    if profile == PoodleProfile::BabylonianIsolated {
        let jerky = if ((elapsed_ms / 135.0) as i64) % 2 == 0 {
            0.12
        } else {
            -0.09
        };
        return QuadrupedPose {
            poodle_y_offset: jerky,
            head_y_offset: jerky,
            tail_angle_deg: 12.0,
            uses_crafted_architecture: false,
            ..Default::default()
        };
    }

    let tail_deg = if profile == PoodleProfile::AnninneAmelia {
        ANNINNE_TAIL_DEG
    } else {
        38.0
    };

    if gait == GaitTier::Idle {
        let breathe = 0.025 * (elapsed_ms * 0.0025).sin();
        return QuadrupedPose {
            poodle_y_offset: breathe,
            head_y_offset: breathe,
            tail_angle_deg: tail_deg,
            uses_crafted_architecture: true,
            ..Default::default()
        };
    }

    let (period_ms, bounce) = match gait {
        GaitTier::VerySlowNyhabinghi => (1120.0, 0.05),
        GaitTier::SlowNyhabinghi => (860.0, 0.07),
        GaitTier::Walk => (640.0, 0.09),
        GaitTier::Trot => (480.0, 0.14),
        GaitTier::Gallop123 => (gallop_period_ms(profile), 0.24),
        GaitTier::Idle => (640.0, 0.09),
    };

    let norm = (elapsed_ms.max(0.0) % period_ms) / period_ms;
    let rad = norm * 2.0 * PI;

    let (fl, fr, hl, hr, y_off, beat) = match gait {
        GaitTier::Gallop123 => (
            (rad - 1.55).sin(),
            (rad - 2.15).sin(),
            rad.sin(),
            (rad - 0.65).sin(),
            bounce * rad.sin().abs(),
            if norm < 0.30 {
                1
            } else if norm < 0.60 {
                2
            } else {
                3
            },
        ),
        GaitTier::VerySlowNyhabinghi | GaitTier::SlowNyhabinghi => {
            let pulse = 0.65 * rad.sin() + 0.35 * (2.0 * rad).sin();
            (
                rad.sin(),
                (rad + PI).sin(),
                (rad + PI * 1.5).sin(),
                (rad + PI * 0.5).sin(),
                bounce * pulse.abs(),
                0,
            )
        }
        _ => (
            rad.sin(),
            (rad + PI).sin(),
            (rad + PI).sin(),
            rad.sin(),
            bounce * rad.sin().abs(),
            0,
        ),
    };

    QuadrupedPose {
        poodle_y_offset: y_off,
        head_y_offset: y_off,
        front_left_phase: fl,
        front_right_phase: fr,
        hind_left_phase: hl,
        hind_right_phase: hr,
        tail_angle_deg: tail_deg,
        gallop_beat: beat,
        uses_crafted_architecture: true,
    }
}

pub fn evaluate_jump_arc(
    profile: PoodleProfile,
    initial_v_fps: f64,
    forward_speed_fps: f64,
    time_since_launch_sec: f64,
) -> JumpArcSample {
    if profile == PoodleProfile::BabylonianIsolated || initial_v_fps <= 0.0 {
        return JumpArcSample {
            landed: true,
            ..Default::default()
        };
    }

    let t = time_since_launch_sec.max(0.0);
    let flight_sec = (2.0 * initial_v_fps) / GRAVITY_FPS2;
    let height = initial_v_fps * t - 0.5 * GRAVITY_FPS2 * t * t;
    let vel = initial_v_fps - GRAVITY_FPS2 * t;

    if height <= 0.0 && t > 0.0 {
        let post_ms = (t - flight_sec) * 1000.0;
        return JumpArcSample {
            progress: 1.0,
            landed: true,
            forepaw_window: (0.0..=28.0).contains(&post_ms),
            hindpaw_window: (42.0..=82.0).contains(&post_ms),
            ..Default::default()
        };
    }

    JumpArcSample {
        height_ft: height.max(0.0),
        vertical_vel_fps: vel,
        pitch_rad: vel.atan2(forward_speed_fps.max(1.0)) * 0.35,
        progress: if flight_sec > 1e-6 { t / flight_sec } else { 0.0 },
        forepaw_window: false,
        hindpaw_window: false,
        landed: false,
    }
}

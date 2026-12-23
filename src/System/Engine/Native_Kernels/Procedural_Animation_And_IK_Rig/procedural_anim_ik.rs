// SPDX-License-Identifier: GPL-3.0-or-later
//! procedural_anim_ik.rs — Rust analytical 2-bone IK & Anninne-Amelia 45-deg tail solver

use std::f64::consts::PI;

pub const ANNINNE_TAIL_STANCE_DEG: f64 = 45.0;

#[derive(Debug, Clone, Copy)]
pub struct TwoBoneIkResult {
    pub upper_angle_rad: f64,
    pub lower_angle_rad: f64,
    pub joint_x: f64,
    pub joint_y: f64,
    pub end_x: f64,
    pub end_y: f64,
    pub clamped: bool,
}

pub fn solve_two_bone(
    root_x: f64, root_y: f64, target_x: f64, target_y: f64,
    len_upper: f64, len_lower: f64, bend_dir: i32,
) -> TwoBoneIkResult {
    let (dx, dy) = (target_x - root_x, target_y - root_y);
    let raw = dx.hypot(dy);
    let min_r = (len_upper - len_lower).abs() + 1e-5;
    let max_r = (len_upper + len_lower) - 1e-5;
    let dist = raw.clamp(min_r, max_r);
    let clamped = (dist - raw).abs() > 1e-9;

    let base = if raw > 1e-9 { dy.atan2(dx) } else { -0.5 * PI };
    let cos_a = ((len_upper * len_upper + dist * dist - len_lower * len_lower) / (2.0 * len_upper * dist)).clamp(-1.0, 1.0);
    let cos_b = ((len_upper * len_upper + len_lower * len_lower - dist * dist) / (2.0 * len_upper * len_lower)).clamp(-1.0, 1.0);
    let (alpha, beta) = (cos_a.acos(), cos_b.acos());
    let sign = if bend_dir >= 0 { 1.0 } else { -1.0 };
    let upper = base + sign * alpha;
    let lower = upper - sign * (PI - beta);
    let (jx, jy) = (root_x + len_upper * upper.cos(), root_y + len_upper * upper.sin());
    let (ex, ey) = (jx + len_lower * lower.cos(), jy + len_lower * lower.sin());
    TwoBoneIkResult { upper_angle_rad: upper, lower_angle_rad: lower, joint_x: jx, joint_y: jy, end_x: ex, end_y: ey, clamped }
}

pub fn tail_angle_deg(poodle_id: u32, phase_01: f64, excitement_01: f64) -> f64 {
    let exc = excitement_01.clamp(0.0, 1.0);
    if poodle_id == 2 {
        ANNINNE_TAIL_STANCE_DEG + 3.5 * exc * (2.0 * PI * phase_01).sin()
    } else {
        52.0 + (6.0 + 8.0 * exc) * (2.0 * PI * phase_01).sin()
    }
}

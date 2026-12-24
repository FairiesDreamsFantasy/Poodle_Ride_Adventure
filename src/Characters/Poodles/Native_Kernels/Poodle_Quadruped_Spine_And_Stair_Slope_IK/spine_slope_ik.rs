// SPDX-License-Identifier: GPL-3.0-or-later
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;

#[derive(Copy, Clone, Debug)]
pub struct TerrainSample {
    pub ground_front_y_m: f64,
    pub ground_rear_y_m: f64,
    pub wheelbase_m: f64,
    pub poodle_y_m: f64,
    pub rider_lean_y_m: f64,
    pub rider_lean_forward_rad: f64,
    pub x_offset_ft: f64,
    pub is_sky_ramp_zone: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct SpinePose {
    pub shoulder_y_m: f64,
    pub hip_y_m: f64,
    pub mid_spine_y_m: f64,
    pub body_pitch_rad: f64,
    pub neck_compensation_rad: f64,
    pub head_y_m: f64,
    pub limb_extension_fl_m: f64,
    pub limb_extension_rl_m: f64,
    pub on_sky_ramp: bool,
}

pub fn is_inside_sky_ramp(x_offset_ft: f64) -> bool {
    x_offset_ft.abs() <= 0.5 * SKY_RAMP_WIDTH_FT
}

pub fn solve_pose(sample: &TerrainSample, nominal_leg_len_m: f64) -> SpinePose {
    let wb = sample.wheelbase_m.max(0.25);
    let leg = nominal_leg_len_m.max(0.18);
    let pitch = (sample.ground_front_y_m - sample.ground_rear_y_m).atan2(wb).clamp(-0.68, 0.68);
    let mid_ground = 0.5 * (sample.ground_front_y_m + sample.ground_rear_y_m);
    let lean_sag = 0.06 * sample.rider_lean_forward_rad.max(0.0).sin();
    let shoulder_y_m = sample.ground_front_y_m + leg - 0.5 * lean_sag;
    let hip_y_m = sample.ground_rear_y_m + leg;
    let _ = sample.rider_lean_y_m;
    SpinePose {
        shoulder_y_m,
        hip_y_m,
        mid_spine_y_m: mid_ground + leg - lean_sag,
        body_pitch_rad: pitch,
        neck_compensation_rad: -pitch,
        head_y_m: sample.poodle_y_m,
        limb_extension_fl_m: (shoulder_y_m - sample.ground_front_y_m).max(0.10),
        limb_extension_rl_m: (hip_y_m - sample.ground_rear_y_m).max(0.10),
        on_sky_ramp: sample.is_sky_ramp_zone && is_inside_sky_ramp(sample.x_offset_ft),
    }
}

pub fn eval_bezier_y(pose: &SpinePose, s_01: f64) -> f64 {
    let s = s_01.clamp(0.0, 1.0);
    let u = 1.0 - s;
    let ctrl_y = 2.0 * pose.mid_spine_y_m - 0.5 * (pose.hip_y_m + pose.shoulder_y_m);
    u * u * pose.hip_y_m + 2.0 * u * s * ctrl_y + s * s * pose.shoulder_y_m
}

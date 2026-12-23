// SPDX-License-Identifier: GPL-3.0-or-later
use std::f64::consts::PI;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum CoatStyle {
    ClassicContinental = 0,
    LongWavyAnninne = 1,
    TeddyCurl = 2,
    SlenderMarigold = 3,
}

#[derive(Copy, Clone, Debug)]
pub struct PomPomSpec {
    pub rest_radius_cm: f64,
    pub curl_frequency_hz: f64,
    pub wave_amplitude_cm: f64,
    pub spring_k_n_per_m: f64,
    pub damping_ratio: f64,
    pub rest_volume_cm3: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct SquashDeformation {
    pub scale_x: f64,
    pub scale_y: f64,
    pub scale_z: f64,
    pub volume_cm3: f64,
    pub volume_error_rel: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct HelixPoint {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub tangent_x: f64,
    pub tangent_y: f64,
    pub tangent_z: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct EarPendulumState {
    pub theta_rad: f64,
    pub omega_rad_s: f64,
    pub length_m: f64,
    pub damping: f64,
}

pub fn get_spec(style: CoatStyle, base_radius_cm: f64) -> PomPomSpec {
    let r = base_radius_cm.clamp(1.5, 28.0);
    let rest_volume_cm3 = (4.0 / 3.0) * PI * r * r * r;
    let (curl_frequency_hz, wave_amplitude_cm, spring_k_n_per_m, damping_ratio) = match style {
        CoatStyle::LongWavyAnninne => (2.4, 1.65, 42.0, 0.28),
        CoatStyle::TeddyCurl => (5.6, 0.95, 68.0, 0.36),
        CoatStyle::SlenderMarigold => (4.2, 0.78, 60.0, 0.32),
        CoatStyle::ClassicContinental => (6.0, 1.10, 74.0, 0.38),
    };
    PomPomSpec { rest_radius_cm: r, curl_frequency_hz, wave_amplitude_cm, spring_k_n_per_m, damping_ratio, rest_volume_cm3 }
}

pub fn conserve_volume(rest_radius_cm: f64, vertical_squash: f64) -> SquashDeformation {
    let r = rest_radius_cm.clamp(1.5, 28.0);
    let sy = vertical_squash.clamp(0.55, 1.45);
    let lat = 1.0 / sy.sqrt();
    let v_rest = (4.0 / 3.0) * PI * r * r * r;
    let v_def = (4.0 / 3.0) * PI * (r * lat) * (r * sy) * (r * lat);
    SquashDeformation {
        scale_x: lat,
        scale_y: sy,
        scale_z: lat,
        volume_cm3: v_def,
        volume_error_rel: (v_def - v_rest).abs() / v_rest,
    }
}

pub fn eval_curl(spec: &PomPomSpec, phase_t: f64, time_s: f64, poodle_y_offset: f64) -> HelixPoint {
    let t = phase_t.clamp(0.0, 1.0);
    let omega = 2.0 * PI * spec.curl_frequency_hz;
    let angle = omega * t + 1.8 * (2.0 * PI * 1.3 * time_s).sin();
    let rad = spec.wave_amplitude_cm * (0.25 + 0.75 * (PI * t).sin());
    let x = rad * angle.cos();
    let y = poodle_y_offset + spec.rest_radius_cm * (1.0 - 2.0 * t);
    let z = rad * angle.sin();
    let tx = -rad * omega * angle.sin();
    let ty = -2.0 * spec.rest_radius_cm;
    let tz = rad * omega * angle.cos();
    let mag = (tx * tx + ty * ty + tz * tz).sqrt().max(1e-12);
    HelixPoint { x, y, z, tangent_x: tx / mag, tangent_y: ty / mag, tangent_z: tz / mag }
}

pub fn step_ear_pendulum(ear: &mut EarPendulumState, ax_mps2: f64, ay_mps2: f64, dt_s: f64) {
    if dt_s <= 0.0 { return; }
    let dt = dt_s.min(0.033);
    let len = ear.length_m.max(0.05);
    let g_eff = 9.80665 + ay_mps2;
    let damp = ear.damping.clamp(0.0, 5.0);
    let deriv = |th: f64, om: f64| -> (f64, f64) {
        (om, -(g_eff / len) * th.sin() - (ax_mps2 / len) * th.cos() - damp * om)
    };
    let (k1_th, k1_om) = deriv(ear.theta_rad, ear.omega_rad_s);
    let (k2_th, k2_om) = deriv(ear.theta_rad + 0.5 * dt * k1_th, ear.omega_rad_s + 0.5 * dt * k1_om);
    let (k3_th, k3_om) = deriv(ear.theta_rad + 0.5 * dt * k2_th, ear.omega_rad_s + 0.5 * dt * k2_om);
    let (k4_th, k4_om) = deriv(ear.theta_rad + dt * k3_th, ear.omega_rad_s + dt * k3_om);
    ear.theta_rad = (ear.theta_rad + (dt / 6.0) * (k1_th + 2.0 * k2_th + 2.0 * k3_th + k4_th)).clamp(-1.35, 1.35);
    ear.omega_rad_s += (dt / 6.0) * (k1_om + 2.0 * k2_om + 2.0 * k3_om + k4_om);
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (Rust)

pub const FT_TO_METERS: f64 = 0.3048;
pub const LB_TO_KG: f64 = 0.45359237;
pub const KELVIN_OFFSET: f64 = 273.15;
pub const STD_ATM_PA: f64 = 101325.0;

#[derive(Copy, Clone, Debug)]
pub struct RoomGeometry {
    pub length_ft: f64, pub width_ft: f64, pub height_ft: f64,
    pub volume_m3: f64, pub surface_area_m2: f64, pub mean_free_path_m: f64,
    pub axial_mode_x_hz: f64, pub axial_mode_y_hz: f64, pub axial_mode_z_hz: f64,
    pub schroeder_freq_hz: f64,
}

pub fn ft_to_m(ft: f64) -> f64 { if ft.is_finite() { ft * FT_TO_METERS } else { 0.0 } }
pub fn m_to_ft(m: f64) -> f64 { if m.is_finite() { m / FT_TO_METERS } else { 0.0 } }
pub fn lb_to_kg(lb: f64) -> f64 { if lb.is_finite() { lb * LB_TO_KG } else { 0.0 } }
pub fn f_to_c(f: f64) -> f64 { (f - 32.0) * (5.0 / 9.0) }
pub fn c_to_f(c: f64) -> f64 { c * (9.0 / 5.0) + 32.0 }

pub fn speed_of_sound_mps(temp_c: f64, rh: f64) -> f64 {
    let tc = temp_c.clamp(-40.0, 60.0);
    let h = rh.clamp(0.0, 1.0);
    let c_dry = 331.3 * (1.0 + tc / KELVIN_OFFSET).sqrt();
    let p_sat = 610.94 * ((17.625 * tc) / (tc + 243.04)).exp();
    c_dry * (1.0 + 0.16 * (h * p_sat / STD_ATM_PA))
}

pub fn normalize_degrees_360(deg: f64) -> f64 {
    let d = deg.rem_euclid(360.0);
    if d.is_finite() { d } else { 0.0 }
}

pub fn bearing_to_8way_index(deg: f64) -> i32 {
    (((normalize_degrees_360(deg) + 22.5) / 45.0).floor() as i32) & 7
}

pub fn compute_room_geometry(l_ft: f64, w_ft: f64, h_ft: f64, temp_c: f64, rt60_sec: f64) -> RoomGeometry {
    let (lf, wf, hf) = (l_ft.clamp(1.0, 5000.0), w_ft.clamp(1.0, 5000.0), h_ft.clamp(1.0, 500.0));
    let (lm, wm, hm) = (ft_to_m(lf), ft_to_m(wf), ft_to_m(hf));
    let vol = lm * wm * hm;
    let area = 2.0 * (lm * wm + lm * hm + wm * hm);
    let c = speed_of_sound_mps(temp_c, 0.45);
    let rt = rt60_sec.clamp(0.05, 15.0);
    RoomGeometry {
        length_ft: lf, width_ft: wf, height_ft: hf,
        volume_m3: vol, surface_area_m2: area, mean_free_path_m: 4.0 * vol / area,
        axial_mode_x_hz: c / (2.0 * lm), axial_mode_y_hz: c / (2.0 * wm),
        axial_mode_z_hz: c / (2.0 * hm), schroeder_freq_hz: 2000.0 * (rt / vol).sqrt(),
    }
}

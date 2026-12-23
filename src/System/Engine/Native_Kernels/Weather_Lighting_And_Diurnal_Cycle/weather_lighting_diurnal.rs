// SPDX-License-Identifier: GPL-3.0-or-later
//! weather_lighting_diurnal.rs — Rust solar ephemeris, Night Mode (16:00-03:00), and wetness

use std::f64::consts::PI;

const DEG2RAD: f64 = PI / 180.0;
const RAD2DEG: f64 = 180.0 / PI;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WeatherKind {
    Clear,
    Overcast,
    LightRain,
    HeavyRain,
    MorningMist,
}

#[derive(Debug, Clone, Copy)]
pub struct SolarPosition {
    pub declination_deg: f64,
    pub hour_angle_deg: f64,
    pub elevation_deg: f64,
    pub azimuth_deg: f64,
    pub air_mass: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct LightingState {
    pub ambient_luminance: f64,
    pub sun_intensity: f64,
    pub color_temp_kelvin: f64,
    pub rgb: [f64; 3],
    pub blue_light_attenuation: f64,
    pub storybook_night_mode_active: bool,
}

pub fn is_storybook_night_mode(hour_24: i32, minute: i32) -> bool {
    if !(0..=23).contains(&hour_24) || !(0..=59).contains(&minute) {
        return false;
    }
    hour_24 >= 16 || hour_24 < 3 || (hour_24 == 3 && minute == 0)
}

pub fn compute_solar_position(day_of_year: i32, local_solar_hour: f64, latitude_deg: f64) -> SolarPosition {
    let d = day_of_year.clamp(1, 366);
    let lat = latitude_deg.clamp(-89.9, 89.9);
    let decl = 23.44 * (DEG2RAD * (360.0 / 365.0) * (284 + d) as f64).sin();
    let ha = 15.0 * (local_solar_hour - 12.0);
    let (lat_r, dec_r, ha_r) = (lat * DEG2RAD, decl * DEG2RAD, ha * DEG2RAD);
    let sin_el = (lat_r.sin() * dec_r.sin() + lat_r.cos() * dec_r.cos() * ha_r.cos()).clamp(-1.0, 1.0);
    let el_r = sin_el.asin();
    let el_deg = el_r * RAD2DEG;
    let cos_el = el_r.cos();
    let mut az = 180.0;
    if cos_el.abs() > 1e-6 {
        let cos_az = ((dec_r.sin() - sin_el * lat_r.sin()) / (cos_el * lat_r.cos())).clamp(-1.0, 1.0);
        az = cos_az.acos() * RAD2DEG;
        if ha > 0.0 { az = 360.0 - az; }
    }
    let air_mass = if el_deg > 0.5 {
        1.0 / (sin_el + 0.50572 * (el_deg + 6.07995).powf(-1.6364))
    } else {
        38.0
    };
    SolarPosition { declination_deg: decl, hour_angle_deg: ha, elevation_deg: el_deg, azimuth_deg: az, air_mass }
}

pub fn kelvin_to_rgb(kelvin: f64) -> [f64; 3] {
    let t = kelvin.clamp(1000.0, 40000.0) / 100.0;
    let (r, g, b) = if t <= 66.0 {
        let b_val = if t <= 19.0 { 0.0 } else { 138.5177312231 * (t - 10.0).ln() - 305.0447927307 };
        (255.0, 99.4708025861 * t.ln() - 161.1195681661, b_val)
    } else {
        (329.698727446 * (t - 60.0).powf(-0.1332047592),
         288.1221695283 * (t - 60.0).powf(-0.0755148492),
         255.0)
    };
    [(r / 255.0).clamp(0.0, 1.0), (g / 255.0).clamp(0.0, 1.0), (b / 255.0).clamp(0.0, 1.0)]
}

pub fn evaluate_lighting(hour_24: i32, minute: i32, day_of_year: i32, latitude_deg: f64, weather: WeatherKind) -> LightingState {
    let sun = compute_solar_position(day_of_year, hour_24 as f64 + minute as f64 / 60.0, latitude_deg);
    let trans = match weather {
        WeatherKind::Clear => 1.0,
        WeatherKind::Overcast => 0.62,
        WeatherKind::LightRain => 0.50,
        WeatherKind::HeavyRain => 0.34,
        WeatherKind::MorningMist => 0.72,
    };
    let day_frac = ((sun.elevation_deg + 6.0) / 36.0).clamp(0.0, 1.0);
    let sun_int = if sun.elevation_deg > 0.0 { (sun.elevation_deg * DEG2RAD).sin().clamp(0.0, 1.0) * trans } else { 0.0 };
    let ambient = (0.14 + 0.76 * day_frac * (0.45 + 0.55 * trans)).clamp(0.0, 1.0);
    let mut kelvin = 2700.0 + 3800.0 * (sun.elevation_deg / 45.0).clamp(0.0, 1.0);
    let night = is_storybook_night_mode(hour_24, minute);
    let blue_atten = if night { kelvin = kelvin.min(2900.0); 0.42 } else { 1.0 };
    let mut rgb = kelvin_to_rgb(kelvin);
    rgb[2] *= blue_atten;
    LightingState {
        ambient_luminance: ambient,
        sun_intensity: sun_int,
        color_temp_kelvin: kelvin,
        rgb,
        blue_light_attenuation: blue_atten,
        storybook_night_mode_active: night,
    }
}

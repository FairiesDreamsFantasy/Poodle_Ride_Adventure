// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Colorimetry & Circadian Lighting Safe Kernel (Rust)

#![allow(dead_code)]

pub const NIGHT_MODE_START_HOUR: u8 = 16;
pub const NIGHT_MODE_END_HOUR: u8 = 3;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum StorybookTheme {
    White = 0,
    Cream = 1,
    Night = 2,
}

#[derive(Copy, Clone, Debug)]
pub struct Rgb {
    pub r: f64,
    pub g: f64,
    pub b: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct WcagReport {
    pub lum_fg: f64,
    pub lum_bg: f64,
    pub contrast_ratio: f64,
    pub passes_aa: bool,
    pub passes_aaa: bool,
}

pub fn srgb_to_linear(c: f64) -> f64 {
    let x = c.clamp(0.0, 1.0);
    if x <= 0.04045 {
        x / 12.92
    } else {
        ((x + 0.055) / 1.055).powf(2.4)
    }
}

pub fn linear_to_srgb(c: f64) -> f64 {
    let x = c.clamp(0.0, 1.0);
    if x <= 0.0031308 {
        x * 12.92
    } else {
        1.055 * x.powf(1.0 / 2.4) - 0.055
    }
}

pub fn relative_luminance(srgb: Rgb) -> f64 {
    0.2126 * srgb_to_linear(srgb.r)
        + 0.7152 * srgb_to_linear(srgb.g)
        + 0.0722 * srgb_to_linear(srgb.b)
}

pub fn evaluate_wcag_contrast(fg: Rgb, bg: Rgb) -> WcagReport {
    let lf = relative_luminance(fg);
    let lb = relative_luminance(bg);
    let hi = lf.max(lb);
    let lo = lf.min(lb);
    let ratio = (hi + 0.05) / (lo + 0.05);
    WcagReport {
        lum_fg: lf,
        lum_bg: lb,
        contrast_ratio: ratio,
        passes_aa: ratio >= 4.5,
        passes_aaa: ratio >= 7.0,
    }
}

pub fn is_night_mode_hour(local_hour_24: u8) -> bool {
    let h = local_hour_24 % 24;
    h >= NIGHT_MODE_START_HOUR || h < NIGHT_MODE_END_HOUR
}

pub fn night_mode_strength(local_hour_24: u8, local_minute: u8) -> f64 {
    let h = local_hour_24 % 24;
    let m = local_minute.min(59);
    if !is_night_mode_hour(h) {
        return 0.0;
    }
    if h == NIGHT_MODE_START_HOUR && m < 30 {
        return 0.35 + 0.65 * (m as f64 / 30.0);
    }
    1.0
}

pub fn apply_circadian_blue_filter(srgb: Rgb, strength: f64, theme: StorybookTheme) -> Rgb {
    let s = strength.clamp(0.0, 1.0);
    let mut rl = srgb_to_linear(srgb.r);
    let mut gl = srgb_to_linear(srgb.g);
    let mut bl = srgb_to_linear(srgb.b);
    let lum_before = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;

    rl *= 1.0 + 0.04 * s;
    gl *= 1.0 - 0.09 * s;
    bl *= 1.0 - 0.38 * s;

    match theme {
        StorybookTheme::White => {}
        StorybookTheme::Cream => {
            gl *= 0.97;
            bl *= 0.89;
        }
        StorybookTheme::Night => {
            rl *= 0.92;
            gl *= 0.86;
            bl *= 0.74;
        }
    }

    let lum_after = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
    if lum_after > 1e-6 {
        let gain = (lum_before / lum_after).clamp(0.88, 1.12);
        let restore = 1.0 + (gain - 1.0) * (0.35 * s);
        rl *= restore;
        gl *= restore;
        bl *= restore;
    }

    Rgb {
        r: linear_to_srgb(rl),
        g: linear_to_srgb(gl),
        b: linear_to_srgb(bl),
    }
}

pub fn nose_specular(ndoth: f64, warm_and_dry: bool) -> f64 {
    let c = ndoth.clamp(0.0, 1.0);
    if warm_and_dry {
        0.78 * c.powf(96.0)
    } else {
        0.45 * c.powf(40.0)
    }
}

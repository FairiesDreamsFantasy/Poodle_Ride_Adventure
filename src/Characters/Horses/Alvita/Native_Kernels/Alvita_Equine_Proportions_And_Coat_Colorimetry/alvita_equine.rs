// SPDX-License-Identifier: GPL-3.0-or-later

pub const SHOULDER_HEIGHT_FT: f64 = 5.25;
pub const HEAD_HEIGHT_FT: f64 = 7.0;
pub const PONY_COLOR_RGB: u32 = 0xF48FB1;
pub const MANE_COLOR_RGB: u32 = 0xFFFFFF;
pub const EYE_COLOR_RGB: u32 = 0x03A9F4;

#[derive(Clone, Copy, Debug)]
pub struct EquinePose {
    pub shoulder_y_ft: f64,
    pub head_y_ft: f64,
    pub neck_lift_ft: f64,
    pub stride_phase_rad: f64,
    pub coat_mane_contrast_ratio: f64,
    pub eye_coat_delta_luma: f64,
    pub doorway_clearance_ok: bool,
}

fn srgb_channel_to_linear(ch: u8) -> f64 {
    let c = (ch as f64) / 255.0;
    if c <= 0.04045 {
        c / 12.92
    } else {
        ((c + 0.055) / 1.055).powf(2.4)
    }
}

pub fn relative_luminance(hex_rgb: u32) -> f64 {
    let r = srgb_channel_to_linear(((hex_rgb >> 16) & 0xFF) as u8);
    let g = srgb_channel_to_linear(((hex_rgb >> 8) & 0xFF) as u8);
    let b = srgb_channel_to_linear((hex_rgb & 0xFF) as u8);
    0.2126 * r + 0.7152 * g + 0.0722 * b
}

pub fn eval_pose(
    gait_phase_rad: f64,
    speed_fps: f64,
    overhead_clearance_ft: f64,
) -> EquinePose {
    let amp = (speed_fps.max(0.0) * 0.012).min(0.22);
    let bob = gait_phase_rad.sin() * amp;
    let shoulder_y = SHOULDER_HEIGHT_FT + bob;
    let head_y = HEAD_HEIGHT_FT + bob * 0.85;

    let l_pony = relative_luminance(PONY_COLOR_RGB);
    let l_mane = relative_luminance(MANE_COLOR_RGB);
    let l_eye = relative_luminance(EYE_COLOR_RGB);
    let hi = l_pony.max(l_mane);
    let lo = l_pony.min(l_mane);

    EquinePose {
        shoulder_y_ft: shoulder_y,
        head_y_ft: head_y,
        neck_lift_ft: head_y - shoulder_y,
        stride_phase_rad: gait_phase_rad,
        coat_mane_contrast_ratio: (hi + 0.05) / (lo + 0.05),
        eye_coat_delta_luma: (l_pony - l_eye).abs(),
        doorway_clearance_ok: head_y <= overhead_clearance_ft,
    }
}

pub fn verify_constants() -> bool {
    (SHOULDER_HEIGHT_FT - 5.25).abs() <= 1e-9
        && (HEAD_HEIGHT_FT - 7.0).abs() <= 1e-9
        && PONY_COLOR_RGB == 0xF48FB1
        && MANE_COLOR_RGB == 0xFFFFFF
        && EYE_COLOR_RGB == 0x03A9F4
}

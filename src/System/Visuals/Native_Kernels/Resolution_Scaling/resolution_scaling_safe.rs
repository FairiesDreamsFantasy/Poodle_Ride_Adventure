// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Resolution Scaling Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const IPAD_MAX_BACKING_W: u32 = 1200;
pub const IPAD_MAX_BACKING_H: u32 = 800;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum ResolutionTier {
    Sd480p = 0,
    Hd720p = 1,
    Fhd1080p = 2,
    Qhd1440p = 3,
    Uhd4k = 4,
    Uhd8k = 5,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum PortraitMode {
    Off = 0,
    RetroUpperLandscape = 1,
    FullVertical = 2,
}

#[derive(Copy, Clone, Debug)]
pub struct DisplayRequest {
    pub css_width: u32,
    pub css_height: u32,
    pub device_pixel_ratio: f64,
    pub tier: ResolutionTier,
    pub portrait_mode: PortraitMode,
    pub is_ipad_or_ios: bool,
    pub hud_reserved_height_px: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct BackingSurface {
    pub backing_width: u32,
    pub backing_height: u32,
    pub canvas_css_x: u32,
    pub canvas_css_y: u32,
    pub canvas_css_width: u32,
    pub canvas_css_height: u32,
    pub effective_dpr: f64,
    pub vram_rgba8_bytes: u64,
    pub vram_clamped: bool,
}

pub fn tier_dimensions(tier: ResolutionTier) -> (u32, u32) {
    match tier {
        ResolutionTier::Sd480p => (854, 480),
        ResolutionTier::Hd720p => (1280, 720),
        ResolutionTier::Fhd1080p => (1920, 1080),
        ResolutionTier::Qhd1440p => (2560, 1440),
        ResolutionTier::Uhd4k => (3840, 2160),
        ResolutionTier::Uhd8k => (7680, 4320),
    }
}

pub fn solve_backing_surface(req: DisplayRequest) -> BackingSurface {
    let avail_w = req.css_width.max(320);
    let hud_h = req.hud_reserved_height_px;
    let avail_h = if req.css_height > hud_h + 120 {
        req.css_height - hud_h
    } else {
        240
    };

    let (tier_w, tier_h) = tier_dimensions(req.tier);
    let mut css_x = 0u32;
    let css_y = hud_h;
    let (css_w, css_h) = match req.portrait_mode {
        PortraitMode::RetroUpperLandscape => {
            let target_h = ((avail_w as f64) * 0.625).floor() as u32;
            let max_h = ((avail_h as f64) * 0.54).floor() as u32;
            (avail_w, target_h.min(max_h).max(160))
        }
        PortraitMode::FullVertical => (avail_w, avail_h),
        PortraitMode::Off => {
            let aspect = (tier_w as f64) / (tier_h as f64);
            let mut fit_w = avail_w;
            let mut fit_h = ((fit_w as f64) / aspect).floor() as u32;
            if fit_h > avail_h {
                fit_h = avail_h;
                fit_w = ((fit_h as f64) * aspect).floor() as u32;
            }
            let fw = fit_w.max(64);
            let fh = fit_h.max(64);
            css_x = avail_w.saturating_sub(fw) / 2;
            (fw, fh)
        }
    };

    let eff_dpr = if req.is_ipad_or_ios {
        1.0
    } else {
        req.device_pixel_ratio.clamp(0.25, 2.0)
    };

    let mut bw = (css_w as f64) * eff_dpr;
    let mut bh = (css_h as f64) * eff_dpr;

    if bw > (tier_w as f64) || bh > (tier_h as f64) {
        let s = ((tier_w as f64) / bw).min((tier_h as f64) / bh);
        bw *= s;
        bh *= s;
    }

    let mut clamped = false;
    if req.is_ipad_or_ios && (bw > (IPAD_MAX_BACKING_W as f64) || bh > (IPAD_MAX_BACKING_H as f64))
    {
        let s = ((IPAD_MAX_BACKING_W as f64) / bw).min((IPAD_MAX_BACKING_H as f64) / bh);
        bw *= s;
        bh *= s;
        clamped = true;
    }

    let out_w = (bw.round() as u32).max(64);
    let out_h = (bh.round() as u32).max(64);
    BackingSurface {
        backing_width: out_w,
        backing_height: out_h,
        canvas_css_x: css_x,
        canvas_css_y: css_y,
        canvas_css_width: css_w,
        canvas_css_height: css_h,
        effective_dpr: eff_dpr,
        vram_rgba8_bytes: (out_w as u64) * (out_h as u64) * 4,
        vram_clamped: clamped,
    }
}

pub fn lanczos3_weight(x: f64) -> f64 {
    let ax = x.abs();
    if ax < 1e-8 {
        return 1.0;
    }
    if ax >= 3.0 {
        return 0.0;
    }
    let pix = PI * ax;
    let pix3 = pix / 3.0;
    (pix.sin() / pix) * (pix3.sin() / pix3)
}

pub fn lanczos3_taps(frac_offset: f64) -> [f64; 6] {
    let f = frac_offset - frac_offset.floor();
    let mut taps = [0.0; 6];
    let mut sum = 0.0;
    for (i, slot) in taps.iter_mut().enumerate() {
        let w = lanczos3_weight(((i as isize) - 2) as f64 - f);
        *slot = w;
        sum += w;
    }
    if sum.abs() > 1e-9 {
        for slot in &mut taps {
            *slot /= sum;
        }
    }
    taps
}

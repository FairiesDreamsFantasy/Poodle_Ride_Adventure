// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (Rust)

pub const IPAD_MAX_W: u32 = 1200;
pub const IPAD_MAX_H: u32 = 800;
pub const IPAD_MAX_DPR: f64 = 1.0;
pub const DEFAULT_TARGET_MS: f64 = 16.666_666_7;
pub const DEFAULT_CAP_BYTES: u64 = 48 * 1024 * 1024;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum LodTier {
    Ultra = 0,
    High = 1,
    Medium = 2,
    Eco = 3,
}

#[derive(Debug, Clone, Copy)]
pub struct CanvasClampResult {
    pub backing_w: u32,
    pub backing_h: u32,
    pub effective_dpr: f64,
    pub rgba8_bytes: u64,
}

pub struct VramLodGovernor {
    tier: LodTier,
    target_ms: f64,
    integral_err: f64,
    prev_err: f64,
    quality_scale: f64,
    down_streak: u32,
    up_streak: u32,
    cap_bytes: u64,
    used_bytes: u64,
}

impl VramLodGovernor {
    pub fn new(cap_bytes: u64, target_ms: f64) -> Self {
        Self {
            tier: LodTier::High,
            target_ms: if target_ms > 4.0 { target_ms } else { DEFAULT_TARGET_MS },
            integral_err: 0.0,
            prev_err: 0.0,
            quality_scale: 1.0,
            down_streak: 0,
            up_streak: 0,
            cap_bytes: if cap_bytes > 0 { cap_bytes } else { DEFAULT_CAP_BYTES },
            used_bytes: 0,
        }
    }

    pub fn estimate_surface_bytes(w: u32, h: u32, with_mipmaps: bool) -> u64 {
        let base = (w as u64) * (h as u64) * 4;
        if with_mipmaps { (base * 4) / 3 } else { base }
    }

    pub fn clamp_canvas(css_w: u32, css_h: u32, device_dpr: f64, is_ipados_safari: bool) -> CanvasClampResult {
        let dpr = if device_dpr > 0.5 { device_dpr } else { 1.0 };
        let eff_dpr = dpr.min(if is_ipados_safari { IPAD_MAX_DPR } else { 2.0 });
        let mut raw_w = (css_w.max(1) as f64) * eff_dpr;
        let mut raw_h = (css_h.max(1) as f64) * eff_dpr;
        let cap_w = if is_ipados_safari { IPAD_MAX_W as f64 } else { 2560.0 };
        let cap_h = if is_ipados_safari { IPAD_MAX_H as f64 } else { 1440.0 };

        if raw_w > cap_w || raw_h > cap_h {
            let s = (cap_w / raw_w).min(cap_h / raw_h);
            raw_w *= s;
            raw_h *= s;
        }
        let bw = raw_w.round().clamp(160.0, cap_w) as u32;
        let bh = raw_h.round().clamp(120.0, cap_h) as u32;
        CanvasClampResult {
            backing_w: bw,
            backing_h: bh,
            effective_dpr: eff_dpr,
            rgba8_bytes: Self::estimate_surface_bytes(bw, bh, false),
        }
    }

    pub fn allocate_surface(&mut self, bytes: u64) -> bool {
        if self.used_bytes + bytes > self.cap_bytes {
            return false;
        }
        self.used_bytes += bytes;
        true
    }

    pub fn release_surface(&mut self, bytes: u64) {
        self.used_bytes = self.used_bytes.saturating_sub(bytes);
    }

    pub fn step_frame(&mut self, frame_ms: f64) -> f64 {
        let clamped = frame_ms.clamp(2.0, 200.0);
        let err = (self.target_ms - clamped) / self.target_ms;
        self.integral_err = (self.integral_err + err).clamp(-8.0, 8.0);
        let deriv = err - self.prev_err;
        self.prev_err = err;
        self.quality_scale = (self.quality_scale + 0.035 * err + 0.008 * self.integral_err + 0.015 * deriv).clamp(0.50, 1.00);

        let pressure = (self.used_bytes as f64) / (self.cap_bytes as f64);
        if clamped > self.target_ms * 1.18 || pressure > 0.85 {
            self.down_streak += 1;
            self.up_streak = 0;
            if self.down_streak >= 12 {
                self.tier = match self.tier {
                    LodTier::Ultra => LodTier::High,
                    LodTier::High => LodTier::Medium,
                    LodTier::Medium | LodTier::Eco => LodTier::Eco,
                };
                self.down_streak = 0;
            }
        } else if clamped < self.target_ms * 0.84 && pressure < 0.65 {
            self.up_streak += 1;
            self.down_streak = 0;
            if self.up_streak >= 45 {
                self.tier = match self.tier {
                    LodTier::Ultra | LodTier::High => LodTier::Ultra,
                    LodTier::Medium => LodTier::High,
                    LodTier::Eco => LodTier::Medium,
                };
                self.up_streak = 0;
            }
        } else {
            self.down_streak = 0;
            self.up_streak = 0;
        }
        self.quality_scale
    }

    pub fn tier(&self) -> LodTier { self.tier }
    pub fn used_bytes(&self) -> u64 { self.used_bytes }
}

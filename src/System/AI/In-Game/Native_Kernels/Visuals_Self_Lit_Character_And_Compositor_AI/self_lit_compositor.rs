// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (Rust)

pub const SELF_LIT_BRIGHTNESS: f64 = 1.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LightingMode {
    Day,
    Evening,
    Night,
    DarkRoom,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RenderStage {
    WorldBase,
    AmbientShading,
    SelfLitActors,
}

#[derive(Debug, Clone, Copy)]
pub struct RgbGain {
    pub r: f64,
    pub g: f64,
    pub b: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct CompositorPassPlan {
    pub stage_order: [RenderStage; 3],
    pub world_ambient_alpha: f64,
    pub character_brightness: f64,
    pub character_ambient_tint: f64,
    pub world_tint: RgbGain,
    pub blue_light_filter: RgbGain,
    pub pixel_block_size: u32,
    pub scanline_alpha: f64,
    pub night_wellness_active: bool,
}

pub fn is_wellness_hour(hour_24: u32) -> bool {
    let h = hour_24 % 24;
    h >= 16 || h <= 3
}

pub fn blue_light_gains(hour_24: u32, wellness_enabled: bool) -> RgbGain {
    if wellness_enabled && is_wellness_hour(hour_24) {
        RgbGain { r: 1.0, g: 0.92, b: 0.74 }
    } else {
        RgbGain { r: 1.0, g: 1.0, b: 1.0 }
    }
}

pub fn build_plan(
    mode: LightingMode,
    hour_24: u32,
    wellness_enabled: bool,
    retro_mode: bool,
    dpr: f64,
) -> CompositorPassPlan {
    let (alpha, tint) = match mode {
        LightingMode::Day => (0.0, RgbGain { r: 1.0, g: 1.0, b: 1.0 }),
        LightingMode::Evening => (0.24, RgbGain { r: 1.00, g: 0.86, b: 0.74 }),
        LightingMode::Night => (0.56, RgbGain { r: 0.62, g: 0.68, b: 0.84 }),
        LightingMode::DarkRoom => (0.72, RgbGain { r: 0.55, g: 0.56, b: 0.64 }),
    };
    let safe_dpr = if dpr >= 1.0 { dpr } else { 1.0 };
    let (blk, scan) = if retro_mode {
        (((2.0 * safe_dpr).round() as u32).max(2), 0.09)
    } else {
        (1, 0.0)
    };
    CompositorPassPlan {
        stage_order: [RenderStage::WorldBase, RenderStage::AmbientShading, RenderStage::SelfLitActors],
        world_ambient_alpha: alpha,
        character_brightness: SELF_LIT_BRIGHTNESS,
        character_ambient_tint: 0.0,
        world_tint: tint,
        blue_light_filter: blue_light_gains(hour_24, wellness_enabled),
        pixel_block_size: blk,
        scanline_alpha: scan,
        night_wellness_active: wellness_enabled && is_wellness_hour(hour_24),
    }
}

pub fn verify_self_lit_invariant(plan: &CompositorPassPlan) -> bool {
    plan.stage_order == [RenderStage::WorldBase, RenderStage::AmbientShading, RenderStage::SelfLitActors]
        && (plan.character_brightness - SELF_LIT_BRIGHTNESS).abs() <= 1e-6
        && plan.character_ambient_tint.abs() <= 1e-6
}

pub fn apply_gain(rgb: [f64; 3], gain: RgbGain) -> [f64; 3] {
    [
        (rgb[0] * gain.r).clamp(0.0, 1.0),
        (rgb[1] * gain.g).clamp(0.0, 1.0),
        (rgb[2] * gain.b).clamp(0.0, 1.0),
    ]
}

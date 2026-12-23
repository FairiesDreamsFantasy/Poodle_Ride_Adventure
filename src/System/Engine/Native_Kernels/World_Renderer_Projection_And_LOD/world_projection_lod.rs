// SPDX-License-Identifier: GPL-3.0-or-later
//! world_projection_lod.rs — Rust perspective projector, HUD-above-canvas layout & LOD

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ViewMode {
    DesktopLandscape,
    PhonePortraitRetro,
    PhonePortraitFull,
    TabletPortraitRetro,
    TabletPortraitFull,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LodTier {
    Ultra = 0,
    High = 1,
    Medium = 2,
    Low = 3,
    Culled = 4,
}

#[derive(Debug, Clone, Copy)]
pub struct CameraState {
    pub x_ft: f64,
    pub y_ft: f64,
    pub z_ft: f64,
    pub yaw_rad: f64,
    pub pitch_rad: f64,
    pub fov_y_rad: f64,
    pub near_ft: f64,
    pub far_ft: f64,
    pub viewport_w_px: f64,
    pub viewport_h_px: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct ProjectedPoint {
    pub screen_x_px: f64,
    pub screen_y_px: f64,
    pub depth_ft: f64,
    pub scale_px_per_ft: f64,
    pub visible: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct ViewportLayout {
    pub hud_top_px: f64,
    pub hud_height_px: f64,
    pub canvas_top_px: f64,
    pub canvas_left_px: f64,
    pub canvas_width_px: f64,
    pub canvas_height_px: f64,
    pub touch_deck_top_px: f64,
    pub touch_deck_height_px: f64,
    pub hud_strictly_above_canvas: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct DrawItem {
    pub entity_id: u32,
    pub depth_ft: f64,
    pub layer_bias: i32,
    pub lod: LodTier,
}

pub fn project_world_to_screen(cam: &CameraState, wx: f64, wy: f64, wz: f64) -> ProjectedPoint {
    let (dx, dy, dz) = (wx - cam.x_ft, wy - cam.y_ft, wz - cam.z_ft);
    let (cy, sy) = (cam.yaw_rad.cos(), cam.yaw_rad.sin());
    let rx = dx * cy - dy * sy;
    let ry = dx * sy + dy * cy;
    let (cp, sp) = (cam.pitch_rad.cos(), cam.pitch_rad.sin());
    let cam_forward = ry * cp - dz * sp;
    let cam_up = ry * sp + dz * cp;

    if cam_forward < cam.near_ft || cam_forward > cam.far_ft {
        return ProjectedPoint {
            screen_x_px: 0.0,
            screen_y_px: 0.0,
            depth_ft: cam_forward,
            scale_px_per_ft: 0.0,
            visible: false,
        };
    }

    let focal_px = (0.5 * cam.viewport_h_px) / (0.5 * cam.fov_y_rad).tan();
    let scale = focal_px / cam_forward;
    let sx = 0.5 * cam.viewport_w_px + rx * scale;
    let sy_px = 0.5 * cam.viewport_h_px - cam_up * scale;
    let visible = sx >= -0.25 * cam.viewport_w_px
        && sx <= 1.25 * cam.viewport_w_px
        && sy_px >= -0.25 * cam.viewport_h_px
        && sy_px <= 1.25 * cam.viewport_h_px;

    ProjectedPoint {
        screen_x_px: sx,
        screen_y_px: sy_px,
        depth_ft: cam_forward,
        scale_px_per_ft: scale,
        visible,
    }
}

pub fn sort_painters_order(items: &mut [DrawItem]) {
    items.sort_by(|a, b| {
        a.layer_bias
            .cmp(&b.layer_bias)
            .then_with(|| b.depth_ft.total_cmp(&a.depth_ft))
            .then_with(|| a.entity_id.cmp(&b.entity_id))
    });
}

pub fn compute_viewport_layout(
    mode: ViewMode,
    screen_w: f64,
    screen_h: f64,
    hud_height: f64,
    touch_deck_visible: bool,
) -> ViewportLayout {
    let safe_hud = hud_height.clamp(0.0, screen_h * 0.35);
    let avail_h = screen_h - safe_hud;
    match mode {
        ViewMode::DesktopLandscape => ViewportLayout {
            hud_top_px: 0.0,
            hud_height_px: safe_hud,
            canvas_top_px: safe_hud,
            canvas_left_px: 0.0,
            canvas_width_px: screen_w,
            canvas_height_px: avail_h,
            touch_deck_top_px: screen_h,
            touch_deck_height_px: 0.0,
            hud_strictly_above_canvas: true,
        },
        ViewMode::PhonePortraitRetro | ViewMode::TabletPortraitRetro => {
            let aspect = if mode == ViewMode::TabletPortraitRetro { 16.0 / 10.0 } else { 4.0 / 3.0 };
            let max_h = if touch_deck_visible { avail_h * 0.54 } else { avail_h * 0.72 };
            let h = (screen_w / aspect).min(max_h);
            let w = (h * aspect).min(screen_w);
            let deck_h = if touch_deck_visible { avail_h - h } else { 0.0 };
            ViewportLayout {
                hud_top_px: 0.0,
                hud_height_px: safe_hud,
                canvas_top_px: safe_hud,
                canvas_left_px: 0.5 * (screen_w - w),
                canvas_width_px: w,
                canvas_height_px: h,
                touch_deck_top_px: safe_hud + h,
                touch_deck_height_px: deck_h,
                hud_strictly_above_canvas: true,
            }
        }
        ViewMode::PhonePortraitFull | ViewMode::TabletPortraitFull => {
            let deck_h = if touch_deck_visible { avail_h * 0.28 } else { 0.0 };
            let canvas_h = avail_h - deck_h;
            ViewportLayout {
                hud_top_px: 0.0,
                hud_height_px: safe_hud,
                canvas_top_px: safe_hud,
                canvas_left_px: 0.0,
                canvas_width_px: screen_w,
                canvas_height_px: canvas_h,
                touch_deck_top_px: safe_hud + canvas_h,
                touch_deck_height_px: deck_h,
                hud_strictly_above_canvas: true,
            }
        }
    }
}

pub fn compute_pixel_ratio_budget(device_dpr: f64, canvas_w: f64, canvas_h: f64, max_megapixels: f64) -> f64 {
    let dpr = if device_dpr > 0.25 { device_dpr } else { 1.0 };
    let max_dpr = ((max_megapixels * 1e6) / (canvas_w * canvas_h).max(1.0)).sqrt();
    dpr.min(max_dpr).clamp(0.75, 2.0)
}

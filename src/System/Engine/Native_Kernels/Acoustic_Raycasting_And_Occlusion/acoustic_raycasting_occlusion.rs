// SPDX-License-Identifier: GPL-3.0-or-later
//! acoustic_raycasting_occlusion.rs — Rust ray-segment occlusion & dynamic poodle echo

pub const SPEED_OF_SOUND_FPS: f64 = 1125.328084;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WallMaterial { OpenDoor, WoodPanel, GlassPane, PlasterStud, StoneMasonry, SteelElevator }

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AreaAcousticKind { Foyer, TeaRoom, Garden, Porch, Cellar, Storybook }

#[derive(Debug, Clone, Copy)]
pub struct AcousticWall {
    pub x0: f64, pub y0: f64, pub x1: f64, pub y1: f64,
    pub material: WallMaterial,
    pub absorption: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct OcclusionResult {
    pub walls_crossed: usize,
    pub direct_distance_ft: f64,
    pub direct_delay_ms: f64,
    pub loss_db: f64,
    pub linear_gain: f64,
    pub lowpass_cutoff_hz: f64,
}

pub fn wall_stc_db(m: WallMaterial) -> f64 {
    match m {
        WallMaterial::OpenDoor => 0.0,
        WallMaterial::WoodPanel => 9.5,
        WallMaterial::GlassPane => 12.0,
        WallMaterial::PlasterStud => 15.5,
        WallMaterial::StoneMasonry => 24.0,
        WallMaterial::SteelElevator => 28.0,
    }
}

pub fn segments_intersect(ax: f64, ay: f64, bx: f64, by: f64, cx: f64, cy: f64, dx: f64, dy: f64) -> bool {
    let (rx, ry, sx, sy) = (bx - ax, by - ay, dx - cx, dy - cy);
    let denom = rx * sy - ry * sx;
    if denom.abs() <= 1e-9 { return false; }
    let (qpx, qpy) = (cx - ax, cy - ay);
    let t = (qpx * sy - qpy * sx) / denom;
    let u = (qpx * ry - qpy * rx) / denom;
    t >= 1e-9 && t <= 1.0 - 1e-9 && (0.0..=1.0).contains(&u)
}

pub fn evaluate_occlusion(walls: &[AcousticWall], sx: f64, sy: f64, lx: f64, ly: f64) -> OcclusionResult {
    let dist = (lx - sx).hypot(ly - sy);
    let mut crossed = 0usize;
    let mut loss_db = 0.0;
    for w in walls {
        if w.material == WallMaterial::OpenDoor { continue; }
        if segments_intersect(sx, sy, lx, ly, w.x0, w.y0, w.x1, w.y1) {
            crossed += 1;
            loss_db += wall_stc_db(w.material);
        }
    }
    loss_db = loss_db.min(60.0);
    let gain = (1.0 / (1.0 + 0.045 * dist)) * 10.0_f64.powf(-loss_db / 20.0);
    let cutoff = (18000.0 * 0.62_f64.powi(crossed as i32)).max(450.0);
    OcclusionResult {
        walls_crossed: crossed,
        direct_distance_ft: dist,
        direct_delay_ms: (dist / SPEED_OF_SOUND_FPS) * 1000.0,
        loss_db,
        linear_gain: gain,
        lowpass_cutoff_hz: cutoff,
    }
}

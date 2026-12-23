// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Safe Kernel (Rust)

#![allow(dead_code)]

pub const ARCH_TILE_SIZE_FT: f64 = 16.0;
pub const DEFAULT_SPRING_OMEGA: f64 = 8.5;

#[derive(Copy, Clone, Debug, Default)]
pub struct WorldAabb {
    pub min_x: f64,
    pub min_y: f64,
    pub max_x: f64,
    pub max_y: f64,
}

impl WorldAabb {
    pub fn intersects(&self, other: &WorldAabb) -> bool {
        self.min_x <= other.max_x
            && self.max_x >= other.min_x
            && self.min_y <= other.max_y
            && self.max_y >= other.min_y
    }

    pub fn intersects_circle(&self, cx: f64, cy: f64, radius: f64) -> bool {
        let r = radius.max(0.0);
        let px = cx.clamp(self.min_x, self.max_x);
        let py = cy.clamp(self.min_y, self.max_y);
        let dx = cx - px;
        let dy = cy - py;
        (dx * dx + dy * dy) <= (r * r)
    }
}

#[derive(Copy, Clone, Debug, Default)]
pub struct TileWindow {
    pub min_tile_x: i32,
    pub max_tile_x: i32,
    pub min_tile_y: i32,
    pub max_tile_y: i32,
    pub visible_count: u32,
}

pub struct SpringCamera {
    pub pos_x: f64,
    pub pos_y: f64,
    pub vel_x: f64,
    pub vel_y: f64,
    pub zoom_px_per_ft: f64,
    pub omega_rad_s: f64,
}

impl SpringCamera {
    pub fn new(start_x: f64, start_y: f64, zoom_px_per_ft: f64) -> Self {
        Self {
            pos_x: start_x,
            pos_y: start_y,
            vel_x: 0.0,
            vel_y: 0.0,
            zoom_px_per_ft: zoom_px_per_ft.max(1.0),
            omega_rad_s: DEFAULT_SPRING_OMEGA,
        }
    }

    fn step_axis(pos: &mut f64, vel: &mut f64, target: f64, omega: f64, dt: f64) {
        let x0 = *pos - target;
        let v0 = *vel;
        let decay = (-omega * dt).exp();
        let c1 = x0;
        let c2 = v0 + omega * x0;
        *pos = target + (c1 + c2 * dt) * decay;
        *vel = (c2 - omega * (c1 + c2 * dt)) * decay;
    }

    pub fn step(&mut self, target_x: f64, target_y: f64, dt_sec: f64) {
        let dt = dt_sec.clamp(0.0, 0.25);
        let omega = self.omega_rad_s.max(0.5);
        Self::step_axis(&mut self.pos_x, &mut self.vel_x, target_x, omega, dt);
        Self::step_axis(&mut self.pos_y, &mut self.vel_y, target_y, omega, dt);
    }

    pub fn view_bounds(&self, vp_w_px: f64, vp_h_px: f64, pad_ft: f64) -> WorldAabb {
        let pad = pad_ft.max(0.0);
        let half_w = (vp_w_px * 0.5) / self.zoom_px_per_ft + pad;
        let half_h = (vp_h_px * 0.5) / self.zoom_px_per_ft + pad;
        WorldAabb {
            min_x: self.pos_x - half_w,
            min_y: self.pos_y - half_h,
            max_x: self.pos_x + half_w,
            max_y: self.pos_y + half_h,
        }
    }
}

pub fn compute_tile_window(
    view: &WorldAabb,
    tile_size_ft: f64,
    world_min_x: i32,
    world_max_x: i32,
    world_min_y: i32,
    world_max_y: i32,
) -> TileWindow {
    let tile = tile_size_ft.max(0.5);
    let tx0 = ((view.min_x / tile).floor() as i32).max(world_min_x);
    let tx1 = ((view.max_x / tile).floor() as i32).min(world_max_x);
    let ty0 = ((view.min_y / tile).floor() as i32).max(world_min_y);
    let ty1 = ((view.max_y / tile).floor() as i32).min(world_max_y);

    let count = if tx1 >= tx0 && ty1 >= ty0 {
        let nx = (tx1 as i64 - tx0 as i64 + 1) as u64;
        let ny = (ty1 as i64 - ty0 as i64 + 1) as u64;
        (nx.saturating_mul(ny)).min(u32::MAX as u64) as u32
    } else {
        0
    };
    TileWindow {
        min_tile_x: tx0,
        max_tile_x: tx1,
        min_tile_y: ty0,
        max_tile_y: ty1,
        visible_count: count,
    }
}

pub fn portrait_camera_zoom(base_zoom: f64, vp_w: f64, vp_h: f64, retro_upper: bool) -> f64 {
    let min_dim = vp_w.max(64.0).min(vp_h.max(64.0));
    let factor = if retro_upper { 0.92 } else { 1.05 };
    (base_zoom.max(1.0) * (min_dim / 720.0) * factor).clamp(6.0, 48.0)
}

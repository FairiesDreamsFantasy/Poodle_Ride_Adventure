// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (Rust)

use std::collections::{HashMap, HashSet};

pub const DEFAULT_CELL_SIZE_FT: f64 = 16.0;
pub const TEAROOM_DOOR_MIN_FT: f64 = 30.0;
pub const TEAROOM_DOOR_MAX_FT: f64 = 40.0;
pub const TEAROOM_CORRIDOR_Y_FT: f64 = 200.0;

#[derive(Copy, Clone, Debug, Default)]
pub struct Vec2 {
    pub x: f64,
    pub y: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct Aabb {
    pub min_x: f64,
    pub min_y: f64,
    pub max_x: f64,
    pub max_y: f64,
    pub id: u32,
    pub flags: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct Obb {
    pub cx: f64,
    pub cy: f64,
    pub half_w: f64,
    pub half_h: f64,
    pub angle_rad: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct Contact {
    pub hit: bool,
    pub penetration: f64,
    pub nx: f64,
    pub ny: f64,
    pub mtv_x: f64,
    pub mtv_y: f64,
    pub toi: f64,
}

impl Default for Contact {
    fn default() -> Self {
        Self { hit: false, penetration: 0.0, nx: 0.0, ny: 0.0, mtv_x: 0.0, mtv_y: 0.0, toi: 1.0 }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct TeaRoomAudit {
    pub east_door_valid: bool,
    pub south_door_valid: bool,
    pub y200_path_clear: bool,
    pub blocking_obstacle_id: i32,
}

pub fn circle_vs_aabb(cx: f64, cy: f64, radius: f64, box_a: &Aabb) -> Contact {
    if radius <= 0.0 || !cx.is_finite() || !cy.is_finite() { return Contact::default(); }
    let closest_x = cx.clamp(box_a.min_x, box_a.max_x);
    let closest_y = cy.clamp(box_a.min_y, box_a.max_y);
    let (dx, dy) = (cx - closest_x, cy - closest_y);
    let dist_sq = dx * dx + dy * dy;
    if dist_sq >= radius * radius { return Contact::default(); }

    let (nx, ny, pen) = if dist_sq > 1e-12 {
        let dist = dist_sq.sqrt();
        (dx / dist, dy / dist, radius - dist)
    } else {
        let (dl, dr, db, dt) = (
            (cx - box_a.min_x).abs(), (box_a.max_x - cx).abs(),
            (cy - box_a.min_y).abs(), (box_a.max_y - cy).abs(),
        );
        let mut min_d = dl;
        let (mut mx, mut my) = (-1.0, 0.0);
        if dr < min_d { min_d = dr; mx = 1.0; my = 0.0; }
        if db < min_d { min_d = db; mx = 0.0; my = -1.0; }
        if dt < min_d { min_d = dt; mx = 0.0; my = 1.0; }
        (mx, my, radius + min_d)
    };
    Contact { hit: true, penetration: pen, nx, ny, mtv_x: nx * pen, mtv_y: ny * pen, toi: 0.0 }
}

pub fn circle_vs_obb(cx: f64, cy: f64, radius: f64, obb: &Obb) -> Contact {
    let (c, s) = ((-obb.angle_rad).cos(), (-obb.angle_rad).sin());
    let (rx, ry) = (cx - obb.cx, cy - obb.cy);
    let lc = circle_vs_aabb(
        rx * c - ry * s, rx * s + ry * c, radius,
        &Aabb { min_x: -obb.half_w, min_y: -obb.half_h, max_x: obb.half_w, max_y: obb.half_h, id: 0, flags: 0 },
    );
    if !lc.hit { return lc; }
    let (wc, ws) = (obb.angle_rad.cos(), obb.angle_rad.sin());
    let (nx, ny) = (lc.nx * wc - lc.ny * ws, lc.nx * ws + lc.ny * wc);
    Contact { hit: true, penetration: lc.penetration, nx, ny, mtv_x: nx * lc.penetration, mtv_y: ny * lc.penetration, toi: 0.0 }
}

pub fn audit_tearoom_clearance(tables: &[Aabb], east_door_ft: f64, south_door_ft: f64, rider_radius_ft: f64) -> TeaRoomAudit {
    let east_ok = (TEAROOM_DOOR_MIN_FT..=TEAROOM_DOOR_MAX_FT).contains(&east_door_ft);
    let south_ok = (TEAROOM_DOOR_MIN_FT..=TEAROOM_DOOR_MAX_FT).contains(&south_door_ft);
    let band = rider_radius_ft.max(0.5);
    let (min_y, max_y) = (TEAROOM_CORRIDOR_Y_FT - band, TEAROOM_CORRIDOR_Y_FT + band);
    for t in tables {
        if t.max_y > min_y && t.min_y < max_y {
            return TeaRoomAudit { east_door_valid: east_ok, south_door_valid: south_ok, y200_path_clear: false, blocking_obstacle_id: t.id as i32 };
        }
    }
    TeaRoomAudit { east_door_valid: east_ok, south_door_valid: south_ok, y200_path_clear: true, blocking_obstacle_id: -1 }
}

pub struct SpatialHashGrid {
    cell_size_ft: f64,
    obstacles: Vec<Aabb>,
    cells: HashMap<(i32, i32), Vec<usize>>,
}

impl SpatialHashGrid {
    pub fn new(cell_size_ft: f64) -> Self {
        Self { cell_size_ft: cell_size_ft.max(2.0), obstacles: Vec::new(), cells: HashMap::new() }
    }

    pub fn insert(&mut self, box_a: Aabb) -> usize {
        let idx = self.obstacles.len();
        self.obstacles.push(box_a);
        let x0 = (box_a.min_x / self.cell_size_ft).floor() as i32;
        let y0 = (box_a.min_y / self.cell_size_ft).floor() as i32;
        let x1 = (box_a.max_x / self.cell_size_ft).floor() as i32;
        let y1 = (box_a.max_y / self.cell_size_ft).floor() as i32;
        for gy in y0..=y1 {
            for gx in x0..=x1 {
                self.cells.entry((gx, gy)).or_default().push(idx);
            }
        }
        idx
    }

    pub fn query(&self, min_x: f64, min_y: f64, max_x: f64, max_y: f64) -> Vec<usize> {
        let mut seen = HashSet::new();
        let mut out = Vec::new();
        let x0 = (min_x / self.cell_size_ft).floor() as i32;
        let y0 = (min_y / self.cell_size_ft).floor() as i32;
        let x1 = (max_x / self.cell_size_ft).floor() as i32;
        let y1 = (max_y / self.cell_size_ft).floor() as i32;
        for gy in y0..=y1 {
            for gx in x0..=x1 {
                if let Some(list) = self.cells.get(&(gx, gy)) {
                    for &idx in list {
                        if seen.insert(idx) {
                            let o = &self.obstacles[idx];
                            if o.max_x >= min_x && o.min_x <= max_x && o.max_y >= min_y && o.min_y <= max_y {
                                out.push(idx);
                            }
                        }
                    }
                }
            }
        }
        out
    }

    pub fn resolve_wall_slide(&self, sx: f64, sy: f64, dx: f64, dy: f64, radius: f64, max_iters: usize) -> Vec2 {
        let mut pos = Vec2 { x: sx + dx, y: sy + dy };
        let iters = max_iters.clamp(1, 8);
        for _ in 0..iters {
            let mut any = false;
            for idx in self.query(pos.x - radius - 1.0, pos.y - radius - 1.0, pos.x + radius + 1.0, pos.y + radius + 1.0) {
                let c = circle_vs_aabb(pos.x, pos.y, radius, &self.obstacles[idx]);
                if c.hit { pos.x += c.mtv_x; pos.y += c.mtv_y; any = true; }
            }
            if !any { break; }
        }
        pos
    }
}

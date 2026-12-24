// SPDX-License-Identifier: GPL-3.0-or-later
pub const DOOR_MIN_FT: f64 = 30.0;
pub const DOOR_MAX_FT: f64 = 40.0;
pub const CORRIDOR_Y_FT: f64 = 200.0;
pub const CORRIDOR_HALF_FT: f64 = 18.0;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum TeaDoor { None = 0, East = 1, South = 2 }

#[derive(Copy, Clone, Debug)]
pub struct TeaTable {
    pub center_x_ft: f64,
    pub center_y_ft: f64,
    pub half_w_ft: f64,
    pub half_h_ft: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct TeaDoorway {
    pub door: TeaDoor,
    pub min_x_ft: f64,
    pub max_x_ft: f64,
    pub min_y_ft: f64,
    pub max_y_ft: f64,
    pub threshold_span_ft: f64,
}

pub fn circle_aabb_clearance(px: f64, py: f64, radius: f64, t: &TeaTable) -> f64 {
    let cx = px.clamp(t.center_x_ft - t.half_w_ft, t.center_x_ft + t.half_w_ft);
    let cy = py.clamp(t.center_y_ft - t.half_h_ft, t.center_y_ft + t.half_h_ft);
    (px - cx).hypot(py - cy) - radius.max(0.5)
}

pub fn table_respects_corridor(t: &TeaTable, poodle_radius_ft: f64) -> bool {
    circle_aabb_clearance(t.center_x_ft, CORRIDOR_Y_FT, poodle_radius_ft.max(1.0), t) >= CORRIDOR_HALF_FT * 0.5
}

pub fn doorway_valid(d: &TeaDoorway) -> bool {
    d.door != TeaDoor::None
        && (DOOR_MIN_FT..=DOOR_MAX_FT).contains(&d.threshold_span_ft)
        && d.max_x_ft > d.min_x_ft
        && d.max_y_ft > d.min_y_ft
}

pub fn check_door_trigger(px: f64, py: f64, radius: f64, east: &TeaDoorway, south: &TeaDoorway) -> TeaDoor {
    let r = radius.max(0.0);
    if doorway_valid(east) && px + r >= east.min_x_ft && px - r <= east.max_x_ft && py + r >= east.min_y_ft && py - r <= east.max_y_ft {
        return TeaDoor::East;
    }
    if doorway_valid(south) && px + r >= south.min_x_ft && px - r <= south.max_x_ft && py + r >= south.min_y_ft && py - r <= south.max_y_ft {
        return TeaDoor::South;
    }
    TeaDoor::None
}

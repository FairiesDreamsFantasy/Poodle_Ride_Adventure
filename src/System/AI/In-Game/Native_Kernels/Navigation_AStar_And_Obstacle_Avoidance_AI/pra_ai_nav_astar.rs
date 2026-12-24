// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (Rust)

use std::cmp::Ordering;
use std::collections::BinaryHeap;

pub const CEDELLA_DEG_PER_SEC: f64 = 180.0;
pub const SECTOR_STEP_DEG: f64 = 45.0;
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
const SQRT2: f64 = 1.4142135623730951;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct GridPoint {
    pub x: i32,
    pub y: i32,
}

#[derive(Debug, Clone)]
pub struct PathResult {
    pub found: bool,
    pub expanded_nodes: u32,
    pub total_cost: f64,
    pub path: Vec<GridPoint>,
}

#[derive(Debug, Clone, Copy)]
pub struct SteeringState {
    pub heading_deg: f64,
    pub sector_index: i32,
    pub announce_sector_change: bool,
    pub vel_x: f64,
    pub vel_y: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct ObstacleCircle {
    pub center_x: f64,
    pub center_y: f64,
    pub radius_ft: f64,
}

#[derive(Clone, Copy)]
struct HeapItem {
    idx: usize,
    f_score: f64,
}

impl PartialEq for HeapItem {
    fn eq(&self, other: &Self) -> bool {
        self.f_score.to_bits() == other.f_score.to_bits() && self.idx == other.idx
    }
}
impl Eq for HeapItem {}
impl PartialOrd for HeapItem {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}
impl Ord for HeapItem {
    fn cmp(&self, other: &Self) -> Ordering {
        other.f_score.total_cmp(&self.f_score)
    }
}

pub struct NavGridPlanner {
    width: i32,
    height: i32,
    blocked: Vec<bool>,
}

impl NavGridPlanner {
    pub fn new(width: i32, height: i32) -> Self {
        let w = width.max(1);
        let h = height.max(1);
        Self {
            width: w,
            height: h,
            blocked: vec![false; (w * h) as usize],
        }
    }

    pub fn set_blocked(&mut self, x: i32, y: i32, blocked: bool) {
        if x < 0 || y < 0 || x >= self.width || y >= self.height {
            return;
        }
        self.blocked[(y * self.width + x) as usize] = blocked;
    }

    pub fn is_walkable(&self, x: i32, y: i32) -> bool {
        x >= 0 && y >= 0 && x < self.width && y < self.height && !self.blocked[(y * self.width + x) as usize]
    }

    pub fn octile_heuristic(a: GridPoint, b: GridPoint) -> f64 {
        let dx = (b.x - a.x).abs() as f64;
        let dy = (b.y - a.y).abs() as f64;
        dx.max(dy) + (SQRT2 - 1.0) * dx.min(dy)
    }

    pub fn has_line_of_sight(&self, a: GridPoint, b: GridPoint) -> bool {
        let mut x0 = a.x;
        let mut y0 = a.y;
        let dx = (b.x - a.x).abs();
        let dy = (b.y - a.y).abs();
        let sx = if a.x < b.x { 1 } else { -1 };
        let sy = if a.y < b.y { 1 } else { -1 };
        let mut err = dx - dy;

        loop {
            if !self.is_walkable(x0, y0) {
                return false;
            }
            if x0 == b.x && y0 == b.y {
                return true;
            }
            let e2 = 2 * err;
            let step_x = e2 > -dy;
            let step_y = e2 < dx;
            if step_x && step_y && (!self.is_walkable(x0 + sx, y0) || !self.is_walkable(x0, y0 + sy)) {
                return false;
            }
            if step_x {
                err -= dy;
                x0 += sx;
            }
            if step_y {
                err += dx;
                y0 += sy;
            }
        }
    }

    pub fn find_path(&self, start: GridPoint, goal: GridPoint) -> PathResult {
        if !self.is_walkable(start.x, start.y) || !self.is_walkable(goal.x, goal.y) {
            return PathResult { found: false, expanded_nodes: 0, total_cost: 0.0, path: Vec::new() };
        }
        let total = (self.width * self.height) as usize;
        let start_idx = (start.y * self.width + start.x) as usize;
        let goal_idx = (goal.y * self.width + goal.x) as usize;

        let mut g_score = vec![f64::MAX; total];
        let mut came_from = vec![usize::MAX; total];
        let mut closed = vec![false; total];
        let mut open = BinaryHeap::new();

        g_score[start_idx] = 0.0;
        open.push(HeapItem { idx: start_idx, f_score: Self::octile_heuristic(start, goal) });

        const DIRS: [(i32, i32); 8] = [
            (1, 0), (-1, 0), (0, 1), (0, -1),
            (1, 1), (1, -1), (-1, 1), (-1, -1),
        ];

        let mut expanded = 0u32;
        while let Some(cur) = open.pop() {
            if closed[cur.idx] {
                continue;
            }
            closed[cur.idx] = true;
            expanded += 1;

            if cur.idx == goal_idx {
                let mut path = Vec::new();
                let mut node = goal_idx;
                while node != usize::MAX {
                    path.push(GridPoint {
                        x: (node as i32) % self.width,
                        y: (node as i32) / self.width,
                    });
                    if node == start_idx {
                        break;
                    }
                    node = came_from[node];
                }
                path.reverse();
                return PathResult {
                    found: true,
                    expanded_nodes: expanded,
                    total_cost: g_score[goal_idx],
                    path,
                };
            }

            let cx = (cur.idx as i32) % self.width;
            let cy = (cur.idx as i32) / self.width;
            for &(dx, dy) in &DIRS {
                let nx = cx + dx;
                let ny = cy + dy;
                if !self.is_walkable(nx, ny) {
                    continue;
                }
                if dx != 0 && dy != 0 && (!self.is_walkable(cx + dx, cy) || !self.is_walkable(cx, cy + dy)) {
                    continue;
                }
                let n_idx = (ny * self.width + nx) as usize;
                if closed[n_idx] {
                    continue;
                }
                let step = if dx != 0 && dy != 0 { SQRT2 } else { 1.0 };
                let tentative = g_score[cur.idx] + step;
                if tentative < g_score[n_idx] {
                    came_from[n_idx] = cur.idx;
                    g_score[n_idx] = tentative;
                    open.push(HeapItem {
                        idx: n_idx,
                        f_score: tentative + Self::octile_heuristic(GridPoint { x: nx, y: ny }, goal),
                    });
                }
            }
        }
        PathResult { found: false, expanded_nodes: expanded, total_cost: 0.0, path: Vec::new() }
    }

    pub fn normalize_deg(deg: f64) -> f64 {
        let r = deg % 360.0;
        if r < 0.0 { r + 360.0 } else { r }
    }

    pub fn heading_sector(deg: f64) -> i32 {
        (((Self::normalize_deg(deg) + 22.5) / SECTOR_STEP_DEG).floor() as i32) % 8
    }

    pub fn step_cedella_joystick(
        current_heading_deg: f64,
        rotate_dir: i32,
        forward_input: f64,
        speed_ft_s: f64,
        dt_sec: f64,
    ) -> SteeringState {
        let prev = Self::normalize_deg(current_heading_deg);
        let prev_sec = Self::heading_sector(prev);
        let dir = rotate_dir.signum() as f64;
        let next = Self::normalize_deg(prev + dir * CEDELLA_DEG_PER_SEC * dt_sec.max(0.0));
        let next_sec = Self::heading_sector(next);
        let rad = next.to_radians();
        let fwd = forward_input.clamp(-1.0, 1.0);
        SteeringState {
            heading_deg: next,
            sector_index: next_sec,
            announce_sector_change: next_sec != prev_sec,
            vel_x: rad.sin() * fwd * speed_ft_s,
            vel_y: -rad.cos() * fwd * speed_ft_s,
        }
    }

    pub fn step_discrete_arrow(current_heading_deg: f64, turn_steps: i32, step_units: f64) -> SteeringState {
        let prev_sec = Self::heading_sector(current_heading_deg);
        let snapped = Self::normalize_deg(((prev_sec + turn_steps) as f64) * SECTOR_STEP_DEG);
        let next_sec = Self::heading_sector(snapped);
        let rad = snapped.to_radians();
        SteeringState {
            heading_deg: snapped,
            sector_index: next_sec,
            announce_sector_change: next_sec != prev_sec,
            vel_x: rad.sin() * step_units,
            vel_y: -rad.cos() * step_units,
        }
    }

    pub fn verify_tea_room_clearance(
        tables: &[ObstacleCircle],
        doorway_threshold_ft: f64,
        corridor_y: f64,
    ) -> bool {
        if !(30.0..=40.0).contains(&doorway_threshold_ft) {
            return false;
        }
        tables.iter().all(|t| (t.center_y - corridor_y).abs() >= t.radius_ft + 4.0)
    }

    pub fn point_on_sky_ramp(rel_x_ft: f64, ramp_width_ft: f64) -> bool {
        (ramp_width_ft - SKY_RAMP_WIDTH_FT).abs() <= 1e-6 && rel_x_ft.abs() <= 0.5 * ramp_width_ft
    }
}

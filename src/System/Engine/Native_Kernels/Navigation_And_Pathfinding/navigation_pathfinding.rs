// SPDX-License-Identifier: GPL-3.0-or-later
//! navigation_pathfinding.rs — Rust Weighted A*, Supercover LOS, and Steering

use std::cmp::Ordering;
use std::collections::BinaryHeap;

const SQRT2: f64 = 1.4142135623730951;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NavCell {
    Walkable = 0,
    Blocked = 1,
    SlowMud = 2,
    Doorway = 3,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct GridCoord {
    pub x: i32,
    pub y: i32,
}

#[derive(Debug, Clone, Copy)]
struct HeapItem {
    node: usize,
    f_bits: f64,
    g_bits: f64,
}

impl PartialEq for HeapItem {
    fn eq(&self, other: &Self) -> bool {
        self.node == other.node && self.f_bits.to_bits() == other.f_bits.to_bits()
    }
}
impl Eq for HeapItem {}

impl Ord for HeapItem {
    fn cmp(&self, other: &Self) -> Ordering {
        other
            .f_bits
            .total_cmp(&self.f_bits)
            .then_with(|| self.g_bits.total_cmp(&other.g_bits))
            .then_with(|| other.node.cmp(&self.node))
    }
}

impl PartialOrd for HeapItem {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

pub struct NavGrid {
    pub width: i32,
    pub height: i32,
    pub cell_size_ft: f64,
    cells: Vec<NavCell>,
}

impl NavGrid {
    pub fn new(width: i32, height: i32, cell_size_ft: f64) -> Self {
        let len = (width.max(1) * height.max(1)) as usize;
        Self {
            width: width.max(1),
            height: height.max(1),
            cell_size_ft: cell_size_ft.max(1e-6),
            cells: vec![NavCell::Walkable; len],
        }
    }

    pub fn in_bounds(&self, x: i32, y: i32) -> bool {
        x >= 0 && y >= 0 && x < self.width && y < self.height
    }

    pub fn set_cell(&mut self, x: i32, y: i32, c: NavCell) {
        if self.in_bounds(x, y) {
            let idx = (y * self.width + x) as usize;
            self.cells[idx] = c;
        }
    }

    pub fn get_cell(&self, x: i32, y: i32) -> NavCell {
        if !self.in_bounds(x, y) {
            return NavCell::Blocked;
        }
        self.cells[(y * self.width + x) as usize]
    }

    pub fn octile(a: GridCoord, b: GridCoord) -> f64 {
        let dx = (b.x - a.x).abs();
        let dy = (b.y - a.y).abs();
        let mn = dx.min(dy);
        let mx = dx.max(dy);
        (mx - mn) as f64 + SQRT2 * (mn as f64)
    }

    pub fn has_line_of_sight(&self, a: GridCoord, b: GridCoord) -> bool {
        if self.get_cell(a.x, a.y) == NavCell::Blocked || self.get_cell(b.x, b.y) == NavCell::Blocked {
            return false;
        }
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let sx = if dx >= 0 { 1 } else { -1 };
        let sy = if dy >= 0 { 1 } else { -1 };
        let adx = dx.abs();
        let ady = dy.abs();
        let mut x = a.x;
        let mut y = a.y;

        if adx >= ady {
            let (mut err, mut prev_err) = (adx, adx);
            let (ddx, ddy) = (adx * 2, ady * 2);
            for _ in 0..adx {
                x += sx;
                err += ddy;
                if err > ddx {
                    y += sy;
                    err -= ddx;
                    if err + prev_err < ddx {
                        if self.get_cell(x, y - sy) == NavCell::Blocked { return false; }
                    } else if err + prev_err > ddx {
                        if self.get_cell(x - sx, y) == NavCell::Blocked { return false; }
                    } else if self.get_cell(x, y - sy) == NavCell::Blocked || self.get_cell(x - sx, y) == NavCell::Blocked {
                        return false;
                    }
                }
                if self.get_cell(x, y) == NavCell::Blocked { return false; }
                prev_err = err;
            }
        } else {
            let (mut err, mut prev_err) = (ady, ady);
            let (ddx, ddy) = (adx * 2, ady * 2);
            for _ in 0..ady {
                y += sy;
                err += ddx;
                if err > ddy {
                    x += sx;
                    err -= ddy;
                    if err + prev_err < ddy {
                        if self.get_cell(x - sx, y) == NavCell::Blocked { return false; }
                    } else if err + prev_err > ddy {
                        if self.get_cell(x, y - sy) == NavCell::Blocked { return false; }
                    } else if self.get_cell(x - sx, y) == NavCell::Blocked || self.get_cell(x, y - sy) == NavCell::Blocked {
                        return false;
                    }
                }
                if self.get_cell(x, y) == NavCell::Blocked { return false; }
                prev_err = err;
            }
        }
        true
    }

    pub fn astar(&self, start: GridCoord, goal: GridCoord, weight: f64, smooth: bool) -> Option<Vec<GridCoord>> {
        if self.get_cell(start.x, start.y) == NavCell::Blocked || self.get_cell(goal.x, goal.y) == NavCell::Blocked {
            return None;
        }
        let total = (self.width * self.height) as usize;
        let mut g = vec![f64::INFINITY; total];
        let mut came = vec![usize::MAX; total];
        let mut closed = vec![false; total];
        let mut open = BinaryHeap::new();

        let s_idx = (start.y * self.width + start.x) as usize;
        let g_idx = (goal.y * self.width + goal.x) as usize;
        g[s_idx] = 0.0;
        open.push(HeapItem { node: s_idx, f_bits: weight * Self::octile(start, goal), g_bits: 0.0 });

        const DIRS: [(i32, i32, f64); 8] = [
            (1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0),
            (1, 1, SQRT2), (1, -1, SQRT2), (-1, 1, SQRT2), (-1, -1, SQRT2),
        ];

        while let Some(top) = open.pop() {
            if closed[top.node] { continue; }
            closed[top.node] = true;
            if top.node == g_idx { break; }

            let cx = (top.node as i32) % self.width;
            let cy = (top.node as i32) / self.width;
            for (i, &(dx, dy, dc)) in DIRS.iter().enumerate() {
                let (nx, ny) = (cx + dx, cy + dy);
                let cell = self.get_cell(nx, ny);
                if cell == NavCell::Blocked { continue; }
                if i >= 4 && (self.get_cell(cx + dx, cy) == NavCell::Blocked || self.get_cell(cx, cy + dy) == NavCell::Blocked) {
                    continue;
                }
                let nidx = (ny * self.width + nx) as usize;
                if closed[nidx] { continue; }
                let mult = match cell {
                    NavCell::SlowMud => 1.85,
                    NavCell::Doorway => 0.95,
                    _ => 1.0,
                };
                let tg = g[top.node] + dc * mult;
                if tg + 1e-9 < g[nidx] {
                    came[nidx] = top.node;
                    g[nidx] = tg;
                    let f = tg + weight * Self::octile(GridCoord { x: nx, y: ny }, goal);
                    open.push(HeapItem { node: nidx, f_bits: f, g_bits: tg });
                }
            }
        }

        if !g[g_idx].is_finite() {
            return None;
        }
        let mut path = Vec::new();
        let mut cur = g_idx;
        while cur != usize::MAX {
            path.push(GridCoord { x: (cur as i32) % self.width, y: (cur as i32) / self.width });
            if cur == s_idx { break; }
            cur = came[cur];
        }
        path.reverse();
        if !smooth || path.len() <= 2 {
            return Some(path);
        }
        let mut out = vec![path[0]];
        let mut anchor = 0usize;
        while anchor + 1 < path.len() {
            let mut next = anchor + 1;
            for probe in (anchor + 2..path.len()).rev() {
                if self.has_line_of_sight(path[anchor], path[probe]) {
                    next = probe;
                    break;
                }
            }
            out.push(path[next]);
            anchor = next;
        }
        Some(out)
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
//! terrain_elevation_slope.rs — Rust bilinear heightfield & 19.5-ft Sky Ramp solver

pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const MAX_CLIMBABLE_SLOPE_DEG: f64 = 38.0;

#[derive(Debug, Clone, Copy)]
pub struct TerrainSample {
    pub elevation_ft: f64,
    pub nx: f64,
    pub ny: f64,
    pub nz: f64,
    pub slope_deg: f64,
    pub climbable: bool,
}

pub struct Heightfield {
    pub cols: usize,
    pub rows: usize,
    pub cell_size_ft: f64,
    pub origin_x_ft: f64,
    pub origin_y_ft: f64,
    heights: Vec<f64>,
}

impl Heightfield {
    pub fn new(cols: usize, rows: usize, cell_size_ft: f64, origin_x: f64, origin_y: f64) -> Self {
        let c = cols.max(2);
        let r = rows.max(2);
        Self {
            cols: c,
            rows: r,
            cell_size_ft: cell_size_ft.max(1e-6),
            origin_x_ft: origin_x,
            origin_y_ft: origin_y,
            heights: vec![0.0; c * r],
        }
    }

    pub fn set_height(&mut self, cx: usize, cy: usize, z: f64) {
        if cx < self.cols && cy < self.rows {
            self.heights[cy * self.cols + cx] = z;
        }
    }

    pub fn get_height(&self, cx: usize, cy: usize) -> f64 {
        let x = cx.min(self.cols - 1);
        let y = cy.min(self.rows - 1);
        self.heights[y * self.cols + x]
    }

    pub fn sample(&self, wx: f64, wy: f64) -> TerrainSample {
        let gx = ((wx - self.origin_x_ft) / self.cell_size_ft).clamp(0.0, (self.cols - 1) as f64);
        let gy = ((wy - self.origin_y_ft) / self.cell_size_ft).clamp(0.0, (self.rows - 1) as f64);
        let x0 = gx.floor() as usize;
        let y0 = gy.floor() as usize;
        let x1 = (x0 + 1).min(self.cols - 1);
        let y1 = (y0 + 1).min(self.rows - 1);
        let (u, v) = (gx - x0 as f64, gy - y0 as f64);

        let (z00, z10) = (self.get_height(x0, y0), self.get_height(x1, y0));
        let (z01, z11) = (self.get_height(x0, y1), self.get_height(x1, y1));
        let elev = (z00 + (z10 - z00) * u) * (1.0 - v) + (z01 + (z11 - z01) * u) * v;
        let dz_dx = ((z10 - z00) * (1.0 - v) + (z11 - z01) * v) / self.cell_size_ft;
        let dz_dy = ((z01 - z00) * (1.0 - u) + (z11 - z10) * u) / self.cell_size_ft;
        let len = (dz_dx * dz_dx + dz_dy * dz_dy + 1.0).sqrt();
        let (nx, ny, nz) = (-dz_dx / len, -dz_dy / len, 1.0 / len);
        let slope_deg = nz.clamp(-1.0, 1.0).acos().to_degrees();
        TerrainSample { elevation_ft: elev, nx, ny, nz, slope_deg, climbable: slope_deg <= MAX_CLIMBABLE_SLOPE_DEG }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
pub const ROT_DEG_PER_SEC: f64 = 180.0;
pub const OCTANT_DEG: f64 = 45.0;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum CompassOctant {
    N = 0, NE = 1, E = 2, SE = 3, S = 4, SW = 5, W = 6, NW = 7,
}

impl CompassOctant {
    pub fn from_u32(v: u32) -> Self {
        match v & 7 {
            0 => Self::N, 1 => Self::NE, 2 => Self::E, 3 => Self::SE,
            4 => Self::S, 5 => Self::SW, 6 => Self::W, _ => Self::NW,
        }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct CedellaState {
    pub pos_x: f64,
    pub pos_y: f64,
    pub heading_deg: f64,
    pub last_announced_octant: CompassOctant,
}

#[derive(Copy, Clone, Debug)]
pub struct CedellaStepResult {
    pub next_x: f64,
    pub next_y: f64,
    pub next_heading_deg: f64,
    pub octant_crossed: bool,
    pub new_octant: CompassOctant,
    pub bypassed_grid_snap: bool,
}

pub fn wrap_deg(deg: f64) -> f64 {
    deg.rem_euclid(360.0)
}

pub fn octant_of(deg: f64) -> CompassOctant {
    CompassOctant::from_u32((wrap_deg(deg + 22.5) / OCTANT_DEG).floor() as u32)
}

impl CedellaState {
    pub fn new(pos_x: f64, pos_y: f64, heading_deg: f64) -> Self {
        let h = wrap_deg(heading_deg);
        Self { pos_x, pos_y, heading_deg: h, last_announced_octant: octant_of(h) }
    }

    pub fn step_numpad(&mut self, mask: u8, speed_ups: f64, dt_s: f64) -> CedellaStepResult {
        if dt_s <= 0.0 {
            return CedellaStepResult {
                next_x: self.pos_x, next_y: self.pos_y, next_heading_deg: self.heading_deg,
                octant_crossed: false, new_octant: octant_of(self.heading_deg), bypassed_grid_snap: true,
            };
        }
        let dt = dt_s.min(0.1);
        let rot = if (mask & (1 << 4)) != 0 { -1.0 } else { 0.0 } + if (mask & (1 << 6)) != 0 { 1.0 } else { 0.0 };
        self.heading_deg = wrap_deg(self.heading_deg + rot * ROT_DEG_PER_SEC * dt);
        let oct = octant_of(self.heading_deg);
        let crossed = oct != self.last_announced_octant;
        self.last_announced_octant = oct;

        let mut fwd = if (mask & (1 << 8)) != 0 { 1.0 } else { 0.0 } - if (mask & (1 << 2)) != 0 { 1.0 } else { 0.0 };
        let mut strafe = 0.0;
        let d = std::f64::consts::FRAC_1_SQRT_2;
        if (mask & (1 << 7)) != 0 { fwd += d; strafe -= d; }
        if (mask & (1 << 9)) != 0 { fwd += d; strafe += d; }
        if (mask & (1 << 1)) != 0 { fwd -= d; strafe -= d; }
        if (mask & (1 << 3)) != 0 { fwd -= d; strafe += d; }
        let mag = fwd.hypot(strafe);
        if mag > 1.0 { fwd /= mag; strafe /= mag; }
        let rad = self.heading_deg.to_radians();
        self.pos_x += (fwd * rad.sin() + strafe * rad.cos()) * speed_ups * dt;
        self.pos_y += (fwd * rad.cos() - strafe * rad.sin()) * speed_ups * dt;
        CedellaStepResult {
            next_x: self.pos_x, next_y: self.pos_y, next_heading_deg: self.heading_deg,
            octant_crossed: crossed, new_octant: oct, bypassed_grid_snap: true,
        }
    }
}

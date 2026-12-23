// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Cedella Emulated Joystick Safe Kernel (Rust)

#![allow(dead_code)]

pub const SMOOTH_ROT_DEG_PER_SEC: f64 = 180.0;
pub const DISCRETE_SNAP_DEG: f64 = 45.0;
pub const SECTOR_HYSTERESIS_DEG: f64 = 4.0;

pub const NUMPAD_1: u32 = 1 << 0;
pub const NUMPAD_2: u32 = 1 << 1;
pub const NUMPAD_3: u32 = 1 << 2;
pub const NUMPAD_4: u32 = 1 << 3;
pub const NUMPAD_6: u32 = 1 << 4;
pub const NUMPAD_7: u32 = 1 << 5;
pub const NUMPAD_8: u32 = 1 << 6;
pub const NUMPAD_9: u32 = 1 << 7;
pub const ARROW_UP: u32 = 1 << 8;
pub const ARROW_DOWN: u32 = 1 << 9;
pub const ARROW_LEFT: u32 = 1 << 10;
pub const ARROW_RIGHT: u32 = 1 << 11;
pub const KEY_W: u32 = 1 << 12;
pub const KEY_A: u32 = 1 << 13;
pub const KEY_S: u32 = 1 << 14;
pub const KEY_D: u32 = 1 << 15;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum CompassSector {
    North = 0,
    Northeast = 1,
    East = 2,
    Southeast = 3,
    South = 4,
    Southwest = 5,
    West = 6,
    Northwest = 7,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum UiNavIntent {
    None = 0,
    Up = 1,
    Down = 2,
    Left = 3,
    Right = 4,
}

#[derive(Copy, Clone, Debug)]
pub struct CedellaStepOutput {
    pub heading_deg: f64,
    pub world_dx: f64,
    pub world_dy: f64,
    pub continuous_non_snapping: bool,
    pub announce_heading: bool,
    pub announced_sector: CompassSector,
    pub ui_nav: UiNavIntent,
    pub gait_tier: u8,
}

pub struct CedellaJoystick {
    heading_deg: f64,
    last_announced: CompassSector,
    prev_mask: u32,
    gait_tier: u8,
    ui_mode: bool,
}

impl CedellaJoystick {
    pub fn new(initial_heading_deg: f64) -> Self {
        let heading = Self::wrap_angle_deg(initial_heading_deg);
        Self {
            heading_deg: heading,
            last_announced: Self::sector_from_deg(heading),
            prev_mask: 0,
            gait_tier: 2,
            ui_mode: false,
        }
    }

    pub fn wrap_angle_deg(deg: f64) -> f64 {
        let mut w = deg % 360.0;
        if w < 0.0 {
            w += 360.0;
        }
        if w >= 360.0 {
            0.0
        } else {
            w
        }
    }

    pub fn sector_from_deg(deg: f64) -> CompassSector {
        let norm = Self::wrap_angle_deg(deg);
        let idx = (((norm + 22.5) / 45.0).floor() as i32).rem_euclid(8);
        match idx {
            0 => CompassSector::North,
            1 => CompassSector::Northeast,
            2 => CompassSector::East,
            3 => CompassSector::Southeast,
            4 => CompassSector::South,
            5 => CompassSector::Southwest,
            6 => CompassSector::West,
            _ => CompassSector::Northwest,
        }
    }

    pub fn set_ui_mode(&mut self, active: bool) {
        self.ui_mode = active;
    }

    pub fn adjust_gait(&mut self, delta: i8) {
        let next = (self.gait_tier as i16 + delta as i16).clamp(0, 5);
        self.gait_tier = next as u8;
    }

    pub fn step(&mut self, key_mask: u32, dt_sec: f64, base_speed_fps: f64) -> CedellaStepOutput {
        let rising = key_mask & !self.prev_mask;

        if self.ui_mode {
            let ui_nav = if (rising & ARROW_UP) != 0 {
                UiNavIntent::Up
            } else if (rising & ARROW_DOWN) != 0 {
                UiNavIntent::Down
            } else if (rising & ARROW_LEFT) != 0 {
                UiNavIntent::Left
            } else if (rising & ARROW_RIGHT) != 0 {
                UiNavIntent::Right
            } else {
                UiNavIntent::None
            };
            self.prev_mask = key_mask;
            return CedellaStepOutput {
                heading_deg: self.heading_deg,
                world_dx: 0.0,
                world_dy: 0.0,
                continuous_non_snapping: false,
                announce_heading: false,
                announced_sector: self.last_announced,
                ui_nav,
                gait_tier: self.gait_tier,
            };
        }

        let dt = dt_sec.clamp(0.0, 0.25);
        let speed = base_speed_fps.max(0.0);
        let mut non_snapping = false;
        let mut announce = false;

        let smooth_left = (key_mask & NUMPAD_4) != 0;
        let smooth_right = (key_mask & NUMPAD_6) != 0;
        if smooth_left != smooth_right {
            let dir = if smooth_right { 1.0 } else { -1.0 };
            self.heading_deg = Self::wrap_angle_deg(self.heading_deg + dir * SMOOTH_ROT_DEG_PER_SEC * dt);
            non_snapping = true;

            let cand = Self::sector_from_deg(self.heading_deg);
            if cand != self.last_announced {
                let center = (cand as u8 as f64) * 45.0;
                let diff = ((self.heading_deg - center + 540.0).rem_euclid(360.0) - 180.0).abs();
                if diff <= (22.5 - SECTOR_HYSTERESIS_DEG) {
                    self.last_announced = cand;
                    announce = true;
                }
            }
        }

        let snap_left = (rising & ARROW_LEFT) != 0;
        let snap_right = (rising & ARROW_RIGHT) != 0;
        if snap_left != snap_right {
            let step = if snap_right { DISCRETE_SNAP_DEG } else { -DISCRETE_SNAP_DEG };
            let snapped = ((self.heading_deg + step) / DISCRETE_SNAP_DEG).round() * DISCRETE_SNAP_DEG;
            self.heading_deg = Self::wrap_angle_deg(snapped);
            self.last_announced = Self::sector_from_deg(self.heading_deg);
            announce = true;
        }

        let mut local_fwd = 0.0;
        let mut local_right = 0.0;
        let mut cedella_move = false;

        if (key_mask & NUMPAD_8) != 0 { local_fwd += 1.0; cedella_move = true; }
        if (key_mask & NUMPAD_2) != 0 { local_fwd -= 1.0; cedella_move = true; }
        if (key_mask & NUMPAD_7) != 0 { local_fwd += 1.0; local_right -= 1.0; cedella_move = true; }
        if (key_mask & NUMPAD_9) != 0 { local_fwd += 1.0; local_right += 1.0; cedella_move = true; }
        if (key_mask & NUMPAD_1) != 0 { local_fwd -= 1.0; local_right -= 1.0; cedella_move = true; }
        if (key_mask & NUMPAD_3) != 0 { local_fwd -= 1.0; local_right += 1.0; cedella_move = true; }

        if !cedella_move {
            if (key_mask & (ARROW_UP | KEY_W)) != 0 { local_fwd += 1.0; }
            if (key_mask & (ARROW_DOWN | KEY_S)) != 0 { local_fwd -= 1.0; }
            if (key_mask & KEY_D) != 0 { local_right += 1.0; }
            if (key_mask & KEY_A) != 0 { local_right -= 1.0; }
        } else {
            non_snapping = true;
        }

        let mut world_dx = 0.0;
        let mut world_dy = 0.0;
        let mag = local_fwd.hypot(local_right);
        if mag > 1e-6 {
            let nf = local_fwd / mag;
            let nr = local_right / mag;
            let rad = self.heading_deg.to_radians();
            let dist = speed * dt;
            world_dx = (nf * rad.sin() + nr * rad.cos()) * dist;
            world_dy = (nf * -rad.cos() + nr * rad.sin()) * dist;
        }

        self.prev_mask = key_mask;
        CedellaStepOutput {
            heading_deg: self.heading_deg,
            world_dx,
            world_dy,
            continuous_non_snapping: non_snapping,
            announce_heading: announce,
            announced_sector: self.last_announced,
            ui_nav: UiNavIntent::None,
            gait_tier: self.gait_tier,
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (Rust)

pub const STARTING_LEVEL: i32 = 0;
pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const STORYBOOK_NIGHT_START_HOUR: i32 = 16;
pub const STORYBOOK_NIGHT_END_HOUR: i32 = 3;
pub const DYMOND_DAISY_ID: i32 = 2;

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum WorldArea {
    RastaManorFoyer,
    PorterManorFoyer,
    TeaRoom,
    DishwasherRoom,
    RuggedPlayField,
    SimulatedGarden,
    WandasWarpHouse,
    StorybookDecisionZone,
    StorybookCourse,
    PixelGardenGallop,
}

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum ElevatorPhase { IdleClosed, Opening, Open, Closing, Moving }

#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum StorybookTheme { White, Cream, Night }

#[derive(Copy, Clone, Debug)]
pub struct TarcistZone {
    pub center_x_ft: f64,
    pub center_y_ft: f64,
    pub width_ft: f64,
    pub depth_ft: f64,
}

impl TarcistZone {
    pub fn is_valid(&self) -> bool {
        self.width_ft.is_finite() && self.depth_ft.is_finite() &&
            (self.width_ft - SKY_RAMP_WIDTH_FT).abs() <= 1e-6 && self.depth_ft > 0.0
    }
    pub fn contains(&self, x_ft: f64, y_ft: f64) -> bool {
        if !self.is_valid() { return false; }
        let (hw, hd) = (self.width_ft * 0.5, self.depth_ft * 0.5);
        x_ft >= self.center_x_ft - hw && x_ft <= self.center_x_ft + hw &&
            y_ft >= self.center_y_ft - hd && y_ft <= self.center_y_ft + hd
    }
}

pub fn is_storybook_night_hour(hour24: i32) -> bool {
    let h = hour24.rem_euclid(24);
    h >= STORYBOOK_NIGHT_START_HOUR || h < STORYBOOK_NIGHT_END_HOUR
}

pub fn resolve_storybook_theme(hour24: i32, user_day: StorybookTheme) -> StorybookTheme {
    if is_storybook_night_hour(hour24) { StorybookTheme::Night }
    else if user_day == StorybookTheme::Cream { StorybookTheme::Cream }
    else { StorybookTheme::White }
}

pub struct PortalSession {
    pub current_level: i32,
    pub current_area: WorldArea,
    pub active_poodle_id: i32,
    pub saved_prior_poodle_id: Option<i32>,
    pub hot_water_valve_on: bool,
}

impl PortalSession {
    pub fn new(initial_poodle_id: i32) -> Self {
        Self {
            current_level: STARTING_LEVEL,
            current_area: WorldArea::RastaManorFoyer,
            active_poodle_id: initial_poodle_id,
            saved_prior_poodle_id: None,
            hot_water_valve_on: true,
        }
    }

    pub fn transition_area(&mut self, target: WorldArea) {
        let prev = self.current_area;
        match target {
            WorldArea::StorybookDecisionZone => {
                self.current_area = target;
            }
            WorldArea::StorybookCourse => {
                if self.saved_prior_poodle_id.is_none() && self.active_poodle_id != DYMOND_DAISY_ID {
                    self.saved_prior_poodle_id = Some(self.active_poodle_id);
                    self.active_poodle_id = DYMOND_DAISY_ID;
                }
                self.current_area = target;
            }
            WorldArea::WandasWarpHouse if matches!(prev, WorldArea::StorybookCourse | WorldArea::StorybookDecisionZone) => {
                if let Some(prior) = self.saved_prior_poodle_id.take() {
                    self.active_poodle_id = prior;
                }
                self.current_area = target;
            }
            _ => { self.current_area = target; }
        }
    }
}

pub struct LobbyElevator {
    pub current_floor: i32,
    pub target_floor: i32,
    pub min_floor: i32,
    pub max_floor: i32,
    pub phase: ElevatorPhase,
    pub door_open_ratio: f64,
    pub beep_triggered: bool,
    pub hum_active: bool,
    progress: f64,
    timer: f64,
}

impl LobbyElevator {
    pub fn new(start: i32, min_f: i32, max_f: i32) -> Self {
        let (lo, hi) = (min_f.min(max_f), min_f.max(max_f));
        let cur = start.clamp(lo, hi);
        Self {
            current_floor: cur, target_floor: cur, min_floor: lo, max_floor: hi,
            phase: ElevatorPhase::IdleClosed, door_open_ratio: 0.0,
            beep_triggered: false, hum_active: false, progress: 0.0, timer: 0.0,
        }
    }

    pub fn request_floor(&mut self, target: i32) -> bool {
        if target < self.min_floor || target > self.max_floor { return false; }
        self.target_floor = target;
        if target == self.current_floor {
            if matches!(self.phase, ElevatorPhase::IdleClosed | ElevatorPhase::Closing) {
                self.phase = ElevatorPhase::Opening;
            }
        } else if self.phase == ElevatorPhase::IdleClosed {
            self.phase = ElevatorPhase::Moving; self.progress = 0.0; self.hum_active = true;
        } else if matches!(self.phase, ElevatorPhase::Open | ElevatorPhase::Opening) {
            self.phase = ElevatorPhase::Closing;
        }
        true
    }

    pub fn step(&mut self, dt_sec: f64) {
        if !dt_sec.is_finite() || dt_sec <= 0.0 { return; }
        let dt = dt_sec.clamp(0.0, 0.25);
        self.beep_triggered = false;
        match self.phase {
            ElevatorPhase::Opening => {
                self.door_open_ratio += dt * 0.85;
                if self.door_open_ratio >= 1.0 {
                    self.door_open_ratio = 1.0; self.phase = ElevatorPhase::Open;
                    self.timer = 0.0; self.beep_triggered = true;
                }
            }
            ElevatorPhase::Open => {
                self.timer += dt;
                if self.timer >= 3.5 || self.target_floor != self.current_floor { self.phase = ElevatorPhase::Closing; }
            }
            ElevatorPhase::Closing => {
                self.door_open_ratio -= dt * 0.85;
                if self.door_open_ratio <= 0.0 {
                    self.door_open_ratio = 0.0;
                    if self.target_floor != self.current_floor {
                        self.phase = ElevatorPhase::Moving; self.progress = 0.0; self.hum_active = true;
                    } else { self.phase = ElevatorPhase::IdleClosed; self.hum_active = false; }
                }
            }
            ElevatorPhase::Moving => {
                self.hum_active = true;
                self.progress += dt * 0.50;
                if self.progress >= 1.0 {
                    self.progress -= 1.0;
                    self.current_floor += if self.target_floor > self.current_floor { 1 } else { -1 };
                    self.beep_triggered = true;
                    if self.current_floor == self.target_floor {
                        self.progress = 0.0; self.hum_active = false; self.phase = ElevatorPhase::Opening;
                    }
                }
            }
            ElevatorPhase::IdleClosed => { self.hum_active = false; }
        }
    }
}

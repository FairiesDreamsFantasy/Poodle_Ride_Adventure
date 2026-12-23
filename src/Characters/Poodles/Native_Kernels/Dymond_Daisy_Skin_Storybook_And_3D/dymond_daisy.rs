// SPDX-License-Identifier: GPL-3.0-or-later

pub const DYMOND_YELLOW_UNDERTONE_WEIGHT: f64 = 0.1000;
pub const DYMOND_PETTING_GAIN: f64 = 1.040;
pub const DYMOND_WARM_BARK_HZ: f64 = 590.0;
pub const DYMOND_POODLE_ID: u32 = 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StorybookZone {
    WandasWarpHouse,
    DecisionZone,
    StorybookCourse,
}

#[derive(Debug, Clone, Copy)]
pub struct DymondState {
    pub current_poodle_id: u32,
    pub saved_prior_poodle_id: u32,
    pub auto_switched: bool,
    pub zone: StorybookZone,
    pub poodle_y_offset: f64,
    pub head_y_offset: f64,
}

fn srgb_to_linear(c: f64) -> f64 {
    let x = c.clamp(0.0, 1.0);
    if x <= 0.04045 { x / 12.92 } else { ((x + 0.055) / 1.055).powf(2.4) }
}

fn linear_to_srgb(l: f64) -> f64 {
    let x = l.clamp(0.0, 1.0);
    if x <= 0.0031308 { 12.92 * x } else { 1.055 * x.powf(1.0 / 2.4) - 0.055 }
}

pub fn blend_peach_yellow_undertone(r: f64, g: f64, b: f64) -> (f64, f64, f64) {
    let w = DYMOND_YELLOW_UNDERTONE_WEIGHT;
    let yr = srgb_to_linear(248.0 / 255.0);
    let yg = srgb_to_linear(224.0 / 255.0);
    let yb = srgb_to_linear(140.0 / 255.0);
    (
        linear_to_srgb((1.0 - w) * srgb_to_linear(r) + w * yr),
        linear_to_srgb((1.0 - w) * srgb_to_linear(g) + w * yg),
        linear_to_srgb((1.0 - w) * srgb_to_linear(b) + w * yb),
    )
}

impl DymondState {
    pub fn new(initial_poodle_id: u32) -> Self {
        Self {
            current_poodle_id: initial_poodle_id,
            saved_prior_poodle_id: initial_poodle_id,
            auto_switched: false,
            zone: StorybookZone::WandasWarpHouse,
            poodle_y_offset: 0.0,
            head_y_offset: 0.0,
        }
    }

    pub fn transition(&mut self, target: StorybookZone) {
        match target {
            StorybookZone::DecisionZone => {
                self.zone = StorybookZone::DecisionZone;
            }
            StorybookZone::StorybookCourse => {
                if !self.auto_switched && self.current_poodle_id != DYMOND_POODLE_ID {
                    self.saved_prior_poodle_id = self.current_poodle_id;
                    self.current_poodle_id = DYMOND_POODLE_ID;
                    self.auto_switched = true;
                }
                self.zone = StorybookZone::StorybookCourse;
            }
            StorybookZone::WandasWarpHouse => {
                if self.auto_switched {
                    self.current_poodle_id = self.saved_prior_poodle_id;
                    self.auto_switched = false;
                }
                self.zone = StorybookZone::WandasWarpHouse;
            }
        }
    }
}

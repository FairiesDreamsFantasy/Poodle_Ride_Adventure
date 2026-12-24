// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Gamepad Physics Safe Kernel (Rust)

#![allow(dead_code)]

pub const TRIGGER_PRESS_THRESH: f32 = 0.45;
pub const TRIGGER_RELEASE_THRESH: f32 = 0.25;
pub const MAX_HAPTIC_INTENSITY: f32 = 0.85;
pub const MAX_HAPTIC_DURATION_MS: f32 = 450.0;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum GamepadVendor {
    Xbox = 0,
    Nintendo = 1,
    PlayStation = 2,
    GenericHid = 3,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum ButtonAResolution {
    Idle = 0,
    Jump = 1,
    Interact = 2,
    UiConfirm = 3,
}

#[derive(Copy, Clone, Debug)]
pub struct StickConfig {
    pub inner_deadzone: f32,
    pub outer_saturation: f32,
    pub cubic_blend: f32,
}

impl Default for StickConfig {
    fn default() -> Self {
        Self {
            inner_deadzone: 0.14,
            outer_saturation: 0.94,
            cubic_blend: 0.45,
        }
    }
}

#[derive(Copy, Clone, Debug, Default)]
pub struct ShapedStick {
    pub x: f32,
    pub y: f32,
    pub magnitude: f32,
    pub angle_rad: f32,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct HapticCommand {
    pub low_freq: f32,
    pub high_freq: f32,
    pub duration_ms: f32,
    pub throttled: bool,
}

pub struct GamepadPhysics {
    vendor: GamepadVendor,
    left_engaged: bool,
    left_filtered: f32,
    right_engaged: bool,
    right_filtered: f32,
    prev_a_pressed: bool,
    thermal_load: f32,
}

impl GamepadPhysics {
    pub fn new(vendor: GamepadVendor) -> Self {
        Self {
            vendor,
            left_engaged: false,
            left_filtered: 0.0,
            right_engaged: false,
            right_filtered: 0.0,
            prev_a_pressed: false,
            thermal_load: 0.0,
        }
    }

    pub fn shape_stick(raw_x: f32, raw_y: f32, cfg: StickConfig) -> ShapedStick {
        let inner = cfg.inner_deadzone.clamp(0.0, 0.5);
        let outer = cfg.outer_saturation.clamp(inner + 0.05, 1.0);
        let blend = cfg.cubic_blend.clamp(0.0, 1.0);

        let rx = raw_x.clamp(-1.0, 1.0);
        let ry = raw_y.clamp(-1.0, 1.0);
        let mag = rx.hypot(ry);

        if mag <= inner || mag < 1e-6 {
            return ShapedStick::default();
        }

        let norm = ((mag - inner) / (outer - inner)).clamp(0.0, 1.0);
        let shaped = (1.0 - blend) * norm + blend * norm * norm * norm;
        let inv = 1.0 / mag;
        let x = rx * inv * shaped;
        let y = ry * inv * shaped;

        ShapedStick {
            x,
            y,
            magnitude: shaped,
            angle_rad: y.atan2(x),
        }
    }

    pub fn extract_primary_a(vendor: GamepadVendor, raw_mask: u32) -> bool {
        if vendor == GamepadVendor::Nintendo {
            ((raw_mask & (1 << 1)) != 0) || ((raw_mask & (1 << 0)) != 0)
        } else {
            (raw_mask & (1 << 0)) != 0
        }
    }

    fn update_trigger(engaged: &mut bool, filtered: &mut f32, raw: f32, alpha: f32) -> bool {
        let clamped = raw.clamp(0.0, 1.0);
        let a = alpha.clamp(0.05, 1.0);
        *filtered += a * (clamped - *filtered);
        if !*engaged && *filtered >= TRIGGER_PRESS_THRESH {
            *engaged = true;
        } else if *engaged && *filtered <= TRIGGER_RELEASE_THRESH {
            *engaged = false;
        }
        *engaged
    }

    pub fn update_left_trigger(&mut self, raw: f32, alpha: f32) -> bool {
        Self::update_trigger(&mut self.left_engaged, &mut self.left_filtered, raw, alpha)
    }

    pub fn update_right_trigger(&mut self, raw: f32, alpha: f32) -> bool {
        Self::update_trigger(&mut self.right_engaged, &mut self.right_filtered, raw, alpha)
    }

    pub fn resolve_button_a(
        &mut self,
        raw_mask: u32,
        ui_modal_active: bool,
        interactable_in_range: bool,
        grounded: bool,
    ) -> ButtonAResolution {
        let curr = Self::extract_primary_a(self.vendor, raw_mask);
        let rising = curr && !self.prev_a_pressed;
        self.prev_a_pressed = curr;

        if !rising {
            return ButtonAResolution::Idle;
        }
        if ui_modal_active {
            return ButtonAResolution::UiConfirm;
        }
        if interactable_in_range {
            return ButtonAResolution::Interact;
        }
        if grounded {
            ButtonAResolution::Jump
        } else {
            ButtonAResolution::Idle
        }
    }

    pub fn shape_haptics(
        &mut self,
        requested_low: f32,
        requested_high: f32,
        requested_duration_ms: f32,
        dt_sec: f32,
    ) -> HapticCommand {
        let dt = dt_sec.clamp(0.0, 1.0);
        self.thermal_load *= (-dt / 2.5).exp();

        let mut low = requested_low.clamp(0.0, MAX_HAPTIC_INTENSITY);
        let mut high = requested_high.clamp(0.0, MAX_HAPTIC_INTENSITY);
        let dur = requested_duration_ms.clamp(0.0, MAX_HAPTIC_DURATION_MS);

        let mut throttled = false;
        if self.thermal_load > 0.75 {
            let scale = (1.0 - (self.thermal_load - 0.75) * 2.5).clamp(0.2, 1.0);
            low *= scale;
            high *= scale;
            throttled = true;
        }

        let energy = 0.5 * (low + high) * (dur / 1000.0);
        self.thermal_load = (self.thermal_load + energy).clamp(0.0, 1.2);

        HapticCommand {
            low_freq: low,
            high_freq: high,
            duration_ms: dur,
            throttled,
        }
    }
}

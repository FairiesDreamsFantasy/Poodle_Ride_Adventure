// SPDX-License-Identifier: GPL-3.0-or-later
//! cedella_input_kinematics.rs — Rust Cedella emulated joystick & dual-action controller

pub const SMOOTH_ROT_DEG_PER_SEC: f64 = 180.0;
pub const DISCRETE_SNAP_DEG: f64 = 45.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum InputContext {
    Gameplay,
    StorybookUi,
    InventoryUi,
    ModalUi,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PadAAction {
    None,
    Jump,
    Interact,
    UiConfirm,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum UiNavCommand {
    None,
    Up,
    Down,
    Left,
    Right,
}

#[derive(Debug, Clone, Copy)]
pub struct CedellaState {
    pub heading_deg: f64,
    pub last_sector: i32,
    pub keyboard_connected: bool,
    pub gamepad_connected: bool,
    pub context: InputContext,
}

impl CedellaState {
    pub fn new(initial_heading_deg: f64) -> Self {
        let h = wrap_deg(initial_heading_deg);
        Self {
            heading_deg: h,
            last_sector: sector_from_deg(h),
            keyboard_connected: false,
            gamepad_connected: false,
            context: InputContext::Gameplay,
        }
    }

    pub fn touch_deck_visible(&self) -> bool {
        !self.keyboard_connected && !self.gamepad_connected
    }
}

pub fn wrap_deg(deg: f64) -> f64 {
    let r = deg % 360.0;
    if r < 0.0 { r + 360.0 } else { r }
}

pub fn sector_from_deg(deg: f64) -> i32 {
    (((wrap_deg(deg) + 22.5) / 45.0).floor() as i32) % 8
}

pub fn apply_radial_deadzone(raw_x: f64, raw_y: f64, deadzone: f64) -> (f64, f64) {
    let dz = if deadzone > 0.0 && deadzone < 0.95 { deadzone } else { 0.15 };
    let mag = raw_x.hypot(raw_y);
    if mag <= dz {
        return (0.0, 0.0);
    }
    let clamped = mag.min(1.0);
    let scaled = (clamped - dz) / (1.0 - dz);
    ((raw_x / mag) * scaled, (raw_y / mag) * scaled)
}

pub fn resolve_pad_a(ctx: InputContext, pressed_edge: bool, near_interactable: bool) -> PadAAction {
    if !pressed_edge {
        return PadAAction::None;
    }
    if ctx != InputContext::Gameplay {
        return PadAAction::UiConfirm;
    }
    if near_interactable { PadAAction::Interact } else { PadAAction::Jump }
}

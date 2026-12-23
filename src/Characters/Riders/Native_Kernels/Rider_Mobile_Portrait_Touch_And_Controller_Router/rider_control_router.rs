// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum InputFormFactor {
    Desktop = 0,
    PhonePortrait = 1,
    TabletPortrait = 2,
}

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum UiScreenContext {
    PlayArea = 0,
    RiderSelect = 1,
    PoodleSelect = 2,
    StorybookOrInventory = 3,
}

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ControllerAction {
    None = 0,
    Jump = 1,
    Interact = 2,
    UiNavigate = 3,
    CedellaSmoothMove = 4,
    DiscreteArrowStep = 5,
}

#[derive(Clone, Copy, Debug)]
pub struct ControlRouterInput {
    pub form_factor: InputFormFactor,
    pub screen_context: UiScreenContext,
    pub keyboard_connected: bool,
    pub controller_connected: bool,
    pub a_button_pressed: bool,
    pub interactable_in_range: bool,
    pub arrow_key_pressed: bool,
    pub cedella_numpad_active: bool,
    pub numpad_turn_axis: f64,
    pub delta_sec: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct ControlRouterOutput {
    pub primary_action: ControllerAction,
    pub touch_controls_visible: bool,
    pub touch_commands_modal_available: bool,
    pub arrow_moves_character: bool,
    pub bypass_grid_snapping: bool,
    pub smooth_yaw_delta_deg: f64,
}

pub fn route_input(input: &ControlRouterInput) -> ControlRouterOutput {
    let is_mobile = matches!(
        input.form_factor,
        InputFormFactor::PhonePortrait | InputFormFactor::TabletPortrait
    );
    let touch_vis = is_mobile && !(input.keyboard_connected || input.controller_connected);
    let in_play = input.screen_context == UiScreenContext::PlayArea;
    let in_ui_overlay = input.screen_context == UiScreenContext::StorybookOrInventory;

    let mut primary_action = ControllerAction::None;
    let mut arrow_moves = false;
    let mut bypass_snap = false;
    let mut yaw_delta = 0.0;

    if input.a_button_pressed {
        primary_action = if in_play {
            if input.interactable_in_range {
                ControllerAction::Interact
            } else {
                ControllerAction::Jump
            }
        } else {
            ControllerAction::UiNavigate
        };
    } else if input.cedella_numpad_active && in_play {
        primary_action = ControllerAction::CedellaSmoothMove;
        bypass_snap = true;
        let dt = input.delta_sec.clamp(0.0, 0.25);
        let axis = input.numpad_turn_axis.clamp(-1.0, 1.0);
        yaw_delta = axis * 180.0 * dt;
    } else if input.arrow_key_pressed {
        if in_ui_overlay || !in_play {
            primary_action = ControllerAction::UiNavigate;
            arrow_moves = false;
        } else {
            primary_action = ControllerAction::DiscreteArrowStep;
            arrow_moves = true;
        }
    }

    ControlRouterOutput {
        primary_action,
        touch_controls_visible: touch_vis,
        touch_commands_modal_available: is_mobile,
        arrow_moves_character: arrow_moves,
        bypass_grid_snapping: bypass_snap,
        smooth_yaw_delta_deg: yaw_delta,
    }
}

pub fn should_announce_45deg(prev_yaw_deg: f64, next_yaw_deg: f64) -> bool {
    let wrap = |d: f64| -> f64 { d.rem_euclid(360.0) };
    let prev_sector = (wrap(prev_yaw_deg) / 45.0).floor() as i32;
    let next_sector = (wrap(next_yaw_deg) / 45.0).floor() as i32;
    prev_sector != next_sector
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Multi-Touch Tracker Safe Kernel (Rust)

#![allow(dead_code)]

pub const MAX_POINTERS: usize = 10;
pub const MAX_BUTTONS: usize = 16;
pub const PALM_REJECT_RADIUS_PX: f32 = 42.0;
pub const VELOCITY_ALPHA: f32 = 0.35;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum TouchZoneRole {
    None = 0,
    Thumbstick = 1,
    ActionButton = 2,
    DeckToggle = 3,
    PauseButton = 4,
}

#[derive(Copy, Clone, Debug)]
pub struct TouchButtonRect {
    pub action_id: u16,
    pub role: TouchZoneRole,
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
    pub requires_expanded: bool,
}

impl Default for TouchButtonRect {
    fn default() -> Self {
        Self {
            action_id: 0,
            role: TouchZoneRole::None,
            x: 0.0,
            y: 0.0,
            width: 0.0,
            height: 0.0,
            requires_expanded: false,
        }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct ThumbstickZone {
    pub center_x: f32,
    pub center_y: f32,
    pub outer_radius_px: f32,
    pub inner_deadzone_px: f32,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct TouchDeckFrame {
    pub stick_x: f32,
    pub stick_y: f32,
    pub stick_magnitude: f32,
    pub active_button_mask: u32,
    pub active_finger_count: u8,
    pub suppressed_by_hardware: bool,
}

#[derive(Copy, Clone, Debug)]
struct TouchSlot {
    active: bool,
    palm_rejected: bool,
    pointer_id: i32,
    curr_x: f32,
    curr_y: f32,
    vel_x: f32,
    vel_y: f32,
    last_ts_ms: f64,
    role: TouchZoneRole,
    action_id: u16,
}

impl Default for TouchSlot {
    fn default() -> Self {
        Self {
            active: false,
            palm_rejected: false,
            pointer_id: 0,
            curr_x: 0.0,
            curr_y: 0.0,
            vel_x: 0.0,
            vel_y: 0.0,
            last_ts_ms: 0.0,
            role: TouchZoneRole::None,
            action_id: 0,
        }
    }
}

pub struct TouchTracker {
    slots: [TouchSlot; MAX_POINTERS],
    buttons: [TouchButtonRect; MAX_BUTTONS],
    button_count: usize,
    stick: ThumbstickZone,
    deck_expanded: bool,
    hardware_connected: bool,
}

impl TouchTracker {
    pub fn new(mut stick: ThumbstickZone) -> Self {
        stick.outer_radius_px = stick.outer_radius_px.max(16.0);
        stick.inner_deadzone_px = stick.inner_deadzone_px.clamp(0.0, stick.outer_radius_px - 4.0);
        Self {
            slots: [TouchSlot::default(); MAX_POINTERS],
            buttons: [TouchButtonRect::default(); MAX_BUTTONS],
            button_count: 0,
            stick,
            deck_expanded: false,
            hardware_connected: false,
        }
    }

    pub fn set_hardware_connected(&mut self, connected: bool) {
        self.hardware_connected = connected;
        if connected {
            self.slots = [TouchSlot::default(); MAX_POINTERS];
        }
    }

    pub fn set_deck_expanded(&mut self, expanded: bool) {
        self.deck_expanded = expanded;
    }

    pub fn register_button(&mut self, btn: TouchButtonRect) -> bool {
        if self.button_count >= MAX_BUTTONS {
            return false;
        }
        self.buttons[self.button_count] = btn;
        self.button_count += 1;
        true
    }

    pub fn pointer_down(
        &mut self,
        pointer_id: i32,
        x: f32,
        y: f32,
        radius_px: f32,
        ts_ms: f64,
    ) -> bool {
        if self.hardware_connected {
            return false;
        }
        let idx = self
            .slots
            .iter()
            .position(|s| s.active && s.pointer_id == pointer_id)
            .or_else(|| self.slots.iter().position(|s| !s.active));
        let Some(slot_idx) = idx else {
            return false;
        };

        let palm = radius_px > PALM_REJECT_RADIUS_PX;
        let mut slot = TouchSlot {
            active: true,
            palm_rejected: palm,
            pointer_id,
            curr_x: x,
            curr_y: y,
            vel_x: 0.0,
            vel_y: 0.0,
            last_ts_ms: ts_ms,
            role: TouchZoneRole::None,
            action_id: 0,
        };

        if !palm {
            let dx = x - self.stick.center_x;
            let dy = y - self.stick.center_y;
            let hit_r = self.stick.outer_radius_px * 1.25;
            if (dx * dx + dy * dy) <= (hit_r * hit_r) {
                slot.role = TouchZoneRole::Thumbstick;
            } else {
                for btn in &self.buttons[..self.button_count] {
                    if btn.requires_expanded && !self.deck_expanded {
                        continue;
                    }
                    if x >= btn.x
                        && x <= (btn.x + btn.width)
                        && y >= btn.y
                        && y <= (btn.y + btn.height)
                    {
                        slot.role = btn.role;
                        slot.action_id = btn.action_id;
                        break;
                    }
                }
            }
        }

        self.slots[slot_idx] = slot;
        true
    }

    pub fn pointer_move(
        &mut self,
        pointer_id: i32,
        x: f32,
        y: f32,
        radius_px: f32,
        ts_ms: f64,
    ) -> bool {
        if self.hardware_connected {
            return false;
        }
        let Some(slot) = self
            .slots
            .iter_mut()
            .find(|s| s.active && s.pointer_id == pointer_id)
        else {
            return false;
        };
        let dt_ms = ts_ms - slot.last_ts_ms;
        if dt_ms > 0.5 {
            let dt_sec = (dt_ms / 1000.0) as f32;
            let vx = (x - slot.curr_x) / dt_sec;
            let vy = (y - slot.curr_y) / dt_sec;
            slot.vel_x += VELOCITY_ALPHA * (vx - slot.vel_x);
            slot.vel_y += VELOCITY_ALPHA * (vy - slot.vel_y);
        }
        slot.curr_x = x;
        slot.curr_y = y;
        slot.last_ts_ms = ts_ms;
        if radius_px > PALM_REJECT_RADIUS_PX {
            slot.palm_rejected = true;
        }
        true
    }

    pub fn pointer_up(&mut self, pointer_id: i32) -> bool {
        let Some(slot) = self
            .slots
            .iter_mut()
            .find(|s| s.active && s.pointer_id == pointer_id)
        else {
            return false;
        };
        *slot = TouchSlot::default();
        true
    }

    pub fn evaluate(&self) -> TouchDeckFrame {
        if self.hardware_connected {
            return TouchDeckFrame {
                suppressed_by_hardware: true,
                ..Default::default()
            };
        }
        let mut frame = TouchDeckFrame::default();
        let span = (self.stick.outer_radius_px - self.stick.inner_deadzone_px).max(1.0);
        for slot in &self.slots {
            if !slot.active || slot.palm_rejected {
                continue;
            }
            frame.active_finger_count += 1;
            if slot.role == TouchZoneRole::Thumbstick {
                let dx = slot.curr_x - self.stick.center_x;
                let dy = slot.curr_y - self.stick.center_y;
                let dist = dx.hypot(dy);
                if dist > self.stick.inner_deadzone_px && dist > 1e-5 {
                    let norm = ((dist - self.stick.inner_deadzone_px) / span).clamp(0.0, 1.0);
                    frame.stick_x = (dx / dist) * norm;
                    frame.stick_y = (dy / dist) * norm;
                    frame.stick_magnitude = norm;
                }
            } else if slot.role != TouchZoneRole::None && slot.action_id < 32 {
                frame.active_button_mask |= 1u32 << slot.action_id;
            }
        }
        frame
    }
}

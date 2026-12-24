// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Unified Input Arbiter Safe Kernel (Rust)
// Memory-safe, no-std compatible fixed-capacity ring buffer and modality state machine.

#![allow(dead_code)]

pub const RING_CAPACITY: usize = 64;
pub const RING_MASK: usize = RING_CAPACITY - 1;
pub const MAX_ACTION_SLOTS: usize = 32;
pub const HARDWARE_HYSTERESIS_MS: f64 = 250.0;
pub const FIXED_STEP_MS: f64 = 1000.0 / 60.0;

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum InputModality {
    None = 0,
    Keyboard = 1,
    Gamepad = 2,
    Touchscreen = 3,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum UiContext {
    Gameplay = 0,
    Storybook = 1,
    Inventory = 2,
    Modal = 3,
    Paused = 4,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct InputEvent {
    pub timestamp_us: u64,
    pub sequence_id: u32,
    pub action_id: u16,
    pub modality: u8,
    pub pressed: bool,
    pub analog_value: f32,
    pub axis_x: f32,
    pub axis_y: f32,
}

#[derive(Copy, Clone, Debug)]
pub struct ActionFrame {
    pub held_mask: u32,
    pub pressed_edge_mask: u32,
    pub released_edge_mask: u32,
    pub move_x: f32,
    pub move_y: f32,
    pub turn_rate_norm: f32,
    pub touch_controls_visible: bool,
    pub movement_allowed: bool,
    pub active_modality: InputModality,
    pub tick: u64,
}

pub struct InputArbiter {
    ring: [InputEvent; RING_CAPACITY],
    head: usize,
    tail: usize,
    dropped: u32,
    touch_capable: bool,
    keyboard_connected: bool,
    gamepad_connected: bool,
    touch_deck_visible: bool,
    touch_deck_expanded: bool,
    last_hardware_ms: f64,
    active_modality: InputModality,
    ui_context: UiContext,
    prev_held_mask: u32,
    curr_held_mask: u32,
    analog: [f32; MAX_ACTION_SLOTS],
    axis_x: f32,
    axis_y: f32,
    accumulator_ms: f64,
    tick: u64,
}

impl InputArbiter {
    pub fn new(touch_capable: bool) -> Self {
        Self {
            ring: [InputEvent::default(); RING_CAPACITY],
            head: 0,
            tail: 0,
            dropped: 0,
            touch_capable,
            keyboard_connected: false,
            gamepad_connected: false,
            touch_deck_visible: touch_capable,
            touch_deck_expanded: false,
            last_hardware_ms: -10_000.0,
            active_modality: if touch_capable {
                InputModality::Touchscreen
            } else {
                InputModality::Keyboard
            },
            ui_context: UiContext::Gameplay,
            prev_held_mask: 0,
            curr_held_mask: 0,
            analog: [0.0; MAX_ACTION_SLOTS],
            axis_x: 0.0,
            axis_y: 0.0,
            accumulator_ms: 0.0,
            tick: 0,
        }
    }

    pub fn set_hardware_presence(
        &mut self,
        keyboard_connected: bool,
        gamepad_connected: bool,
        now_ms: f64,
    ) {
        let had_hw = self.keyboard_connected || self.gamepad_connected;
        let has_hw = keyboard_connected || gamepad_connected;
        self.keyboard_connected = keyboard_connected;
        self.gamepad_connected = gamepad_connected;

        if has_hw {
            self.touch_deck_visible = false;
            self.last_hardware_ms = now_ms;
            self.active_modality = if gamepad_connected {
                InputModality::Gamepad
            } else {
                InputModality::Keyboard
            };
        } else if had_hw && self.touch_capable {
            self.touch_deck_visible = true;
            self.active_modality = InputModality::Touchscreen;
        }
    }

    pub fn set_ui_context(&mut self, context: UiContext) {
        self.ui_context = context;
        if context != UiContext::Gameplay {
            for slot in 0..6 {
                self.curr_held_mask &= !(1u32 << slot);
                self.analog[slot] = 0.0;
            }
            self.axis_x = 0.0;
            self.axis_y = 0.0;
        }
    }

    pub fn toggle_touch_deck_expanded(&mut self) {
        self.touch_deck_expanded = !self.touch_deck_expanded;
    }

    pub fn enqueue(&mut self, evt: InputEvent) -> bool {
        if self.head.wrapping_sub(self.tail) >= RING_CAPACITY {
            self.dropped = self.dropped.saturating_add(1);
            return false;
        }
        self.ring[self.head & RING_MASK] = evt;
        self.head = self.head.wrapping_add(1);
        true
    }

    pub fn should_show_touch_controls(&self, now_ms: f64) -> bool {
        if !self.touch_capable || self.keyboard_connected || self.gamepad_connected {
            return false;
        }
        if (now_ms - self.last_hardware_ms) < HARDWARE_HYSTERESIS_MS {
            return false;
        }
        self.touch_deck_visible
    }

    pub fn step(&mut self, delta_ms: f64, now_ms: f64) -> ActionFrame {
        while self.tail != self.head {
            let evt = self.ring[self.tail & RING_MASK];
            self.tail = self.tail.wrapping_add(1);
            self.apply_event(evt, now_ms);
        }

        self.accumulator_ms += delta_ms.clamp(0.0, 200.0);
        let mut steps = 0u32;
        while self.accumulator_ms >= FIXED_STEP_MS && steps < 8 {
            self.accumulator_ms -= FIXED_STEP_MS;
            self.tick += 1;
            steps += 1;
        }

        let prev = self.prev_held_mask;
        let curr = self.curr_held_mask;
        let allow_move = self.ui_context == UiContext::Gameplay;

        let (move_x, move_y, turn_rate_norm) = if allow_move {
            let fwd = self.analog[0] - self.analog[1];
            let strafe = self.analog[5] - self.analog[4];
            let mut vx = strafe + self.axis_x;
            let mut vy = fwd + self.axis_y;
            let mag = (vx * vx + vy * vy).sqrt();
            if mag > 1.0 {
                vx /= mag;
                vy /= mag;
            }
            let turn = (self.analog[3] - self.analog[2]).clamp(-1.0, 1.0);
            (vx, vy, turn)
        } else {
            (0.0, 0.0, 0.0)
        };

        self.prev_held_mask = curr;
        ActionFrame {
            held_mask: curr,
            pressed_edge_mask: curr & !prev,
            released_edge_mask: !curr & prev,
            move_x,
            move_y,
            turn_rate_norm,
            touch_controls_visible: self.should_show_touch_controls(now_ms),
            movement_allowed: allow_move,
            active_modality: self.active_modality,
            tick: self.tick,
        }
    }

    fn apply_event(&mut self, evt: InputEvent, now_ms: f64) {
        match evt.modality {
            1 => {
                self.last_hardware_ms = now_ms;
                self.touch_deck_visible = false;
                self.active_modality = InputModality::Keyboard;
            }
            2 => {
                self.last_hardware_ms = now_ms;
                self.touch_deck_visible = false;
                self.active_modality = InputModality::Gamepad;
            }
            3 => {
                if !self.keyboard_connected
                    && !self.gamepad_connected
                    && (now_ms - self.last_hardware_ms) >= HARDWARE_HYSTERESIS_MS
                {
                    self.touch_deck_visible = true;
                    self.active_modality = InputModality::Touchscreen;
                }
            }
            _ => {}
        }

        let slot = evt.action_id as usize;
        let blocked = self.ui_context != UiContext::Gameplay && slot <= 5;
        if slot < MAX_ACTION_SLOTS && !blocked {
            let bit = 1u32 << slot;
            if evt.pressed {
                self.curr_held_mask |= bit;
                let lvl = if evt.analog_value > 0.0 {
                    evt.analog_value
                } else {
                    1.0
                };
                self.analog[slot] = lvl.clamp(0.0, 1.0);
            } else {
                self.curr_held_mask &= !bit;
                self.analog[slot] = 0.0;
            }
        }

        if self.ui_context == UiContext::Gameplay {
            self.axis_x = evt.axis_x.clamp(-1.0, 1.0);
            self.axis_y = evt.axis_y.clamp(-1.0, 1.0);
        }
    }
}

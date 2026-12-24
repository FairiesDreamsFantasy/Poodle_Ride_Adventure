// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (Rust)

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum LayerKind {
    Gameplay = 0,
    HudToolbar = 1,
    Inventory = 2,
    Storybook = 3,
    PoodleSelect = 4,
    RiderSelect = 5,
    TouchCommands = 6,
    PauseMenu = 7,
    AdInterstitial = 8,
    CriticalAlert = 9,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum KeyKind {
    ArrowUp = 1,
    ArrowDown = 2,
    ArrowLeft = 3,
    ArrowRight = 4,
    Tab = 5,
    ShiftTab = 6,
    Enter = 7,
    Space = 8,
    Escape = 9,
    NumpadJoystick = 10,
    GamepadA = 11,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum InputRoute {
    Blocked = 0,
    GameplayMove = 1,
    GameplayJump = 2,
    UiNavigate = 3,
    UiActivate = 4,
    UiDismiss = 5,
    FocusCycle = 6,
}

#[derive(Debug, Clone, Copy)]
pub struct FocusNode {
    pub node_id: u32,
    pub tab_index: i32,
    pub enabled: bool,
    pub visible: bool,
    pub aria_hidden: bool,
    pub is_hud_control: bool,
    pub rect_x: f64,
    pub rect_y: f64,
    pub rect_w: f64,
    pub rect_h: f64,
}

impl FocusNode {
    pub fn is_focusable(&self) -> bool {
        self.enabled
            && self.visible
            && !self.aria_hidden
            && self.tab_index >= 0
            && self.rect_w > 0.0
            && self.rect_h > 0.0
    }

    pub fn center(&self) -> (f64, f64) {
        (self.rect_x + 0.5 * self.rect_w, self.rect_y + 0.5 * self.rect_h)
    }
}

#[derive(Debug, Clone, Copy)]
pub struct ModalFrame {
    pub modal_id: u32,
    pub kind: LayerKind,
    pub restore_node_id: u32,
    pub active_node_id: u32,
    pub trap_focus: bool,
    pub allow_escape_dismiss: bool,
    pub blocks_gameplay_arrows: bool,
    pub blocks_cedella_numpad: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct DispatchDecision {
    pub route: InputRoute,
    pub target_modal_id: u32,
    pub next_focus_node_id: u32,
    pub poodle_movement_allowed: bool,
    pub cedella_joystick_allowed: bool,
    pub hud_above_canvas_valid: bool,
    pub confidence_score: f64,
}

pub const INVALID_NODE_ID: u32 = u32::MAX;
pub const MAX_STACK_DEPTH: usize = 16;

pub struct ModalFocusArbiter {
    frames: Vec<ModalFrame>,
    gameplay_focus_id: u32,
    transitions: u64,
}

impl ModalFocusArbiter {
    pub fn new(gameplay_focus_id: u32) -> Self {
        Self {
            frames: Vec::with_capacity(MAX_STACK_DEPTH),
            gameplay_focus_id,
            transitions: 0,
        }
    }

    pub fn layer_priority(kind: LayerKind) -> i32 {
        match kind {
            LayerKind::Gameplay => 0,
            LayerKind::HudToolbar => 10,
            LayerKind::Inventory => 30,
            LayerKind::Storybook => 35,
            LayerKind::PoodleSelect => 40,
            LayerKind::RiderSelect => 45,
            LayerKind::TouchCommands => 50,
            LayerKind::PauseMenu => 60,
            LayerKind::AdInterstitial => 80,
            LayerKind::CriticalAlert => 100,
        }
    }

    pub fn is_ui_mode_layer(kind: LayerKind) -> bool {
        kind != LayerKind::Gameplay
    }

    pub fn verify_hud_above_canvas(nodes: &[FocusNode], canvas_top_px: f64) -> bool {
        if canvas_top_px < 0.0 {
            return false;
        }
        nodes
            .iter()
            .filter(|n| n.is_hud_control && n.visible)
            .all(|n| (n.rect_y + n.rect_h) <= canvas_top_px + 0.5)
    }

    pub fn push_modal(
        &mut self,
        modal_id: u32,
        kind: LayerKind,
        restore_node_id: u32,
        initial_node_id: u32,
        allow_escape_dismiss: bool,
    ) -> bool {
        if self.frames.len() >= MAX_STACK_DEPTH
            || self.frames.iter().any(|f| f.modal_id == modal_id)
        {
            return false;
        }
        let frame = ModalFrame {
            modal_id,
            kind,
            restore_node_id,
            active_node_id: initial_node_id,
            trap_focus: kind != LayerKind::Gameplay && kind != LayerKind::HudToolbar,
            allow_escape_dismiss: kind != LayerKind::AdInterstitial && allow_escape_dismiss,
            blocks_gameplay_arrows: Self::is_ui_mode_layer(kind),
            blocks_cedella_numpad: Self::is_ui_mode_layer(kind),
        };
        let prio = Self::layer_priority(kind);
        let mut idx = self.frames.len();
        while idx > 0 && Self::layer_priority(self.frames[idx - 1].kind) > prio {
            idx -= 1;
        }
        self.frames.insert(idx, frame);
        self.transitions += 1;
        true
    }

    pub fn pop_modal(&mut self) -> Option<u32> {
        let popped = self.frames.pop()?;
        self.transitions += 1;
        if popped.restore_node_id != INVALID_NODE_ID {
            Some(popped.restore_node_id)
        } else if let Some(top) = self.frames.last() {
            Some(top.active_node_id)
        } else {
            Some(self.gameplay_focus_id)
        }
    }

    pub fn is_gameplay_blocked(&self) -> bool {
        self.frames.iter().any(|f| f.blocks_gameplay_arrows)
    }

    pub fn cycle_focus_ring(nodes: &[FocusNode], current_node_id: u32, direction: i32) -> u32 {
        let mut valid: Vec<usize> = nodes
            .iter()
            .enumerate()
            .filter_map(|(i, n)| n.is_focusable().then_some(i))
            .collect();
        if valid.is_empty() {
            return INVALID_NODE_ID;
        }
        valid.sort_by(|&a, &b| {
            let a_pos = nodes[a].tab_index > 0;
            let b_pos = nodes[b].tab_index > 0;
            match (a_pos, b_pos) {
                (true, false) => std::cmp::Ordering::Less,
                (false, true) => std::cmp::Ordering::Greater,
                (true, true) => nodes[a].tab_index.cmp(&nodes[b].tab_index).then(a.cmp(&b)),
                (false, false) => a.cmp(&b),
            }
        });
        let Some(pos) = valid.iter().position(|&idx| nodes[idx].node_id == current_node_id) else {
            return if direction >= 0 {
                nodes[valid[0]].node_id
            } else {
                nodes[*valid.last().unwrap()].node_id
            };
        };
        let next = if direction >= 0 {
            (pos + 1) % valid.len()
        } else if pos == 0 {
            valid.len() - 1
        } else {
            pos - 1
        };
        nodes[valid[next]].node_id
    }

    pub fn spatial_arrow_target(nodes: &[FocusNode], current_node_id: u32, key: KeyKind) -> u32 {
        let (ux, uy) = match key {
            KeyKind::ArrowUp => (0.0, -1.0),
            KeyKind::ArrowDown => (0.0, 1.0),
            KeyKind::ArrowLeft => (-1.0, 0.0),
            KeyKind::ArrowRight => (1.0, 0.0),
            _ => return current_node_id,
        };
        let Some(origin) = nodes.iter().find(|n| n.node_id == current_node_id) else {
            return Self::cycle_focus_ring(nodes, INVALID_NODE_ID, 1);
        };
        let (ox, oy) = origin.center();
        let mut best_id = current_node_id;
        let mut best_cost = f64::MAX;
        for cand in nodes {
            if cand.node_id == current_node_id || !cand.is_focusable() {
                continue;
            }
            let (cx, cy) = cand.center();
            let dx = cx - ox;
            let dy = cy - oy;
            let primary = dx * ux + dy * uy;
            if primary <= 1.0 {
                continue;
            }
            let ortho = (dx * (-uy) + dy * ux).abs();
            let cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0);
            if cost < best_cost {
                best_cost = cost;
                best_id = cand.node_id;
            }
        }
        if best_id == current_node_id {
            let step = matches!(key, KeyKind::ArrowUp | KeyKind::ArrowLeft)
                .then_some(-1)
                .unwrap_or(1);
            return Self::cycle_focus_ring(nodes, current_node_id, step);
        }
        best_id
    }

    pub fn arbitrate(
        &mut self,
        key: KeyKind,
        nodes: &[FocusNode],
        canvas_top_px: f64,
    ) -> DispatchDecision {
        let hud_ok = Self::verify_hud_above_canvas(nodes, canvas_top_px);
        if !self.is_gameplay_blocked() {
            let (route, next_id, score) = match key {
                KeyKind::ArrowUp
                | KeyKind::ArrowDown
                | KeyKind::ArrowLeft
                | KeyKind::ArrowRight
                | KeyKind::NumpadJoystick => (InputRoute::GameplayMove, self.gameplay_focus_id, 1.0),
                KeyKind::Space | KeyKind::GamepadA => {
                    (InputRoute::GameplayJump, self.gameplay_focus_id, 1.0)
                }
                KeyKind::Tab | KeyKind::ShiftTab => (
                    InputRoute::FocusCycle,
                    Self::cycle_focus_ring(
                        nodes,
                        self.gameplay_focus_id,
                        if key == KeyKind::Tab { 1 } else { -1 },
                    ),
                    0.85,
                ),
                _ => (InputRoute::UiActivate, self.gameplay_focus_id, 0.5),
            };
            return DispatchDecision {
                route,
                target_modal_id: 0,
                next_focus_node_id: next_id,
                poodle_movement_allowed: true,
                cedella_joystick_allowed: true,
                hud_above_canvas_valid: hud_ok,
                confidence_score: score,
            };
        }

        let top_idx = self.frames.len() - 1;
        let modal_id = self.frames[top_idx].modal_id;
        let active_id = self.frames[top_idx].active_node_id;
        let allow_esc = self.frames[top_idx].allow_escape_dismiss;

        match key {
            KeyKind::ArrowUp | KeyKind::ArrowDown | KeyKind::ArrowLeft | KeyKind::ArrowRight => {
                let next_id = Self::spatial_arrow_target(nodes, active_id, key);
                self.frames[top_idx].active_node_id = next_id;
                DispatchDecision {
                    route: InputRoute::UiNavigate,
                    target_modal_id: modal_id,
                    next_focus_node_id: next_id,
                    poodle_movement_allowed: false,
                    cedella_joystick_allowed: false,
                    hud_above_canvas_valid: hud_ok,
                    confidence_score: 1.0,
                }
            }
            KeyKind::Tab | KeyKind::ShiftTab => {
                let next_id = Self::cycle_focus_ring(
                    nodes,
                    active_id,
                    if key == KeyKind::Tab { 1 } else { -1 },
                );
                self.frames[top_idx].active_node_id = next_id;
                DispatchDecision {
                    route: InputRoute::FocusCycle,
                    target_modal_id: modal_id,
                    next_focus_node_id: next_id,
                    poodle_movement_allowed: false,
                    cedella_joystick_allowed: false,
                    hud_above_canvas_valid: hud_ok,
                    confidence_score: 0.95,
                }
            }
            KeyKind::Enter | KeyKind::Space | KeyKind::GamepadA => DispatchDecision {
                route: InputRoute::UiActivate,
                target_modal_id: modal_id,
                next_focus_node_id: active_id,
                poodle_movement_allowed: false,
                cedella_joystick_allowed: false,
                hud_above_canvas_valid: hud_ok,
                confidence_score: 0.90,
            },
            KeyKind::Escape => {
                if allow_esc {
                    let restored = self.pop_modal().unwrap_or(self.gameplay_focus_id);
                    DispatchDecision {
                        route: InputRoute::UiDismiss,
                        target_modal_id: modal_id,
                        next_focus_node_id: restored,
                        poodle_movement_allowed: false,
                        cedella_joystick_allowed: false,
                        hud_above_canvas_valid: hud_ok,
                        confidence_score: 1.0,
                    }
                } else {
                    DispatchDecision {
                        route: InputRoute::Blocked,
                        target_modal_id: modal_id,
                        next_focus_node_id: active_id,
                        poodle_movement_allowed: false,
                        cedella_joystick_allowed: false,
                        hud_above_canvas_valid: hud_ok,
                        confidence_score: 0.0,
                    }
                }
            }
            KeyKind::NumpadJoystick => DispatchDecision {
                route: InputRoute::Blocked,
                target_modal_id: modal_id,
                next_focus_node_id: active_id,
                poodle_movement_allowed: false,
                cedella_joystick_allowed: false,
                hud_above_canvas_valid: hud_ok,
                confidence_score: 0.0,
            },
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (Rust)

pub const TABLET_MIN_WIDTH_PX: f64 = 600.0;
pub const TOUCH_MIN_TARGET_PX: f64 = 44.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ViewportClass {
    Landscape,
    PhonePortrait,
    TabletPortrait,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PortraitScreenMode {
    RetroUpperLandscape,
    FullVertical,
}

#[derive(Debug, Clone, Copy)]
pub struct PortraitInput {
    pub viewport_w: f64,
    pub viewport_h: f64,
    pub safe_top: f64,
    pub safe_bottom: f64,
    pub portrait_mode: PortraitScreenMode,
    pub menu_bar_collapsed: bool,
    pub touch_deck_expanded: bool,
    pub keyboard_connected: bool,
    pub controller_connected: bool,
    pub touch_capable: bool,
}

#[derive(Debug, Default, Clone, Copy)]
pub struct PortraitLayout {
    pub view_class: Option<ViewportClass>,
    pub menu_bar_h: f64,
    pub hud_top_y: f64,
    pub hud_h: f64,
    pub canvas_top_y: f64,
    pub canvas_w: f64,
    pub canvas_h: f64,
    pub touch_deck_top_y: f64,
    pub touch_deck_h: f64,
    pub show_touch_controls: bool,
    pub show_touch_commands_btn: bool,
    pub speaker_grills_forbidden: bool,
    pub hud_above_canvas_valid: bool,
    pub fits_without_scroll: bool,
}

pub fn classify(viewport_w: f64, viewport_h: f64) -> ViewportClass {
    if viewport_w >= viewport_h {
        ViewportClass::Landscape
    } else if viewport_w >= TABLET_MIN_WIDTH_PX {
        ViewportClass::TabletPortrait
    } else {
        ViewportClass::PhonePortrait
    }
}

pub fn should_show_touch(touch_capable: bool, keyboard_connected: bool, controller_connected: bool) -> bool {
    touch_capable && !keyboard_connected && !controller_connected
}

pub fn verify_hud_above_canvas(hud_top_y: f64, hud_h: f64, canvas_top_y: f64) -> bool {
    (hud_top_y + hud_h) <= (canvas_top_y + 1e-6)
}

pub fn solve_layout(input: &PortraitInput) -> PortraitLayout {
    let mut out = PortraitLayout {
        speaker_grills_forbidden: true,
        ..Default::default()
    };
    if input.viewport_w <= 0.0 || input.viewport_h <= 0.0 {
        return out;
    }

    let vc = classify(input.viewport_w, input.viewport_h);
    out.view_class = Some(vc);
    out.show_touch_controls = should_show_touch(input.touch_capable, input.keyboard_connected, input.controller_connected);
    out.show_touch_commands_btn = input.touch_capable && vc != ViewportClass::Landscape;

    let safe_t = input.safe_top.max(0.0);
    let safe_b = input.safe_bottom.max(0.0);
    let usable_h = (input.viewport_h - safe_t - safe_b).max(180.0);

    let menu_h = if input.menu_bar_collapsed {
        28.0
    } else if vc == ViewportClass::TabletPortrait {
        48.0
    } else {
        42.0
    };
    let hud_h = if vc == ViewportClass::PhonePortrait { 46.0 } else { 54.0 };

    let mut deck_h = 0.0;
    if out.show_touch_controls && vc != ViewportClass::Landscape {
        deck_h = match (vc, input.touch_deck_expanded) {
            (ViewportClass::TabletPortrait, true) => 220.0,
            (ViewportClass::TabletPortrait, false) => 148.0,
            (_, true) => 186.0,
            (_, false) => 128.0,
        };
    }

    let mut rem_h = usable_h - menu_h - hud_h - deck_h;
    if rem_h < 120.0 {
        deck_h = (deck_h - (120.0 - rem_h)).max(0.0);
        rem_h = usable_h - menu_h - hud_h - deck_h;
    }

    out.menu_bar_h = menu_h;
    out.hud_top_y = safe_t + menu_h;
    out.hud_h = hud_h;
    out.canvas_top_y = out.hud_top_y + hud_h;

    if vc == ViewportClass::Landscape || input.portrait_mode == PortraitScreenMode::FullVertical {
        out.canvas_w = input.viewport_w;
        out.canvas_h = rem_h;
    } else {
        let mut target_w = input.viewport_w - if vc == ViewportClass::TabletPortrait { 24.0 } else { 12.0 };
        let mut target_h = target_w * 0.68;
        if target_h > rem_h {
            target_h = rem_h;
            target_w = (target_h / 0.68).clamp(220.0, input.viewport_w);
        }
        out.canvas_w = target_w;
        out.canvas_h = target_h;
    }

    out.touch_deck_h = deck_h;
    out.touch_deck_top_y = input.viewport_h - safe_b - deck_h;
    out.hud_above_canvas_valid = verify_hud_above_canvas(out.hud_top_y, out.hud_h, out.canvas_top_y);
    out.fits_without_scroll = (safe_t + menu_h + hud_h + out.canvas_h + deck_h + safe_b) <= (input.viewport_h + 1e-3);
    out
}

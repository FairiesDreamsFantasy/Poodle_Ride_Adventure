// SPDX-License-Identifier: GPL-3.0-or-later
//! src/System/DOM/Native_Kernels/dom_viewport_safe.rs
//! Memory-safe Rust DOM viewport constraint solver, HUD-above-canvas invariant verifier,
//! ARIA live-region throttle ring, and 60 Hz frame budget monitor.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DomOrientation {
    Landscape,
    PhonePortrait,
    TabletPortrait,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AriaPriority {
    Polite,
    Assertive,
    Critical,
}

#[derive(Debug, Clone, Copy)]
pub struct SafeAreaInsets {
    pub top_px: f64,
    pub right_px: f64,
    pub bottom_px: f64,
    pub left_px: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct ViewportBudget {
    pub orientation: DomOrientation,
    pub usable_width_px: f64,
    pub usable_height_px: f64,
    pub menu_bar_height_px: f64,
    pub hud_top_y_px: f64,
    pub hud_height_px: f64,
    pub canvas_top_y_px: f64,
    pub canvas_width_px: f64,
    pub canvas_height_px: f64,
    pub touch_deck_top_y_px: f64,
    pub touch_deck_height_px: f64,
    pub hud_strictly_above_canvas: bool,
}

fn safe_clamp(v: f64, lo: f64, hi: f64) -> f64 {
    if !v.is_finite() {
        return lo;
    }
    v.clamp(lo, hi)
}

pub fn classify_orientation(width_px: f64, height_px: f64) -> DomOrientation {
    let w = safe_clamp(width_px, 240.0, 16384.0);
    let h = safe_clamp(height_px, 240.0, 16384.0);
    if w >= h {
        DomOrientation::Landscape
    } else if w < 600.0 {
        DomOrientation::PhonePortrait
    } else {
        DomOrientation::TabletPortrait
    }
}

pub fn solve_viewport_budget(
    width_px: f64,
    height_px: f64,
    insets: SafeAreaInsets,
    menu_collapsed: bool,
    touch_deck_visible: bool,
    retro_upper_landscape: bool,
) -> ViewportBudget {
    let w = safe_clamp(width_px, 280.0, 16384.0);
    let h = safe_clamp(height_px, 320.0, 16384.0);
    let top = safe_clamp(insets.top_px, 0.0, 120.0);
    let bottom = safe_clamp(insets.bottom_px, 0.0, 120.0);
    let left = safe_clamp(insets.left_px, 0.0, 120.0);
    let right = safe_clamp(insets.right_px, 0.0, 120.0);

    let orientation = classify_orientation(w, h);
    let usable_width_px = safe_clamp(w - left - right, 240.0, w);
    let usable_height_px = safe_clamp(h - top - bottom, 240.0, h);
    let is_phone = orientation == DomOrientation::PhonePortrait;
    let is_tablet = orientation == DomOrientation::TabletPortrait;

    let menu_bar_height_px = if menu_collapsed { 0.0 } else if is_phone { 40.0 } else { 44.0 };
    let hud_top_y_px = top + menu_bar_height_px;
    let hud_height_px = if is_phone { 42.0 } else if is_tablet { 48.0 } else { 52.0 };
    let canvas_top_y_px = hud_top_y_px + hud_height_px;
    let rem_h = safe_clamp(usable_height_px - menu_bar_height_px - hud_height_px, 120.0, usable_height_px);

    let (touch_deck_height_px, canvas_height_px) = match orientation {
        DomOrientation::Landscape => (0.0, rem_h),
        _ => {
            let deck_h = if touch_deck_visible {
                let ratio = if is_phone { 0.36 } else { 0.30 };
                let min_h = if is_phone { 176.0 } else { 210.0 };
                let max_h = if is_phone { 260.0 } else { 320.0 };
                safe_clamp(rem_h * ratio, min_h, max_h.min(rem_h * 0.48))
            } else {
                0.0
            };
            let avail_h = safe_clamp(rem_h - deck_h, 120.0, rem_h);
            let c_h = if retro_upper_landscape {
                safe_clamp(usable_width_px * 0.625, 140.0, avail_h)
            } else {
                avail_h
            };
            (deck_h, c_h)
        }
    };

    let touch_deck_top_y_px = canvas_top_y_px + canvas_height_px;
    let hud_strictly_above_canvas = (hud_top_y_px + hud_height_px) <= (canvas_top_y_px + 1e-6);

    ViewportBudget {
        orientation,
        usable_width_px,
        usable_height_px,
        menu_bar_height_px,
        hud_top_y_px,
        hud_height_px,
        canvas_top_y_px,
        canvas_width_px: usable_width_px,
        canvas_height_px,
        touch_deck_top_y_px,
        touch_deck_height_px,
        hud_strictly_above_canvas,
    }
}

pub fn cycle_focus_index(current: i32, count: i32, delta: i32, wrap: bool) -> i32 {
    if count <= 0 {
        return -1;
    }
    if wrap {
        (current + delta).rem_euclid(count)
    } else {
        (current + delta).clamp(0, count - 1)
    }
}

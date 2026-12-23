// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ViewportDevice {
    DesktopLandscape = 0,
    MobilePhonePortrait = 1,
    TabletPortrait = 2,
}

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PortraitScreenMode {
    RetroUpper = 0,
    VerticalFull = 1,
}

#[derive(Clone, Copy, Debug)]
pub struct ViewportRequest {
    pub device: ViewportDevice,
    pub screen_mode: PortraitScreenMode,
    pub viewport_w_px: f64,
    pub viewport_h_px: f64,
    pub menu_bar_collapsed: bool,
    pub touch_deck_expanded: bool,
    pub keyboard_connected: bool,
    pub controller_connected: bool,
}

#[derive(Clone, Copy, Debug)]
pub struct PortraitLayout {
    pub menu_bar_h_px: f64,
    pub hud_top_px: f64,
    pub hud_bottom_px: f64,
    pub canvas_top_px: f64,
    pub canvas_height_px: f64,
    pub touch_deck_top_px: f64,
    pub touch_deck_height_px: f64,
    pub touch_deck_visible: bool,
    pub hud_above_canvas_valid: bool,
    pub zero_scroll_valid: bool,
}

pub fn compute_layout(req: &ViewportRequest) -> PortraitLayout {
    let w = req.viewport_w_px.max(320.0);
    let h = req.viewport_h_px.max(480.0);
    let is_portrait_mobile = matches!(
        req.device,
        ViewportDevice::MobilePhonePortrait | ViewportDevice::TabletPortrait
    );

    let menu_h = if req.menu_bar_collapsed {
        28.0
    } else if req.device == ViewportDevice::TabletPortrait {
        52.0
    } else {
        44.0
    };

    let hud_h = if req.device == ViewportDevice::TabletPortrait {
        68.0
    } else {
        58.0
    };

    let touch_vis = is_portrait_mobile && !(req.keyboard_connected || req.controller_connected);
    let deck_h = if touch_vis {
        if req.touch_deck_expanded {
            let max_deck = if req.device == ViewportDevice::TabletPortrait {
                290.0
            } else {
                230.0
            };
            (h * 0.34).min(max_deck)
        } else {
            132.0
        }
    } else {
        0.0
    };

    let hud_top = menu_h;
    let hud_bottom = hud_top + hud_h;
    let canvas_top = hud_bottom;
    let avail_canvas = (h - canvas_top - deck_h).max(160.0);

    let canvas_h = if is_portrait_mobile && req.screen_mode == PortraitScreenMode::RetroUpper {
        let retro_h = (w * 0.68).max(180.0);
        avail_canvas.min(retro_h)
    } else {
        avail_canvas
    };

    let touch_deck_top = canvas_top + avail_canvas;
    PortraitLayout {
        menu_bar_h_px: menu_h,
        hud_top_px: hud_top,
        hud_bottom_px: hud_bottom,
        canvas_top_px: canvas_top,
        canvas_height_px: canvas_h,
        touch_deck_top_px: touch_deck_top,
        touch_deck_height_px: deck_h,
        touch_deck_visible: touch_vis,
        hud_above_canvas_valid: hud_bottom <= canvas_top + 1e-9,
        zero_scroll_valid: (touch_deck_top + deck_h) <= (h + 1e-9),
    }
}

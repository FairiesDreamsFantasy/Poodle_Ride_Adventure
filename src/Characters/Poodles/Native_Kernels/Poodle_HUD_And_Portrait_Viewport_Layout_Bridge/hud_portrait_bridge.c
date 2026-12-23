/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "hud_portrait_bridge.h"

#include <math.h>

PraPdlPortraitLayout pra_pdl_hud_compute_layout(const PraPdlViewportRequest *req) {
    PraPdlPortraitLayout out = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, false, false, false};
    if (!req) return out;

    double w = fmax(320.0, req->viewport_w_px);
    double h = fmax(480.0, req->viewport_h_px);
    bool is_portrait_mobile = (req->device == PRA_PDL_DEV_MOBILE_PHONE_PORTRAIT ||
                               req->device == PRA_PDL_DEV_TABLET_PORTRAIT);

    double menu_h = req->menu_bar_collapsed ? 28.0 : (req->device == PRA_PDL_DEV_TABLET_PORTRAIT ? 52.0 : 44.0);
    double hud_h = (req->device == PRA_PDL_DEV_TABLET_PORTRAIT) ? 68.0 : 58.0;

    /* Automatically hide touchscreen controls whenever keyboard or hardware controller is active */
    bool touch_vis = is_portrait_mobile && !(req->keyboard_connected || req->controller_connected);
    double deck_h = 0.0;
    if (touch_vis) {
        deck_h = req->touch_deck_expanded
            ? fmin(h * 0.34, req->device == PRA_PDL_DEV_TABLET_PORTRAIT ? 290.0 : 230.0)
            : 132.0;
    }

    double hud_top = menu_h;
    double hud_bottom = hud_top + hud_h;
    double canvas_top = hud_bottom;
    double avail_canvas = fmax(160.0, h - canvas_top - deck_h);

    double canvas_h = avail_canvas;
    if (is_portrait_mobile && req->screen_mode == PRA_PDL_SCREEN_RETRO_UPPER) {
        /* Upper handheld retro 4:3/16:10 frame capped cleanly above the control deck */
        double retro_h = w * 0.68;
        canvas_h = fmin(avail_canvas, fmax(180.0, retro_h));
    }

    out.menu_bar_h_px = menu_h;
    out.hud_top_px = hud_top;
    out.hud_bottom_px = hud_bottom;
    out.canvas_top_px = canvas_top;
    out.canvas_height_px = canvas_h;
    out.touch_deck_visible = touch_vis;
    out.touch_deck_height_px = deck_h;
    out.touch_deck_top_px = canvas_top + avail_canvas;
    out.hud_above_canvas_valid = (out.hud_bottom_px <= out.canvas_top_px + 1e-9);
    out.zero_scroll_valid = (out.touch_deck_top_px + deck_h) <= (h + 1e-9);
    return out;
}

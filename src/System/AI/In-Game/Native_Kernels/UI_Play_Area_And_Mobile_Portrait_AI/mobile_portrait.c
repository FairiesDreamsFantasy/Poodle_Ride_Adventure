/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/UI_Play_Area_And_Mobile_Portrait_AI
 */

#include "mobile_portrait.h"

#include <math.h>
#include <string.h>

static double pra_port_clamp(double v, double lo, double hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

pra_ai_portrait_class_t pra_ai_portrait_classify(double viewport_w, double viewport_h) {
    if (viewport_w >= viewport_h) {
        return PRA_VIEW_LANDSCAPE;
    }
    if (viewport_w >= PRA_AI_PORTRAIT_TABLET_MIN_W_PX) {
        return PRA_VIEW_TABLET_PORTRAIT;
    }
    return PRA_VIEW_PHONE_PORTRAIT;
}

uint8_t pra_ai_portrait_should_show_touch(uint8_t touch_capable,
                                          uint8_t keyboard_connected,
                                          uint8_t controller_connected) {
    if (touch_capable == 0U) {
        return 0U;
    }
    if (keyboard_connected != 0U || controller_connected != 0U) {
        return 0U;
    }
    return 1U;
}

int pra_ai_portrait_verify_hud_above_canvas(double hud_top_y, double hud_h, double canvas_top_y) {
    return ((hud_top_y + hud_h) <= (canvas_top_y + 1e-6)) ? 1 : 0;
}

int pra_ai_portrait_solve_layout(const pra_ai_portrait_input_t *in, pra_ai_portrait_layout_t *out) {
    if (in == NULL || out == NULL) {
        return -1;
    }
    if (in->viewport_w <= 0.0 || in->viewport_h <= 0.0) {
        return -2;
    }
    memset(out, 0, sizeof(*out));

    pra_ai_portrait_class_t vclass = pra_ai_portrait_classify(in->viewport_w, in->viewport_h);
    out->view_class = vclass;
    out->speaker_grills_forbidden = 1U;
    out->show_touch_controls = pra_ai_portrait_should_show_touch(
        in->touch_capable, in->keyboard_connected, in->controller_connected);
    out->show_touch_commands_btn = (in->touch_capable != 0U && vclass != PRA_VIEW_LANDSCAPE) ? 1U : 0U;

    double safe_t = (in->safe_top > 0.0) ? in->safe_top : 0.0;
    double safe_b = (in->safe_bottom > 0.0) ? in->safe_bottom : 0.0;
    double usable_h = in->viewport_h - safe_t - safe_b;
    if (usable_h < 180.0) {
        usable_h = 180.0;
    }

    double menu_h = (in->menu_bar_collapsed != 0U) ? 28.0 : ((vclass == PRA_VIEW_TABLET_PORTRAIT) ? 48.0 : 42.0);
    double hud_h = (vclass == PRA_VIEW_PHONE_PORTRAIT) ? 46.0 : 54.0;

    double deck_h = 0.0;
    if (out->show_touch_controls != 0U) {
        if (vclass == PRA_VIEW_LANDSCAPE) {
            deck_h = 0.0;
        } else if (in->touch_deck_expanded != 0U) {
            deck_h = (vclass == PRA_VIEW_TABLET_PORTRAIT) ? 220.0 : 186.0;
        } else {
            deck_h = (vclass == PRA_VIEW_TABLET_PORTRAIT) ? 148.0 : 128.0;
        }
    }

    double remaining_h = usable_h - menu_h - hud_h - deck_h;
    if (remaining_h < 120.0) {
        double deficit = 120.0 - remaining_h;
        deck_h = pra_port_clamp(deck_h - deficit, 0.0, deck_h);
        remaining_h = usable_h - menu_h - hud_h - deck_h;
    }

    out->menu_bar_h = menu_h;
    out->hud_top_y = safe_t + menu_h;
    out->hud_h = hud_h;
    out->canvas_top_y = out->hud_top_y + hud_h;

    if (vclass == PRA_VIEW_LANDSCAPE) {
        out->canvas_w = in->viewport_w;
        out->canvas_h = remaining_h;
    } else if (in->portrait_mode == PRA_PORTRAIT_MODE_RETRO_UPPER) {
        /* Retro handheld upper-landscape aspect (4:3 to 16:10 bounded) */
        double target_w = in->viewport_w - ((vclass == PRA_VIEW_TABLET_PORTRAIT) ? 24.0 : 12.0);
        double target_h = target_w * 0.68;
        if (target_h > remaining_h) {
            target_h = remaining_h;
            target_w = pra_port_clamp(target_h / 0.68, 220.0, in->viewport_w);
        }
        out->canvas_w = target_w;
        out->canvas_h = target_h;
    } else {
        /* Full-vertical portrait screen using entire available play height */
        out->canvas_w = in->viewport_w;
        out->canvas_h = remaining_h;
    }

    out->touch_deck_h = deck_h;
    out->touch_deck_top_y = in->viewport_h - safe_b - deck_h;

    out->hud_above_canvas_valid = (uint8_t)pra_ai_portrait_verify_hud_above_canvas(
        out->hud_top_y, out->hud_h, out->canvas_top_y);
    double total_used = safe_t + menu_h + hud_h + out->canvas_h + deck_h + safe_b;
    out->fits_without_scroll = (total_used <= (in->viewport_h + 1e-3)) ? 1U : 0U;
    return 0;
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/UI_Play_Area_And_Mobile_Portrait_AI
 */

#ifndef PRA_AI_PORTRAIT_H
#define PRA_AI_PORTRAIT_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_PORTRAIT_TABLET_MIN_W_PX   600.0
#define PRA_AI_PORTRAIT_TOUCH_MIN_TARGET  44.0

typedef enum pra_ai_portrait_class {
    PRA_VIEW_LANDSCAPE       = 0,
    PRA_VIEW_PHONE_PORTRAIT  = 1,
    PRA_VIEW_TABLET_PORTRAIT = 2
} pra_ai_portrait_class_t;

typedef enum pra_ai_portrait_mode {
    PRA_PORTRAIT_MODE_RETRO_UPPER   = 0,
    PRA_PORTRAIT_MODE_FULL_VERTICAL = 1
} pra_ai_portrait_mode_t;

typedef struct pra_ai_portrait_input {
    double viewport_w;
    double viewport_h;
    double safe_top;
    double safe_bottom;
    pra_ai_portrait_mode_t portrait_mode;
    uint8_t menu_bar_collapsed;
    uint8_t touch_deck_expanded;
    uint8_t keyboard_connected;
    uint8_t controller_connected;
    uint8_t touch_capable;
} pra_ai_portrait_input_t;

typedef struct pra_ai_portrait_layout {
    pra_ai_portrait_class_t view_class;
    double  menu_bar_h;
    double  hud_top_y;
    double  hud_h;
    double  canvas_top_y;
    double  canvas_w;
    double  canvas_h;
    double  touch_deck_top_y;
    double  touch_deck_h;
    uint8_t show_touch_controls;
    uint8_t show_touch_commands_btn;
    uint8_t speaker_grills_forbidden;
    uint8_t hud_above_canvas_valid;
    uint8_t fits_without_scroll;
} pra_ai_portrait_layout_t;

pra_ai_portrait_class_t pra_ai_portrait_classify(double viewport_w, double viewport_h);
uint8_t pra_ai_portrait_should_show_touch(uint8_t touch_capable,
                                          uint8_t keyboard_connected,
                                          uint8_t controller_connected);
int pra_ai_portrait_verify_hud_above_canvas(double hud_top_y, double hud_h, double canvas_top_y);
int pra_ai_portrait_solve_layout(const pra_ai_portrait_input_t *in, pra_ai_portrait_layout_t *out);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_PORTRAIT_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_HUD_PORTRAIT_BRIDGE_H
#define PRA_PDL_HUD_PORTRAIT_BRIDGE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraPdlViewportDevice {
    PRA_PDL_DEV_DESKTOP_LANDSCAPE = 0,
    PRA_PDL_DEV_MOBILE_PHONE_PORTRAIT = 1,
    PRA_PDL_DEV_TABLET_PORTRAIT = 2
} PraPdlViewportDevice;

typedef enum PraPdlPortraitScreenMode {
    PRA_PDL_SCREEN_RETRO_UPPER = 0,
    PRA_PDL_SCREEN_VERTICAL_FULL = 1
} PraPdlPortraitScreenMode;

typedef struct PraPdlViewportRequest {
    PraPdlViewportDevice device;
    PraPdlPortraitScreenMode screen_mode;
    double viewport_w_px;
    double viewport_h_px;
    bool menu_bar_collapsed;
    bool touch_deck_expanded;
    bool keyboard_connected;
    bool controller_connected;
} PraPdlViewportRequest;

typedef struct PraPdlPortraitLayout {
    double menu_bar_h_px;
    double hud_top_px;
    double hud_bottom_px;
    double canvas_top_px;
    double canvas_height_px;
    double touch_deck_top_px;
    double touch_deck_height_px;
    bool touch_deck_visible;
    bool hud_above_canvas_valid;
    bool zero_scroll_valid;
} PraPdlPortraitLayout;

PraPdlPortraitLayout pra_pdl_hud_compute_layout(const PraPdlViewportRequest *req);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_HUD_PORTRAIT_BRIDGE_H */

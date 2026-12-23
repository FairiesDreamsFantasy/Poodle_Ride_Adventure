/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Guard Kernel (C11 Header)
 * Computes SD-to-8K backing dimensions, enforces iPadOS/iOS VRAM limits (<= 1200x800 @ DPR 1.0),
 * portrait Retro Upper-Landscape & Full-Vertical rects, and Lanczos-3 kernel weights.
 */

#ifndef PRA_RESOLUTION_SCALING_KERNEL_H
#define PRA_RESOLUTION_SCALING_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_IPAD_MAX_BACKING_W 1200u
#define PRA_IPAD_MAX_BACKING_H 800u
#define PRA_IPAD_SAFE_DPR 1.0
#define PRA_MAX_DESKTOP_DPR 2.0
#define PRA_LANCZOS_A 3
#define PRA_LANCZOS_TAPS 6

typedef enum pra_res_tier {
    PRA_RES_SD_480P   = 0,
    PRA_RES_HD_720P   = 1,
    PRA_RES_FHD_1080P = 2,
    PRA_RES_QHD_1440P = 3,
    PRA_RES_UHD_4K    = 4,
    PRA_RES_UHD_8K    = 5
} pra_res_tier_t;

typedef enum pra_portrait_mode {
    PRA_PORTRAIT_OFF = 0,
    PRA_PORTRAIT_RETRO_UPPER = 1,
    PRA_PORTRAIT_FULL_VERTICAL = 2
} pra_portrait_mode_t;

typedef struct pra_display_request {
    uint32_t css_width;
    uint32_t css_height;
    double device_pixel_ratio;
    pra_res_tier_t requested_tier;
    pra_portrait_mode_t portrait_mode;
    bool is_ipados_or_ios;
    uint32_t hud_reserved_height_px;
} pra_display_request_t;

typedef struct pra_backing_surface {
    uint32_t backing_width;
    uint32_t backing_height;
    uint32_t canvas_css_x;
    uint32_t canvas_css_y;
    uint32_t canvas_css_width;
    uint32_t canvas_css_height;
    double effective_dpr;
    uint64_t vram_rgba8_bytes;
    bool vram_clamped;
} pra_backing_surface_t;

void pra_res_tier_dimensions(pra_res_tier_t tier, uint32_t *out_w, uint32_t *out_h);
void pra_res_compute_backing_surface(
    const pra_display_request_t *req,
    pra_backing_surface_t *out
);
double pra_lanczos3_weight(double x);
void pra_lanczos3_compute_taps(double frac_offset, double out_weights[PRA_LANCZOS_TAPS]);

#ifdef __cplusplus
}
#endif

#endif /* PRA_RESOLUTION_SCALING_KERNEL_H */

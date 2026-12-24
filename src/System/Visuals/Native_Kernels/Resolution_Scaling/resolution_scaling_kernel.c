/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Guard Kernel (C11 Implementation)
 */

#include "resolution_scaling_kernel.h"

#include <math.h>
#include <string.h>

#ifndef PRA_PI
#define PRA_PI 3.14159265358979323846
#endif

void pra_res_tier_dimensions(pra_res_tier_t tier, uint32_t *out_w, uint32_t *out_h) {
    uint32_t w = 1280u;
    uint32_t h = 720u;
    switch (tier) {
        case PRA_RES_SD_480P:   w = 854u;  h = 480u;  break;
        case PRA_RES_HD_720P:   w = 1280u; h = 720u;  break;
        case PRA_RES_FHD_1080P: w = 1920u; h = 1080u; break;
        case PRA_RES_QHD_1440P: w = 2560u; h = 1440u; break;
        case PRA_RES_UHD_4K:    w = 3840u; h = 2160u; break;
        case PRA_RES_UHD_8K:    w = 7680u; h = 4320u; break;
        default: break;
    }
    if (out_w) { *out_w = w; }
    if (out_h) { *out_h = h; }
}

void pra_res_compute_backing_surface(
    const pra_display_request_t *req,
    pra_backing_surface_t *out
) {
    if (!req || !out) {
        return;
    }
    memset(out, 0, sizeof(*out));

    uint32_t avail_w = req->css_width > 64u ? req->css_width : 320u;
    uint32_t hud_h = req->hud_reserved_height_px;
    uint32_t avail_h = (req->css_height > hud_h + 120u) ? (req->css_height - hud_h) : 240u;

    /* Version 0.9.9.7 HUD placement invariant: canvas always begins BELOW the HUD bar */
    out->canvas_css_x = 0u;
    out->canvas_css_y = hud_h;

    if (req->portrait_mode == PRA_PORTRAIT_RETRO_UPPER) {
        /* Retro handheld upper-landscape screen (16:10 or 4:3 bounded to upper 52% of play area) */
        uint32_t target_h = (uint32_t)floor((double)avail_w * 0.625);
        uint32_t max_h = (uint32_t)floor((double)avail_h * 0.54);
        if (target_h > max_h) {
            target_h = max_h;
        }
        out->canvas_css_width = avail_w;
        out->canvas_css_height = target_h > 160u ? target_h : 160u;
    } else if (req->portrait_mode == PRA_PORTRAIT_FULL_VERTICAL) {
        out->canvas_css_width = avail_w;
        out->canvas_css_height = avail_h;
    } else {
        /* Standard landscape aspect-preserving fit */
        uint32_t tier_w = 1280u;
        uint32_t tier_h = 720u;
        pra_res_tier_dimensions(req->requested_tier, &tier_w, &tier_h);
        double aspect = (double)tier_w / (double)tier_h;
        uint32_t fit_w = avail_w;
        uint32_t fit_h = (uint32_t)floor((double)fit_w / aspect);
        if (fit_h > avail_h) {
            fit_h = avail_h;
            fit_w = (uint32_t)floor((double)fit_h * aspect);
        }
        out->canvas_css_width = fit_w > 64u ? fit_w : 64u;
        out->canvas_css_height = fit_h > 64u ? fit_h : 64u;
        out->canvas_css_x = (avail_w > out->canvas_css_width) ? (avail_w - out->canvas_css_width) / 2u : 0u;
    }

    double raw_dpr = req->device_pixel_ratio > 0.25 ? req->device_pixel_ratio : 1.0;
    double eff_dpr = req->is_ipados_or_ios
        ? PRA_IPAD_SAFE_DPR
        : (raw_dpr > PRA_MAX_DESKTOP_DPR ? PRA_MAX_DESKTOP_DPR : raw_dpr);

    uint32_t tier_max_w = 1280u;
    uint32_t tier_max_h = 720u;
    pra_res_tier_dimensions(req->requested_tier, &tier_max_w, &tier_max_h);

    double bw_f = (double)out->canvas_css_width * eff_dpr;
    double bh_f = (double)out->canvas_css_height * eff_dpr;

    if (bw_f > (double)tier_max_w || bh_f > (double)tier_max_h) {
        double scale_w = (double)tier_max_w / bw_f;
        double scale_h = (double)tier_max_h / bh_f;
        double scale = scale_w < scale_h ? scale_w : scale_h;
        bw_f *= scale;
        bh_f *= scale;
    }

    /* Enforce strict iPadOS/iOS WebKit VRAM ceiling (<= 1200x800) */
    if (req->is_ipados_or_ios) {
        if (bw_f > (double)PRA_IPAD_MAX_BACKING_W || bh_f > (double)PRA_IPAD_MAX_BACKING_H) {
            double sw = (double)PRA_IPAD_MAX_BACKING_W / bw_f;
            double sh = (double)PRA_IPAD_MAX_BACKING_H / bh_f;
            double s = sw < sh ? sw : sh;
            bw_f *= s;
            bh_f *= s;
            out->vram_clamped = true;
        }
    }

    uint32_t bw = (uint32_t)floor(bw_f + 0.5);
    uint32_t bh = (uint32_t)floor(bh_f + 0.5);
    if (bw < 64u) { bw = 64u; }
    if (bh < 64u) { bh = 64u; }

    out->backing_width = bw;
    out->backing_height = bh;
    out->effective_dpr = eff_dpr;
    out->vram_rgba8_bytes = (uint64_t)bw * (uint64_t)bh * 4ull;
}

double pra_lanczos3_weight(double x) {
    double ax = fabs(x);
    if (ax < 1e-8) {
        return 1.0;
    }
    if (ax >= (double)PRA_LANCZOS_A) {
        return 0.0;
    }
    double pix = PRA_PI * ax;
    double pix_a = pix / (double)PRA_LANCZOS_A;
    return (sin(pix) / pix) * (sin(pix_a) / pix_a);
}

void pra_lanczos3_compute_taps(double frac_offset, double out_weights[PRA_LANCZOS_TAPS]) {
    if (!out_weights) {
        return;
    }
    double f = frac_offset - floor(frac_offset);
    double sum = 0.0;
    for (int i = 0; i < PRA_LANCZOS_TAPS; ++i) {
        double sample_pos = (double)(i - 2) - f;
        double w = pra_lanczos3_weight(sample_pos);
        out_weights[i] = w;
        sum += w;
    }
    if (fabs(sum) > 1e-9) {
        for (int i = 0; i < PRA_LANCZOS_TAPS; ++i) {
            out_weights[i] /= sum;
        }
    }
}

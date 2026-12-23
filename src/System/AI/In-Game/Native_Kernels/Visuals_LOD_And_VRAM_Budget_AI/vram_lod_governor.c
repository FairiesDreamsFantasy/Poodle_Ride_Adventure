/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Visuals_LOD_And_VRAM_Budget_AI
 */

#include "vram_lod_governor.h"

#include <math.h>
#include <string.h>

static double pra_vram_clamp(double v, double lo, double hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

void pra_ai_vram_init(pra_ai_vram_governor_t *gov, uint64_t vram_cap_bytes, double target_frame_ms) {
    if (gov == NULL) {
        return;
    }
    memset(gov, 0, sizeof(*gov));
    gov->tier = PRA_LOD_HIGH;
    gov->target_frame_ms = (target_frame_ms > 4.0) ? target_frame_ms : PRA_AI_VRAM_TARGET_FRAME_MS;
    gov->kp = 0.035;
    gov->ki = 0.008;
    gov->kd = 0.015;
    gov->quality_scale = 1.0;
    gov->vram_cap_bytes = (vram_cap_bytes > 0ULL) ? vram_cap_bytes : PRA_AI_VRAM_DEFAULT_CAP_BYTES;
}

uint64_t pra_ai_vram_estimate_surface_bytes(uint32_t w, uint32_t h, uint8_t with_mipmaps) {
    uint64_t base = (uint64_t)w * (uint64_t)h * 4ULL;
    if (with_mipmaps != 0U) {
        return (base * 4ULL) / 3ULL;
    }
    return base;
}

void pra_ai_vram_clamp_canvas(uint32_t css_w, uint32_t css_h, double device_dpr,
                              uint8_t is_ipados_safari, pra_ai_vram_canvas_clamp_t *out_c) {
    if (out_c == NULL) {
        return;
    }
    double dpr = (device_dpr > 0.5) ? device_dpr : 1.0;
    double max_dpr = (is_ipados_safari != 0U) ? PRA_AI_VRAM_IPAD_MAX_DPR : 2.0;
    double eff_dpr = (dpr < max_dpr) ? dpr : max_dpr;

    double raw_w = (double)((css_w > 0U) ? css_w : 320U) * eff_dpr;
    double raw_h = (double)((css_h > 0U) ? css_h : 240U) * eff_dpr;

    double cap_w = (is_ipados_safari != 0U) ? (double)PRA_AI_VRAM_IPAD_MAX_W : 2560.0;
    double cap_h = (is_ipados_safari != 0U) ? (double)PRA_AI_VRAM_IPAD_MAX_H : 1440.0;

    if (raw_w > cap_w || raw_h > cap_h) {
        double sx = cap_w / raw_w;
        double sy = cap_h / raw_h;
        double scale = (sx < sy) ? sx : sy;
        raw_w *= scale;
        raw_h *= scale;
    }

    out_c->backing_w = (uint32_t)pra_vram_clamp(round(raw_w), 160.0, cap_w);
    out_c->backing_h = (uint32_t)pra_vram_clamp(round(raw_h), 120.0, cap_h);
    out_c->effective_dpr = eff_dpr;
    out_c->rgba8_bytes = pra_ai_vram_estimate_surface_bytes(out_c->backing_w, out_c->backing_h, 0U);
}

int pra_ai_vram_allocate_surface(pra_ai_vram_governor_t *gov, uint64_t bytes) {
    if (gov == NULL) {
        return -1;
    }
    if ((gov->vram_used_bytes + bytes) > gov->vram_cap_bytes) {
        return -2;
    }
    gov->vram_used_bytes += bytes;
    return 0;
}

void pra_ai_vram_release_surface(pra_ai_vram_governor_t *gov, uint64_t bytes) {
    if (gov == NULL) {
        return;
    }
    if (gov->vram_used_bytes >= bytes) {
        gov->vram_used_bytes -= bytes;
    } else {
        gov->vram_used_bytes = 0ULL;
    }
}

double pra_ai_vram_step_frame(pra_ai_vram_governor_t *gov, double frame_ms) {
    if (gov == NULL) {
        return 1.0;
    }
    double clamped_ms = pra_vram_clamp(frame_ms, 2.0, 200.0);
    /* Positive error means frame is faster than budget; negative means over budget */
    double err = (gov->target_frame_ms - clamped_ms) / gov->target_frame_ms;
    gov->integral_err = pra_vram_clamp(gov->integral_err + err, -8.0, 8.0);
    double deriv = err - gov->prev_err;
    gov->prev_err = err;

    double delta = (gov->kp * err) + (gov->ki * gov->integral_err) + (gov->kd * deriv);
    gov->quality_scale = pra_vram_clamp(gov->quality_scale + delta, 0.50, 1.00);

    /* Asymmetric hysteresis prevents LOD flicker */
    double vram_pressure = (double)gov->vram_used_bytes / (double)gov->vram_cap_bytes;
    if (clamped_ms > (gov->target_frame_ms * 1.18) || vram_pressure > 0.85) {
        gov->downgrade_streak += 1U;
        gov->upgrade_streak = 0U;
        if (gov->downgrade_streak >= 12U && gov->tier < PRA_LOD_ECO) {
            gov->tier = (pra_ai_vram_lod_tier_t)((int)gov->tier + 1);
            gov->downgrade_streak = 0U;
        }
    } else if (clamped_ms < (gov->target_frame_ms * 0.84) && vram_pressure < 0.65) {
        gov->upgrade_streak += 1U;
        gov->downgrade_streak = 0U;
        if (gov->upgrade_streak >= 45U && gov->tier > PRA_LOD_ULTRA) {
            gov->tier = (pra_ai_vram_lod_tier_t)((int)gov->tier - 1);
            gov->upgrade_streak = 0U;
        }
    } else {
        gov->downgrade_streak = 0U;
        gov->upgrade_streak = 0U;
    }

    return gov->quality_scale;
}

double pra_ai_vram_particle_budget_scale(pra_ai_vram_lod_tier_t tier) {
    switch (tier) {
        case PRA_LOD_ULTRA:  return 1.00;
        case PRA_LOD_HIGH:   return 0.80;
        case PRA_LOD_MEDIUM: return 0.55;
        case PRA_LOD_ECO:    return 0.30;
        default:             return 0.55;
    }
}

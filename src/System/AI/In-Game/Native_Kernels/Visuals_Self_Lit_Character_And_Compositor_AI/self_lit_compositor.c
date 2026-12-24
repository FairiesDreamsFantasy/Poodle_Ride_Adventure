/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Visuals_Self_Lit_Character_And_Compositor_AI
 */

#include "self_lit_compositor.h"

#include <math.h>
#include <string.h>

static double pra_comp_clamp01(double v) {
    if (v < 0.0) {
        return 0.0;
    }
    if (v > 1.0) {
        return 1.0;
    }
    return v;
}

int pra_ai_comp_is_wellness_hour(uint32_t hour_24) {
    uint32_t h = hour_24 % 24U;
    return (h >= 16U || h <= 3U) ? 1 : 0;
}

pra_ai_comp_rgb_gain_t pra_ai_comp_blue_light_gains(uint32_t hour_24, uint8_t wellness_enabled) {
    pra_ai_comp_rgb_gain_t neutral = { 1.0, 1.0, 1.0 };
    if (wellness_enabled == 0U || !pra_ai_comp_is_wellness_hour(hour_24)) {
        return neutral;
    }
    pra_ai_comp_rgb_gain_t warm = { 1.0, 0.92, 0.74 };
    return warm;
}

int pra_ai_comp_build_pass_plan(pra_ai_comp_lighting_mode_t mode,
                                uint32_t hour_24,
                                uint8_t wellness_enabled,
                                uint8_t retro_mode,
                                double dpr,
                                pra_ai_comp_pass_plan_t *out_plan) {
    if (out_plan == NULL) {
        return -1;
    }
    memset(out_plan, 0, sizeof(*out_plan));

    /* Strict 3-stage pipeline: World -> Ambient Shading -> Self-Lit Characters */
    out_plan->stage_order[0] = PRA_STAGE_WORLD_BASE;
    out_plan->stage_order[1] = PRA_STAGE_AMBIENT_SHADING;
    out_plan->stage_order[2] = PRA_STAGE_SELF_LIT_ACTORS;

    switch (mode) {
        case PRA_LIGHT_EVENING:
            out_plan->world_ambient_alpha = 0.24;
            out_plan->world_tint.r = 1.00;
            out_plan->world_tint.g = 0.86;
            out_plan->world_tint.b = 0.74;
            break;
        case PRA_LIGHT_NIGHT:
            out_plan->world_ambient_alpha = 0.56;
            out_plan->world_tint.r = 0.62;
            out_plan->world_tint.g = 0.68;
            out_plan->world_tint.b = 0.84;
            break;
        case PRA_LIGHT_DARK_ROOM:
            out_plan->world_ambient_alpha = 0.72;
            out_plan->world_tint.r = 0.55;
            out_plan->world_tint.g = 0.56;
            out_plan->world_tint.b = 0.64;
            break;
        case PRA_LIGHT_DAY:
        default:
            out_plan->world_ambient_alpha = 0.0;
            out_plan->world_tint.r = 1.0;
            out_plan->world_tint.g = 1.0;
            out_plan->world_tint.b = 1.0;
            break;
    }

    /* Self-lit character invariant: always 1.0 brightness, 0.0 ambient darkening */
    out_plan->character_brightness = PRA_AI_COMP_SELF_LIT_BRIGHTNESS;
    out_plan->character_ambient_tint = 0.0;

    out_plan->night_wellness_active =
        (wellness_enabled != 0U && pra_ai_comp_is_wellness_hour(hour_24)) ? 1U : 0U;
    out_plan->blue_light_filter = pra_ai_comp_blue_light_gains(hour_24, wellness_enabled);

    double safe_dpr = (dpr >= 1.0) ? dpr : 1.0;
    if (retro_mode != 0U) {
        uint32_t blk = (uint32_t)round(2.0 * safe_dpr);
        out_plan->pixel_block_size = (blk >= 2U) ? blk : 2U;
        out_plan->scanline_alpha = 0.09;
    } else {
        out_plan->pixel_block_size = 1U;
        out_plan->scanline_alpha = 0.0;
    }
    return 0;
}

int pra_ai_comp_verify_self_lit_invariant(const pra_ai_comp_pass_plan_t *plan) {
    if (plan == NULL) {
        return 0;
    }
    if (plan->stage_order[0] != PRA_STAGE_WORLD_BASE ||
        plan->stage_order[1] != PRA_STAGE_AMBIENT_SHADING ||
        plan->stage_order[2] != PRA_STAGE_SELF_LIT_ACTORS) {
        return 0;
    }
    if (fabs(plan->character_brightness - PRA_AI_COMP_SELF_LIT_BRIGHTNESS) > 1e-6) {
        return 0;
    }
    if (fabs(plan->character_ambient_tint) > 1e-6) {
        return 0;
    }
    return 1;
}

void pra_ai_comp_apply_rgb_gain(const double in_rgb[3],
                                pra_ai_comp_rgb_gain_t gain,
                                double out_rgb[3]) {
    if (in_rgb == NULL || out_rgb == NULL) {
        return;
    }
    out_rgb[0] = pra_comp_clamp01(in_rgb[0] * gain.r);
    out_rgb[1] = pra_comp_clamp01(in_rgb[1] * gain.g);
    out_rgb[2] = pra_comp_clamp01(in_rgb[2] * gain.b);
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Visuals_Self_Lit_Character_And_Compositor_AI
 */

#ifndef PRA_AI_COMP_H
#define PRA_AI_COMP_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_COMP_SELF_LIT_BRIGHTNESS 1.0
#define PRA_AI_COMP_STAGE_COUNT         3U

typedef enum pra_ai_comp_lighting_mode {
    PRA_LIGHT_DAY       = 0,
    PRA_LIGHT_EVENING   = 1,
    PRA_LIGHT_NIGHT     = 2,
    PRA_LIGHT_DARK_ROOM = 3
} pra_ai_comp_lighting_mode_t;

typedef enum pra_ai_comp_stage_kind {
    PRA_STAGE_WORLD_BASE       = 0,
    PRA_STAGE_AMBIENT_SHADING  = 1,
    PRA_STAGE_SELF_LIT_ACTORS  = 2
} pra_ai_comp_stage_kind_t;

typedef struct pra_ai_comp_rgb_gain {
    double r;
    double g;
    double b;
} pra_ai_comp_rgb_gain_t;

typedef struct pra_ai_comp_pass_plan {
    pra_ai_comp_stage_kind_t stage_order[PRA_AI_COMP_STAGE_COUNT];
    double world_ambient_alpha;
    double character_brightness;
    double character_ambient_tint;
    pra_ai_comp_rgb_gain_t world_tint;
    pra_ai_comp_rgb_gain_t blue_light_filter;
    uint32_t pixel_block_size;
    double scanline_alpha;
    uint8_t night_wellness_active;
} pra_ai_comp_pass_plan_t;

int    pra_ai_comp_is_wellness_hour(uint32_t hour_24);
pra_ai_comp_rgb_gain_t pra_ai_comp_blue_light_gains(uint32_t hour_24, uint8_t wellness_enabled);
int    pra_ai_comp_build_pass_plan(pra_ai_comp_lighting_mode_t mode,
                                   uint32_t hour_24,
                                   uint8_t wellness_enabled,
                                   uint8_t retro_mode,
                                   double dpr,
                                   pra_ai_comp_pass_plan_t *out_plan);
int    pra_ai_comp_verify_self_lit_invariant(const pra_ai_comp_pass_plan_t *plan);
void   pra_ai_comp_apply_rgb_gain(const double in_rgb[3],
                                  pra_ai_comp_rgb_gain_t gain,
                                  double out_rgb[3]);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_COMP_H */

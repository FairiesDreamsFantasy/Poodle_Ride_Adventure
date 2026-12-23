/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Visuals_LOD_And_VRAM_Budget_AI
 */

#ifndef PRA_AI_VRAM_H
#define PRA_AI_VRAM_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_VRAM_IPAD_MAX_W          1200U
#define PRA_AI_VRAM_IPAD_MAX_H          800U
#define PRA_AI_VRAM_IPAD_MAX_DPR        1.0
#define PRA_AI_VRAM_TARGET_FRAME_MS     16.6666667
#define PRA_AI_VRAM_DEFAULT_CAP_BYTES   (48ULL * 1024ULL * 1024ULL)

typedef enum pra_ai_vram_lod_tier {
    PRA_LOD_ULTRA  = 0,
    PRA_LOD_HIGH   = 1,
    PRA_LOD_MEDIUM = 2,
    PRA_LOD_ECO    = 3
} pra_ai_vram_lod_tier_t;

typedef struct pra_ai_vram_canvas_clamp {
    uint32_t backing_w;
    uint32_t backing_h;
    double   effective_dpr;
    uint64_t rgba8_bytes;
} pra_ai_vram_canvas_clamp_t;

typedef struct pra_ai_vram_governor {
    pra_ai_vram_lod_tier_t tier;
    double target_frame_ms;
    double kp;
    double ki;
    double kd;
    double integral_err;
    double prev_err;
    double quality_scale;
    uint32_t downgrade_streak;
    uint32_t upgrade_streak;
    uint64_t vram_cap_bytes;
    uint64_t vram_used_bytes;
} pra_ai_vram_governor_t;

void     pra_ai_vram_init(pra_ai_vram_governor_t *gov, uint64_t vram_cap_bytes, double target_frame_ms);
void     pra_ai_vram_clamp_canvas(uint32_t css_w, uint32_t css_h, double device_dpr,
                                  uint8_t is_ipados_safari, pra_ai_vram_canvas_clamp_t *out_c);
uint64_t pra_ai_vram_estimate_surface_bytes(uint32_t w, uint32_t h, uint8_t with_mipmaps);
int      pra_ai_vram_allocate_surface(pra_ai_vram_governor_t *gov, uint64_t bytes);
void     pra_ai_vram_release_surface(pra_ai_vram_governor_t *gov, uint64_t bytes);
double   pra_ai_vram_step_frame(pra_ai_vram_governor_t *gov, double frame_ms);
double   pra_ai_vram_particle_budget_scale(pra_ai_vram_lod_tier_t tier);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_VRAM_H */

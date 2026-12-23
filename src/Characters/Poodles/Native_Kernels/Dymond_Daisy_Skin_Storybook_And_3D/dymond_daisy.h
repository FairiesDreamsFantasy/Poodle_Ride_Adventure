/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_DYMOND_DAISY_H
#define PRA_PDL_DYMOND_DAISY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_DYMOND_YELLOW_UNDERTONE   0.1000
#define PRA_PDL_DYMOND_PETTING_GAIN       1.0400
#define PRA_PDL_DYMOND_BARK_WARM_HZ       590.0
#define PRA_PDL_DYMOND_ECHO_PRIMARY_MS    150.0
#define PRA_PDL_DYMOND_ECHO_SECONDARY_MS  300.0
#define PRA_PDL_DYMOND_POODLE_ID          3u

typedef enum PraPdlDymondZone {
    PRA_PDL_DYMOND_ZONE_WANDAS_WARP_HOUSE = 0,
    PRA_PDL_DYMOND_ZONE_DECISION_ZONE = 1,
    PRA_PDL_DYMOND_ZONE_STORYBOOK_COURSE = 2
} PraPdlDymondZone;

typedef struct PraPdlDymondRgb {
    double r;
    double g;
    double b;
} PraPdlDymondRgb;

typedef struct PraPdlDymondState {
    uint32_t current_poodle_id;
    uint32_t saved_prior_poodle_id;
    bool has_auto_switched;
    PraPdlDymondZone active_zone;
    double poodle_y_offset;
    double head_y_offset;
    double warm_bark_gain;
    PraPdlDymondRgb calibrated_skin_rgb;
} PraPdlDymondState;

void pra_pdl_dymond_init(PraPdlDymondState *st, uint32_t initial_poodle_id);
PraPdlDymondRgb pra_pdl_dymond_blend_skin_tone(PraPdlDymondRgb peach_srgb, double yellow_weight);
void pra_pdl_dymond_transition_zone(PraPdlDymondState *st, PraPdlDymondZone target_zone);
void pra_pdl_dymond_step_kinetics(
    PraPdlDymondState *st,
    double phase_norm,
    double rider_lean_y_offset
);
double pra_pdl_dymond_warm_bark_sample(double time_sec, double amp_scale, bool indoor_echo);
bool pra_pdl_dymond_verify_head_stability(const PraPdlDymondState *st, double epsilon);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_DYMOND_DAISY_H */

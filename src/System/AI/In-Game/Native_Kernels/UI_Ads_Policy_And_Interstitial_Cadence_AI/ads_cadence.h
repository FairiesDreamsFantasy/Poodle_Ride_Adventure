/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/UI_Ads_Policy_And_Interstitial_Cadence_AI
 */

#ifndef PRA_AI_ADS_H
#define PRA_AI_ADS_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_ADS_LEVEL_INTERVAL       8U
#define PRA_AI_ADS_SKIP_UNLOCK_SEC      30.0
#define PRA_AI_ADS_AUTO_CONTINUE_SEC    120.0
#define PRA_AI_ADS_REVIVE_ZONE_ID       13U
#define PRA_AI_ADS_WCAG_AA_RATIO        4.5

typedef enum pra_ai_ads_state {
    PRA_ADS_IDLE        = 0,
    PRA_ADS_LOCKED_PLAY = 1,
    PRA_ADS_SKIPPABLE   = 2,
    PRA_ADS_COMPLETED   = 3
} pra_ai_ads_state_t;

typedef enum pra_ai_ads_trigger {
    PRA_ADS_TRIGGER_NONE        = 0,
    PRA_ADS_TRIGGER_INITIAL_RIDE = 1,
    PRA_ADS_TRIGGER_LEVEL_8_STEP = 2,
    PRA_ADS_TRIGGER_REVIVE_Z13   = 3
} pra_ai_ads_trigger_t;

typedef struct pra_ai_ads_session {
    pra_ai_ads_state_t   state;
    pra_ai_ads_trigger_t trigger;
    double               elapsed_sec;
    uint8_t              skip_unlocked;
    uint8_t              gameplay_audio_muted;
    uint32_t             completed_count;
    uint32_t             skipped_count;
    uint32_t             revive_z13_uses;
} pra_ai_ads_session_t;

typedef struct pra_ai_ads_rgb {
    uint8_t r;
    uint8_t g;
    uint8_t b;
} pra_ai_ads_rgb_t;

void   pra_ai_ads_init(pra_ai_ads_session_t *sess);
int    pra_ai_ads_should_trigger_level_break(uint32_t from_level, uint32_t to_level);
int    pra_ai_ads_can_revive_zone13(const pra_ai_ads_session_t *sess, uint32_t zone_id, uint32_t max_revives);

int    pra_ai_ads_begin(pra_ai_ads_session_t *sess, pra_ai_ads_trigger_t trigger);
int    pra_ai_ads_tick(pra_ai_ads_session_t *sess, double dt_sec);
int    pra_ai_ads_request_skip(pra_ai_ads_session_t *sess);
double pra_ai_ads_seconds_until_skip(const pra_ai_ads_session_t *sess);
double pra_ai_ads_seconds_until_auto(const pra_ai_ads_session_t *sess);

double pra_ai_ads_relative_luminance(pra_ai_ads_rgb_t rgb);
double pra_ai_ads_contrast_ratio(pra_ai_ads_rgb_t a, pra_ai_ads_rgb_t b);
pra_ai_ads_rgb_t pra_ai_ads_choose_accessible_ink(pra_ai_ads_rgb_t bg, double *out_ratio);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_ADS_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/UI_Ads_Policy_And_Interstitial_Cadence_AI
 */

#include "ads_cadence.h"

#include <math.h>
#include <string.h>

static double pra_ads_linearize(uint8_t channel) {
    double c = (double)channel / 255.0;
    return (c <= 0.03928) ? (c / 12.92) : pow((c + 0.055) / 1.055, 2.4);
}

void pra_ai_ads_init(pra_ai_ads_session_t *sess) {
    if (sess == NULL) {
        return;
    }
    memset(sess, 0, sizeof(*sess));
    sess->state = PRA_ADS_IDLE;
    sess->trigger = PRA_ADS_TRIGGER_NONE;
}

int pra_ai_ads_should_trigger_level_break(uint32_t from_level, uint32_t to_level) {
    if (from_level == 0U || to_level != (from_level + 1U)) {
        return 0;
    }
    return ((from_level % PRA_AI_ADS_LEVEL_INTERVAL) == 0U) ? 1 : 0;
}

int pra_ai_ads_can_revive_zone13(const pra_ai_ads_session_t *sess, uint32_t zone_id, uint32_t max_revives) {
    if (sess == NULL || zone_id != PRA_AI_ADS_REVIVE_ZONE_ID) {
        return 0;
    }
    uint32_t limit = (max_revives > 0U) ? max_revives : 1U;
    return (sess->revive_z13_uses < limit) ? 1 : 0;
}

int pra_ai_ads_begin(pra_ai_ads_session_t *sess, pra_ai_ads_trigger_t trigger) {
    if (sess == NULL || trigger == PRA_ADS_TRIGGER_NONE) {
        return -1;
    }
    sess->state = PRA_ADS_LOCKED_PLAY;
    sess->trigger = trigger;
    sess->elapsed_sec = 0.0;
    sess->skip_unlocked = 0U;
    sess->gameplay_audio_muted = 1U;
    if (trigger == PRA_ADS_TRIGGER_REVIVE_Z13) {
        sess->revive_z13_uses += 1U;
    }
    return 0;
}

int pra_ai_ads_tick(pra_ai_ads_session_t *sess, double dt_sec) {
    if (sess == NULL || dt_sec < 0.0) {
        return -1;
    }
    if (sess->state != PRA_ADS_LOCKED_PLAY && sess->state != PRA_ADS_SKIPPABLE) {
        return 0;
    }
    sess->elapsed_sec += dt_sec;
    if (sess->elapsed_sec >= PRA_AI_ADS_SKIP_UNLOCK_SEC) {
        sess->skip_unlocked = 1U;
        sess->state = PRA_ADS_SKIPPABLE;
    }
    if (sess->elapsed_sec >= PRA_AI_ADS_AUTO_CONTINUE_SEC) {
        sess->state = PRA_ADS_COMPLETED;
        sess->gameplay_audio_muted = 0U;
        sess->completed_count += 1U;
        return 1;
    }
    return 0;
}

int pra_ai_ads_request_skip(pra_ai_ads_session_t *sess) {
    if (sess == NULL) {
        return -1;
    }
    if (sess->state != PRA_ADS_SKIPPABLE || sess->skip_unlocked == 0U) {
        return 0;
    }
    sess->state = PRA_ADS_COMPLETED;
    sess->gameplay_audio_muted = 0U;
    sess->skipped_count += 1U;
    sess->completed_count += 1U;
    return 1;
}

double pra_ai_ads_seconds_until_skip(const pra_ai_ads_session_t *sess) {
    if (sess == NULL || sess->skip_unlocked != 0U) {
        return 0.0;
    }
    double rem = PRA_AI_ADS_SKIP_UNLOCK_SEC - sess->elapsed_sec;
    return (rem > 0.0) ? rem : 0.0;
}

double pra_ai_ads_seconds_until_auto(const pra_ai_ads_session_t *sess) {
    if (sess == NULL || sess->state == PRA_ADS_COMPLETED || sess->state == PRA_ADS_IDLE) {
        return 0.0;
    }
    double rem = PRA_AI_ADS_AUTO_CONTINUE_SEC - sess->elapsed_sec;
    return (rem > 0.0) ? rem : 0.0;
}

double pra_ai_ads_relative_luminance(pra_ai_ads_rgb_t rgb) {
    double r = pra_ads_linearize(rgb.r);
    double g = pra_ads_linearize(rgb.g);
    double b = pra_ads_linearize(rgb.b);
    return (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
}

double pra_ai_ads_contrast_ratio(pra_ai_ads_rgb_t a, pra_ai_ads_rgb_t b) {
    double la = pra_ai_ads_relative_luminance(a);
    double lb = pra_ai_ads_relative_luminance(b);
    double hi = (la > lb) ? la : lb;
    double lo = (la > lb) ? lb : la;
    return (hi + 0.05) / (lo + 0.05);
}

pra_ai_ads_rgb_t pra_ai_ads_choose_accessible_ink(pra_ai_ads_rgb_t bg, double *out_ratio) {
    pra_ai_ads_rgb_t white = { 255U, 255U, 255U };
    pra_ai_ads_rgb_t charcoal = { 16U, 18U, 22U };
    double r_white = pra_ai_ads_contrast_ratio(bg, white);
    double r_dark = pra_ai_ads_contrast_ratio(bg, charcoal);
    if (r_white >= r_dark) {
        if (out_ratio != NULL) {
            *out_ratio = r_white;
        }
        return white;
    }
    if (out_ratio != NULL) {
        *out_ratio = r_dark;
    }
    return charcoal;
}

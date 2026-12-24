/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "dymond_daisy.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double srgb_to_linear(double c) {
    double x = (c < 0.0) ? 0.0 : (c > 1.0 ? 1.0 : c);
    return (x <= 0.04045) ? (x / 12.92) : pow((x + 0.055) / 1.055, 2.4);
}

static double linear_to_srgb(double l) {
    double x = (l < 0.0) ? 0.0 : (l > 1.0 ? 1.0 : l);
    return (x <= 0.0031308) ? (12.92 * x) : (1.055 * pow(x, 1.0 / 2.4) - 0.055);
}

PraPdlDymondRgb pra_pdl_dymond_blend_skin_tone(PraPdlDymondRgb peach_srgb, double yellow_weight) {
    double w = (yellow_weight >= 0.0 && yellow_weight <= 0.5)
        ? yellow_weight
        : PRA_PDL_DYMOND_YELLOW_UNDERTONE;
    /* Golden-yellow undertone reference sRGB (#F8E08C) */
    const double yr = srgb_to_linear(248.0 / 255.0);
    const double yg = srgb_to_linear(224.0 / 255.0);
    const double yb = srgb_to_linear(140.0 / 255.0);

    double pr = srgb_to_linear(peach_srgb.r);
    double pg = srgb_to_linear(peach_srgb.g);
    double pb = srgb_to_linear(peach_srgb.b);

    PraPdlDymondRgb out;
    out.r = linear_to_srgb((1.0 - w) * pr + w * yr);
    out.g = linear_to_srgb((1.0 - w) * pg + w * yg);
    out.b = linear_to_srgb((1.0 - w) * pb + w * yb);
    return out;
}

void pra_pdl_dymond_init(PraPdlDymondState *st, uint32_t initial_poodle_id) {
    if (!st) return;
    st->current_poodle_id = initial_poodle_id;
    st->saved_prior_poodle_id = initial_poodle_id;
    st->has_auto_switched = false;
    st->active_zone = PRA_PDL_DYMOND_ZONE_WANDAS_WARP_HOUSE;
    st->poodle_y_offset = 0.0;
    st->head_y_offset = 0.0;
    st->warm_bark_gain = 0.500;
    PraPdlDymondRgb peach = {255.0 / 255.0, 213.0 / 255.0, 184.0 / 255.0};
    st->calibrated_skin_rgb = pra_pdl_dymond_blend_skin_tone(peach, PRA_PDL_DYMOND_YELLOW_UNDERTONE);
}

void pra_pdl_dymond_transition_zone(PraPdlDymondState *st, PraPdlDymondZone target_zone) {
    if (!st) return;
    if (target_zone == PRA_PDL_DYMOND_ZONE_DECISION_ZONE) {
        /* Entering Decision Zone preserves currently ridden poodle */
        st->active_zone = PRA_PDL_DYMOND_ZONE_DECISION_ZONE;
        return;
    }
    if (target_zone == PRA_PDL_DYMOND_ZONE_STORYBOOK_COURSE) {
        if (!st->has_auto_switched && st->current_poodle_id != PRA_PDL_DYMOND_POODLE_ID) {
            st->saved_prior_poodle_id = st->current_poodle_id;
            st->current_poodle_id = PRA_PDL_DYMOND_POODLE_ID;
            st->has_auto_switched = true;
        }
        st->active_zone = PRA_PDL_DYMOND_ZONE_STORYBOOK_COURSE;
        return;
    }
    if (target_zone == PRA_PDL_DYMOND_ZONE_WANDAS_WARP_HOUSE) {
        if (st->has_auto_switched) {
            st->current_poodle_id = st->saved_prior_poodle_id;
            st->has_auto_switched = false;
        }
        st->active_zone = PRA_PDL_DYMOND_ZONE_WANDAS_WARP_HOUSE;
    }
}

void pra_pdl_dymond_step_kinetics(
    PraPdlDymondState *st,
    double phase_norm,
    double rider_lean_y_offset
) {
    (void)rider_lean_y_offset;
    if (!st) return;
    double p = phase_norm - floor(phase_norm);
    double poodle_y = 2.85 * (0.72 * sin(2.0 * M_PI * p) + 0.28 * cos(4.0 * M_PI * p));
    st->poodle_y_offset = poodle_y;
    st->head_y_offset = poodle_y;
}

double pra_pdl_dymond_warm_bark_sample(double time_sec, double amp_scale, bool indoor_echo) {
    if (time_sec < 0.0 || time_sec > 0.45) return 0.0;
    double env = exp(-time_sec * 12.0) * (1.0 - exp(-time_sec * 140.0));
    double warm = sin(2.0 * M_PI * PRA_PDL_DYMOND_BARK_WARM_HZ * time_sec)
        + 0.35 * sin(4.0 * M_PI * PRA_PDL_DYMOND_BARK_WARM_HZ * time_sec);
    double s = amp_scale * env * (warm / 1.35);
    if (indoor_echo && time_sec >= 0.150) {
        double t1 = time_sec - 0.150;
        double e1 = exp(-t1 * 12.0) * sin(2.0 * M_PI * PRA_PDL_DYMOND_BARK_WARM_HZ * t1);
        s += 0.30 * amp_scale * e1;
    }
    return s;
}

bool pra_pdl_dymond_verify_head_stability(const PraPdlDymondState *st, double epsilon) {
    if (!st) return false;
    return fabs(st->head_y_offset - st->poodle_y_offset) <= ((epsilon > 0.0) ? epsilon : 1e-9);
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (C11)
 * Implements strict explicit-branch character disambiguation, Classic White
 * non-BOW bark protection, Babylonian isolation barriers, and FNV-1a 64-bit
 * scientific constant verification.
 */
#include "pra_ai_reg_zero_fallback.h"
#include <math.h>
#include <string.h>

static uint64_t pra_reg_fnv_u64(uint64_t h, uint64_t v) {
    h ^= v;
    h *= 1099511628211ULL;
    return h;
}

static uint64_t pra_reg_double_bits(double d) {
    uint64_t bits = 0u;
    memcpy(&bits, &d, sizeof(bits));
    return bits;
}

int32_t pra_ai_reg_lookup_profile(
    pra_ai_reg_char_id_t  char_id,
    pra_ai_reg_profile_t *out_profile
) {
    if (!out_profile) {
        return PRA_AI_REG_ERR_NULL_OUTPUT;
    }
    memset(out_profile, 0, sizeof(*out_profile));

    switch (char_id) {
        case PRA_AI_REG_CHAR_ABIGAY:
            out_profile->char_id = PRA_AI_REG_CHAR_ABIGAY;
            out_profile->lineage = PRA_AI_REG_CLASS_CRAFTED_PRIMARY;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5125;
            out_profile->petting_gain = 1.040;
            out_profile->gallop_step_ms = 400.0;
            out_profile->echo_delay_1_ms = 150.0;
            out_profile->echo_delay_2_ms = 300.0;
            out_profile->bow_pitch_scale = 1.000;
            out_profile->tail_angle_deg = 38.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 1u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_A;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_ANNINNE_AMELIA:
            out_profile->char_id = PRA_AI_REG_CHAR_ANNINNE_AMELIA;
            out_profile->lineage = PRA_AI_REG_CLASS_CRAFTED_PRIMARY;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5000;
            out_profile->petting_gain = 1.040;
            out_profile->gallop_step_ms = 400.0;
            out_profile->echo_delay_1_ms = 120.0;
            out_profile->echo_delay_2_ms = 250.0;
            out_profile->bow_pitch_scale = 1.065;
            out_profile->tail_angle_deg = 45.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 1u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_A;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_DYMOND:
            out_profile->char_id = PRA_AI_REG_CHAR_DYMOND;
            out_profile->lineage = PRA_AI_REG_CLASS_CRAFTED_PRIMARY;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5000;
            out_profile->petting_gain = 1.040;
            out_profile->gallop_step_ms = 400.0;
            out_profile->echo_delay_1_ms = 150.0;
            out_profile->echo_delay_2_ms = 300.0;
            out_profile->bow_pitch_scale = 0.940;
            out_profile->tail_angle_deg = 40.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 1u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_AA;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_ABIGAIL:
            out_profile->char_id = PRA_AI_REG_CHAR_ABIGAIL;
            out_profile->lineage = PRA_AI_REG_CLASS_CRAFTED_ALLY;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5000;
            out_profile->petting_gain = 1.050;
            out_profile->gallop_step_ms = 300.0;
            out_profile->echo_delay_1_ms = 150.0;
            out_profile->echo_delay_2_ms = 300.0;
            out_profile->bow_pitch_scale = 1.115;
            out_profile->tail_angle_deg = 42.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 1u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_A;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_CLASSIC_WHITE_A:
            out_profile->char_id = PRA_AI_REG_CHAR_CLASSIC_WHITE_A;
            out_profile->lineage = PRA_AI_REG_CLASS_CLASSIC_WHITE;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5000;
            out_profile->petting_gain = 1.000;
            out_profile->gallop_step_ms = 400.0;
            out_profile->echo_delay_1_ms = 150.0;
            out_profile->echo_delay_2_ms = 300.0;
            out_profile->bow_pitch_scale = 1.000;
            out_profile->tail_angle_deg = 35.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 0u; /* Classic White MUST NOT default to BOW */
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_A;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_CLASSIC_WHITE_AA:
            out_profile->char_id = PRA_AI_REG_CHAR_CLASSIC_WHITE_AA;
            out_profile->lineage = PRA_AI_REG_CLASS_CLASSIC_WHITE;
            out_profile->nose_standard = PRA_AI_REG_NOSE_WARM_DRY;
            out_profile->main_yip_gain = 0.5000;
            out_profile->petting_gain = 1.000;
            out_profile->gallop_step_ms = 300.0;
            out_profile->echo_delay_1_ms = 150.0;
            out_profile->echo_delay_2_ms = 300.0;
            out_profile->bow_pitch_scale = 1.000;
            out_profile->tail_angle_deg = 35.0;
            out_profile->head_locked_to_poodle = 1u;
            out_profile->uses_crafted_jump = 1u;
            out_profile->uses_elegant_gallop = 1u;
            out_profile->uses_16_unit_step = 1u;
            out_profile->is_babylonian = 0u;
            out_profile->allows_bow_bark = 0u; /* Classic White MUST NOT default to BOW */
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_CLASSIC_AA;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_OLGA_OLIVIA:
            out_profile->char_id = PRA_AI_REG_CHAR_OLGA_OLIVIA;
            out_profile->lineage = PRA_AI_REG_CLASS_BABYLONIAN;
            out_profile->nose_standard = PRA_AI_REG_NOSE_COLD_WET; /* Standardization "C" */
            out_profile->main_yip_gain = 0.0;
            out_profile->petting_gain = 0.720; /* Noise-based Babylonian petting */
            out_profile->gallop_step_ms = 0.0; /* No 300/400ms elegant gallop */
            out_profile->echo_delay_1_ms = 0.0;
            out_profile->echo_delay_2_ms = 0.0;
            out_profile->bow_pitch_scale = 0.0;
            out_profile->tail_angle_deg = 0.0;
            out_profile->head_locked_to_poodle = 0u;
            out_profile->uses_crafted_jump = 0u; /* Strictly forbidden from crafted jump */
            out_profile->uses_elegant_gallop = 0u;
            out_profile->uses_16_unit_step = 0u;
            out_profile->is_babylonian = 1u;
            out_profile->allows_bow_bark = 0u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_BABYLONIAN;
            return PRA_AI_REG_STATUS_OK;

        case PRA_AI_REG_CHAR_PRISCILLA:
            out_profile->char_id = PRA_AI_REG_CHAR_PRISCILLA;
            out_profile->lineage = PRA_AI_REG_CLASS_BABYLONIAN;
            out_profile->nose_standard = PRA_AI_REG_NOSE_NONE;
            out_profile->main_yip_gain = 0.0;
            out_profile->petting_gain = 0.650;
            out_profile->gallop_step_ms = 0.0;
            out_profile->echo_delay_1_ms = 0.0;
            out_profile->echo_delay_2_ms = 0.0;
            out_profile->bow_pitch_scale = 0.0;
            out_profile->tail_angle_deg = 0.0;
            out_profile->head_locked_to_poodle = 0u;
            out_profile->uses_crafted_jump = 0u;
            out_profile->uses_elegant_gallop = 0u;
            out_profile->uses_16_unit_step = 0u;
            out_profile->is_babylonian = 1u;
            out_profile->allows_bow_bark = 0u;
            out_profile->classic_bark_route = PRA_AI_REG_BARK_ROUTE_BABYLONIAN;
            return PRA_AI_REG_STATUS_OK;

        default:
            /* Zero-Fallback Policy: NEVER fall back to a generic or default character */
            return PRA_AI_REG_ERR_UNKNOWN_CHARACTER;
    }
}

pra_ai_reg_bark_resolution_t pra_ai_reg_resolve_bark_route(
    pra_ai_reg_char_id_t   char_id,
    pra_ai_reg_bark_pref_t user_pref
) {
    pra_ai_reg_bark_resolution_t res;
    res.status = PRA_AI_REG_ERR_UNKNOWN_CHARACTER;
    res.resolved_route = PRA_AI_REG_BARK_ROUTE_INVALID;
    res.pitch_scale = 0.0;
    res.echo_delay_1_ms = 0.0;
    res.echo_delay_2_ms = 0.0;
    res.babylonian_isolated = 0;

    pra_ai_reg_profile_t prof;
    if (pra_ai_reg_lookup_profile(char_id, &prof) != PRA_AI_REG_STATUS_OK) {
        return res;
    }

    if (prof.is_babylonian) {
        res.status = PRA_AI_REG_STATUS_OK;
        res.resolved_route = PRA_AI_REG_BARK_ROUTE_BABYLONIAN;
        res.pitch_scale = 0.0;
        res.echo_delay_1_ms = 0.0;
        res.echo_delay_2_ms = 0.0;
        res.babylonian_isolated = 1;
        return res;
    }

    if (prof.lineage == PRA_AI_REG_CLASS_CLASSIC_WHITE) {
        /* Classic White poodles ALWAYS resolve to authentic Classic_A / Classic_AA */
        res.status = PRA_AI_REG_STATUS_OK;
        res.resolved_route = prof.classic_bark_route;
        res.pitch_scale = prof.bow_pitch_scale;
        res.echo_delay_1_ms = prof.echo_delay_1_ms;
        res.echo_delay_2_ms = prof.echo_delay_2_ms;
        res.babylonian_isolated = 0;
        return res;
    }

    /* Crafted poodles: BOW default, toggleable to authentic Classic */
    res.status = PRA_AI_REG_STATUS_OK;
    if (user_pref == PRA_AI_REG_BARK_PREF_CLASSIC) {
        res.resolved_route = prof.classic_bark_route;
    } else {
        res.resolved_route = PRA_AI_REG_BARK_ROUTE_BOW;
    }
    res.pitch_scale = prof.bow_pitch_scale;
    res.echo_delay_1_ms = prof.echo_delay_1_ms;
    res.echo_delay_2_ms = prof.echo_delay_2_ms;
    res.babylonian_isolated = 0;
    return res;
}

int32_t pra_ai_reg_can_use_crafted_jump(pra_ai_reg_char_id_t char_id) {
    pra_ai_reg_profile_t prof;
    if (pra_ai_reg_lookup_profile(char_id, &prof) != PRA_AI_REG_STATUS_OK) {
        return 0;
    }
    return (prof.uses_crafted_jump && !prof.is_babylonian) ? 1 : 0;
}

int32_t pra_ai_reg_can_use_elegant_gallop(pra_ai_reg_char_id_t char_id) {
    pra_ai_reg_profile_t prof;
    if (pra_ai_reg_lookup_profile(char_id, &prof) != PRA_AI_REG_STATUS_OK) {
        return 0;
    }
    return (prof.uses_elegant_gallop && prof.uses_16_unit_step && !prof.is_babylonian) ? 1 : 0;
}

int32_t pra_ai_reg_validate_sky_ramp_width(double width_feet) {
    return (fabs(width_feet - 19.5) <= 1e-6) ? 1 : 0;
}

int32_t pra_ai_reg_validate_abigay_yip_gain(double gain) {
    return (fabs(gain - 0.5125) <= 1e-6) ? 1 : 0;
}

int32_t pra_ai_reg_validate_petting_gain(pra_ai_reg_char_id_t char_id, double gain) {
    pra_ai_reg_profile_t prof;
    if (pra_ai_reg_lookup_profile(char_id, &prof) != PRA_AI_REG_STATUS_OK) {
        return 0;
    }
    return (fabs(gain - prof.petting_gain) <= 1e-6) ? 1 : 0;
}

uint64_t pra_ai_reg_profile_checksum(const pra_ai_reg_profile_t *profile) {
    uint64_t h = 14695981039346656037ULL;
    if (!profile) {
        return h;
    }
    h = pra_reg_fnv_u64(h, (uint64_t)profile->char_id);
    h = pra_reg_fnv_u64(h, (uint64_t)profile->lineage);
    h = pra_reg_fnv_u64(h, (uint64_t)profile->nose_standard);
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->main_yip_gain));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->petting_gain));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->gallop_step_ms));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->echo_delay_1_ms));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->echo_delay_2_ms));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->bow_pitch_scale));
    h = pra_reg_fnv_u64(h, pra_reg_double_bits(profile->tail_angle_deg));
    h = pra_reg_fnv_u64(h, (uint64_t)profile->uses_crafted_jump);
    h = pra_reg_fnv_u64(h, (uint64_t)profile->is_babylonian);
    return h;
}

pra_ai_reg_audit_report_t pra_ai_reg_audit_all_characters(void) {
    pra_ai_reg_audit_report_t report;
    report.all_invariants_valid = 1;
    report.crafted_count = 0;
    report.classic_count = 0;
    report.babylonian_count = 0;
    report.scientific_checksum = 14695981039346656037ULL;

    const pra_ai_reg_char_id_t roster[8] = {
        PRA_AI_REG_CHAR_ABIGAY,
        PRA_AI_REG_CHAR_ANNINNE_AMELIA,
        PRA_AI_REG_CHAR_DYMOND,
        PRA_AI_REG_CHAR_ABIGAIL,
        PRA_AI_REG_CHAR_CLASSIC_WHITE_A,
        PRA_AI_REG_CHAR_CLASSIC_WHITE_AA,
        PRA_AI_REG_CHAR_OLGA_OLIVIA,
        PRA_AI_REG_CHAR_PRISCILLA
    };

    for (size_t i = 0; i < 8u; ++i) {
        pra_ai_reg_profile_t p;
        if (pra_ai_reg_lookup_profile(roster[i], &p) != PRA_AI_REG_STATUS_OK) {
            report.all_invariants_valid = 0;
            continue;
        }
        report.scientific_checksum = pra_reg_fnv_u64(report.scientific_checksum, pra_ai_reg_profile_checksum(&p));

        if (p.lineage == PRA_AI_REG_CLASS_CRAFTED_PRIMARY || p.lineage == PRA_AI_REG_CLASS_CRAFTED_ALLY) {
            report.crafted_count += 1;
            if (p.nose_standard != PRA_AI_REG_NOSE_WARM_DRY || !p.head_locked_to_poodle || !p.allows_bow_bark) {
                report.all_invariants_valid = 0;
            }
        } else if (p.lineage == PRA_AI_REG_CLASS_CLASSIC_WHITE) {
            report.classic_count += 1;
            pra_ai_reg_bark_resolution_t br = pra_ai_reg_resolve_bark_route(p.char_id, PRA_AI_REG_BARK_PREF_DEFAULT_BOW);
            if (p.allows_bow_bark != 0u || br.resolved_route == PRA_AI_REG_BARK_ROUTE_BOW) {
                report.all_invariants_valid = 0;
            }
        } else if (p.lineage == PRA_AI_REG_CLASS_BABYLONIAN) {
            report.babylonian_count += 1;
            if (p.uses_crafted_jump || p.uses_elegant_gallop || p.uses_16_unit_step || p.allows_bow_bark) {
                report.all_invariants_valid = 0;
            }
        }
    }

    /* Confirm unknown character ID fails closed with Zero-Fallback error */
    pra_ai_reg_profile_t invalid_probe;
    if (pra_ai_reg_lookup_profile(PRA_AI_REG_CHAR_NONE, &invalid_probe) != PRA_AI_REG_ERR_UNKNOWN_CHARACTER) {
        report.all_invariants_valid = 0;
    }
    return report;
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "telemetry_invariants.h"

#include <math.h>
#include <string.h>

static uint32_t crc32c_step(uint32_t crc, uint8_t byte) {
    crc ^= (uint32_t)byte;
    for (uint32_t k = 0u; k < 8u; ++k) {
        uint32_t mask = (uint32_t)(-(int32_t)(crc & 1u));
        crc = (crc >> 1u) ^ (PRA_PDL_INV_CRC32C_POLY & mask);
    }
    return crc;
}

uint32_t pra_pdl_inv_crc32c(uint32_t seed, const void *data, size_t len) {
    if (!data || len == 0u) return seed;
    const uint8_t *bytes = (const uint8_t *)data;
    uint32_t crc = ~seed;
    for (size_t i = 0u; i < len; ++i) {
        crc = crc32c_step(crc, bytes[i]);
    }
    return ~crc;
}

static uint64_t f64_to_le_bits(double v) {
    uint64_t bits = 0u;
    memcpy(&bits, &v, sizeof(bits));
    return bits;
}

uint32_t pra_pdl_inv_telemetry_digest(const PraPdlCraftTelemetry *t) {
    if (!t) return 0u;
    uint64_t vals[12] = {
        f64_to_le_bits(t->abigay_bark_gain),
        f64_to_le_bits(t->core_pet_gain),
        f64_to_le_bits(t->abigail_pet_gain),
        f64_to_le_bits(t->gallop_a_ms),
        f64_to_le_bits(t->gallop_aa_ms),
        f64_to_le_bits(t->anninne_tail_deg),
        f64_to_le_bits(t->poodle_y),
        f64_to_le_bits(t->head_y),
        f64_to_le_bits(t->rider_lean_y),
        f64_to_le_bits(t->sky_ramp_width_ft),
        f64_to_le_bits(t->hud_bottom_y),
        f64_to_le_bits(t->canvas_top_y)
    };
    uint32_t crc = pra_pdl_inv_crc32c(0u, vals, sizeof(vals));
    uint8_t flag = t->babylonian_shares_crafted_audio ? 1u : 0u;
    return pra_pdl_inv_crc32c(crc, &flag, 1u);
}

uint32_t pra_pdl_inv_audit_telemetry(const PraPdlCraftTelemetry *t) {
    if (!t) return 0xFFFFFFFFu;
    uint32_t faults = PRA_PDL_FAULT_NONE;
    if (fabs(t->abigay_bark_gain - PRA_PDL_INV_ABIGAY_BARK_GAIN) > 1e-6) {
        faults |= PRA_PDL_FAULT_BARK_GAIN;
    }
    if (fabs(t->core_pet_gain - PRA_PDL_INV_PET_GAIN_CORE) > 1e-6 ||
        fabs(t->abigail_pet_gain - PRA_PDL_INV_PET_GAIN_ABIGAIL) > 1e-6) {
        faults |= PRA_PDL_FAULT_PET_GAIN;
    }
    if (fabs(t->gallop_a_ms - PRA_PDL_INV_GALLOP_A_MS) > 1e-6 ||
        fabs(t->gallop_aa_ms - PRA_PDL_INV_GALLOP_AA_MS) > 1e-6) {
        faults |= PRA_PDL_FAULT_GALLOP_TIMING;
    }
    if (fabs(t->anninne_tail_deg - PRA_PDL_INV_ANNINNE_TAIL_DEG) > 1e-6) {
        faults |= PRA_PDL_FAULT_TAIL_ANGLE;
    }
    if (fabs(t->head_y - t->poodle_y) > 1e-9 || !isfinite(t->rider_lean_y)) {
        faults |= PRA_PDL_FAULT_HEAD_STABILITY;
    }
    if (fabs(t->sky_ramp_width_ft - PRA_PDL_INV_SKY_RAMP_FT) > 1e-6) {
        faults |= PRA_PDL_FAULT_SKY_RAMP_DIM;
    }
    if (t->hud_bottom_y > t->canvas_top_y + 1e-9) {
        faults |= PRA_PDL_FAULT_HUD_BELOW_CANVAS;
    }
    if (t->babylonian_shares_crafted_audio) {
        faults |= PRA_PDL_FAULT_BABYLON_LEAK;
    }
    return faults;
}

void pra_pdl_inv_welford_init(PraPdlWelfordStats *st) {
    if (!st) return;
    st->count = 0u;
    st->mean = 0.0;
    st->m2 = 0.0;
    st->min_val = INFINITY;
    st->max_val = -INFINITY;
}

void pra_pdl_inv_welford_push(PraPdlWelfordStats *st, double x) {
    if (!st || !isfinite(x)) return;
    st->count += 1u;
    double delta = x - st->mean;
    st->mean += delta / (double)st->count;
    double delta2 = x - st->mean;
    st->m2 += delta * delta2;
    if (x < st->min_val) st->min_val = x;
    if (x > st->max_val) st->max_val = x;
}

double pra_pdl_inv_welford_stddev(const PraPdlWelfordStats *st) {
    if (!st || st->count < 2u) return 0.0;
    return sqrt(fmax(0.0, st->m2 / (double)(st->count - 1u)));
}

void pra_pdl_inv_cusum_init(PraPdlCusumDetector *det, double target_mean, double slack_k, double threshold_h) {
    if (!det) return;
    det->target_mean = target_mean;
    det->slack_k = fabs(slack_k);
    det->threshold_h = fmax(1e-9, fabs(threshold_h));
    det->s_pos = 0.0;
    det->s_neg = 0.0;
    det->alarm_count = 0u;
}

bool pra_pdl_inv_cusum_update(PraPdlCusumDetector *det, double x) {
    if (!det || !isfinite(x)) return true;
    det->s_pos = fmax(0.0, det->s_pos + (x - det->target_mean - det->slack_k));
    det->s_neg = fmax(0.0, det->s_neg + (det->target_mean - x - det->slack_k));
    bool tripped = (det->s_pos > det->threshold_h) || (det->s_neg > det->threshold_h);
    if (tripped) {
        det->alarm_count += 1u;
    }
    return tripped;
}

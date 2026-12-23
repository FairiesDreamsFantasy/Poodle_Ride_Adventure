/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_TELEMETRY_INVARIANTS_H
#define PRA_PDL_TELEMETRY_INVARIANTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_INV_CRC32C_POLY          0x82F63B78u
#define PRA_PDL_INV_ABIGAY_BARK_GAIN     0.5125
#define PRA_PDL_INV_PET_GAIN_CORE        1.040
#define PRA_PDL_INV_PET_GAIN_ABIGAIL     1.050
#define PRA_PDL_INV_GALLOP_A_MS          400.0
#define PRA_PDL_INV_GALLOP_AA_MS         300.0
#define PRA_PDL_INV_ANNINNE_TAIL_DEG     45.0
#define PRA_PDL_INV_SKY_RAMP_FT          19.5

typedef enum PraPdlInvFaultFlag {
    PRA_PDL_FAULT_NONE = 0u,
    PRA_PDL_FAULT_BARK_GAIN = 1u << 0,
    PRA_PDL_FAULT_PET_GAIN = 1u << 1,
    PRA_PDL_FAULT_GALLOP_TIMING = 1u << 2,
    PRA_PDL_FAULT_TAIL_ANGLE = 1u << 3,
    PRA_PDL_FAULT_HEAD_STABILITY = 1u << 4,
    PRA_PDL_FAULT_SKY_RAMP_DIM = 1u << 5,
    PRA_PDL_FAULT_HUD_BELOW_CANVAS = 1u << 6,
    PRA_PDL_FAULT_BABYLON_LEAK = 1u << 7
} PraPdlInvFaultFlag;

typedef struct PraPdlCraftTelemetry {
    double abigay_bark_gain;
    double core_pet_gain;
    double abigail_pet_gain;
    double gallop_a_ms;
    double gallop_aa_ms;
    double anninne_tail_deg;
    double poodle_y;
    double head_y;
    double rider_lean_y;
    double sky_ramp_width_ft;
    double hud_bottom_y;
    double canvas_top_y;
    bool babylonian_shares_crafted_audio;
} PraPdlCraftTelemetry;

typedef struct PraPdlWelfordStats {
    uint64_t count;
    double mean;
    double m2;
    double min_val;
    double max_val;
} PraPdlWelfordStats;

typedef struct PraPdlCusumDetector {
    double target_mean;
    double slack_k;
    double threshold_h;
    double s_pos;
    double s_neg;
    uint64_t alarm_count;
} PraPdlCusumDetector;

uint32_t pra_pdl_inv_crc32c(uint32_t seed, const void *data, size_t len);
uint32_t pra_pdl_inv_telemetry_digest(const PraPdlCraftTelemetry *t);
uint32_t pra_pdl_inv_audit_telemetry(const PraPdlCraftTelemetry *t);
void pra_pdl_inv_welford_init(PraPdlWelfordStats *st);
void pra_pdl_inv_welford_push(PraPdlWelfordStats *st, double x);
double pra_pdl_inv_welford_stddev(const PraPdlWelfordStats *st);
void pra_pdl_inv_cusum_init(PraPdlCusumDetector *det, double target_mean, double slack_k, double threshold_h);
bool pra_pdl_inv_cusum_update(PraPdlCusumDetector *det, double x);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_TELEMETRY_INVARIANTS_H */

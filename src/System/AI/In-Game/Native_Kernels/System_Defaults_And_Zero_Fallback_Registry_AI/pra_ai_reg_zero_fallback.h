/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (C11 Header)
 * Explicit Zero-Fallback character disambiguation, Classic White non-BOW bark
 * enforcement, Babylonian isolation verification, and FNV-1a scientific constant
 * integrity checks.
 */
#ifndef PRA_AI_REG_ZERO_FALLBACK_H
#define PRA_AI_REG_ZERO_FALLBACK_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_REG_STATUS_OK                   0
#define PRA_AI_REG_ERR_UNKNOWN_CHARACTER      -1
#define PRA_AI_REG_ERR_NULL_OUTPUT            -2
#define PRA_AI_REG_ERR_FORBIDDEN_FALLBACK     -3
#define PRA_AI_REG_ERR_BABYLONIAN_LEAK        -4
#define PRA_AI_REG_ERR_CLASSIC_FORCED_BOW     -5

typedef enum {
    PRA_AI_REG_CHAR_NONE            = 0,
    PRA_AI_REG_CHAR_ABIGAY          = 1,
    PRA_AI_REG_CHAR_ANNINNE_AMELIA  = 2,
    PRA_AI_REG_CHAR_DYMOND          = 3,
    PRA_AI_REG_CHAR_ABIGAIL         = 4,
    PRA_AI_REG_CHAR_CLASSIC_WHITE_A = 5,
    PRA_AI_REG_CHAR_CLASSIC_WHITE_AA= 6,
    PRA_AI_REG_CHAR_OLGA_OLIVIA     = 7,
    PRA_AI_REG_CHAR_PRISCILLA       = 8
} pra_ai_reg_char_id_t;

typedef enum {
    PRA_AI_REG_CLASS_CRAFTED_PRIMARY = 1,
    PRA_AI_REG_CLASS_CRAFTED_ALLY    = 2,
    PRA_AI_REG_CLASS_CLASSIC_WHITE   = 3,
    PRA_AI_REG_CLASS_BABYLONIAN      = 4
} pra_ai_reg_lineage_t;

typedef enum {
    PRA_AI_REG_BARK_PREF_DEFAULT_BOW = 0,
    PRA_AI_REG_BARK_PREF_CLASSIC     = 1
} pra_ai_reg_bark_pref_t;

typedef enum {
    PRA_AI_REG_BARK_ROUTE_INVALID    = 0,
    PRA_AI_REG_BARK_ROUTE_BOW        = 1,
    PRA_AI_REG_BARK_ROUTE_CLASSIC_A  = 2,
    PRA_AI_REG_BARK_ROUTE_CLASSIC_AA = 3,
    PRA_AI_REG_BARK_ROUTE_BABYLONIAN = 4
} pra_ai_reg_bark_route_t;

typedef enum {
    PRA_AI_REG_NOSE_WARM_DRY  = 1,
    PRA_AI_REG_NOSE_COLD_WET  = 2,
    PRA_AI_REG_NOSE_NONE      = 3
} pra_ai_reg_nose_std_t;

typedef struct {
    pra_ai_reg_char_id_t  char_id;
    pra_ai_reg_lineage_t  lineage;
    pra_ai_reg_nose_std_t nose_standard;
    double                main_yip_gain;
    double                petting_gain;
    double                gallop_step_ms;
    double                echo_delay_1_ms;
    double                echo_delay_2_ms;
    double                bow_pitch_scale;
    double                tail_angle_deg;
    uint8_t               head_locked_to_poodle;
    uint8_t               uses_crafted_jump;
    uint8_t               uses_elegant_gallop;
    uint8_t               uses_16_unit_step;
    uint8_t               is_babylonian;
    uint8_t               allows_bow_bark;
    pra_ai_reg_bark_route_t classic_bark_route;
} pra_ai_reg_profile_t;

typedef struct {
    int32_t                 status;
    pra_ai_reg_bark_route_t resolved_route;
    double                  pitch_scale;
    double                  echo_delay_1_ms;
    double                  echo_delay_2_ms;
    int32_t                 babylonian_isolated;
} pra_ai_reg_bark_resolution_t;

typedef struct {
    int32_t  all_invariants_valid;
    int32_t  crafted_count;
    int32_t  classic_count;
    int32_t  babylonian_count;
    uint64_t scientific_checksum;
} pra_ai_reg_audit_report_t;

int32_t pra_ai_reg_lookup_profile(
    pra_ai_reg_char_id_t  char_id,
    pra_ai_reg_profile_t *out_profile
);

pra_ai_reg_bark_resolution_t pra_ai_reg_resolve_bark_route(
    pra_ai_reg_char_id_t   char_id,
    pra_ai_reg_bark_pref_t user_pref
);

int32_t pra_ai_reg_can_use_crafted_jump(pra_ai_reg_char_id_t char_id);
int32_t pra_ai_reg_can_use_elegant_gallop(pra_ai_reg_char_id_t char_id);
int32_t pra_ai_reg_validate_sky_ramp_width(double width_feet);
int32_t pra_ai_reg_validate_abigay_yip_gain(double gain);
int32_t pra_ai_reg_validate_petting_gain(pra_ai_reg_char_id_t char_id, double gain);
uint64_t pra_ai_reg_profile_checksum(const pra_ai_reg_profile_t *profile);
pra_ai_reg_audit_report_t pra_ai_reg_audit_all_characters(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_REG_ZERO_FALLBACK_H */

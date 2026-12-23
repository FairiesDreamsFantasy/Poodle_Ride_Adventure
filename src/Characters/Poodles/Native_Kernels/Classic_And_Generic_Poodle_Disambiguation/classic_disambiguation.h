/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_CLASSIC_DISAMBIGUATION_H
#define PRA_PDL_CLASSIC_DISAMBIGUATION_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraPdlIdentityToken {
    PRA_PDL_ID_UNRESOLVED = 0,
    PRA_PDL_ID_ABIGAY_ROSE_KONE = 1,
    PRA_PDL_ID_ANNINNE_AMELIA = 2,
    PRA_PDL_ID_DYMOND_DAISY = 3,
    PRA_PDL_ID_ABIGAIL_MARIGOLD = 4,
    PRA_PDL_ID_CLASSIC_WHITE_A = 5,
    PRA_PDL_ID_CLASSIC_WHITE_AA = 6,
    PRA_PDL_ID_GENERIC_SMALL = 7,
    PRA_PDL_ID_GENERIC_YELLOW = 8
} PraPdlIdentityToken;

typedef enum PraPdlBarkRoutingRule {
    PRA_PDL_BARK_RULE_NONE = 0,
    PRA_PDL_BARK_RULE_BOW_TOGGLEABLE = 1,
    PRA_PDL_BARK_RULE_CLASSIC_A_LOCKED = 2,
    PRA_PDL_BARK_RULE_CLASSIC_AA_LOCKED = 3,
    PRA_PDL_BARK_RULE_GENERIC_SYNTH = 4
} PraPdlBarkRoutingRule;

typedef struct PraPdlIdentityProfile {
    PraPdlIdentityToken token;
    PraPdlBarkRoutingRule bark_rule;
    uint32_t coat_primary_rgb;
    uint32_t coat_accent_rgb;
    uint32_t skin_rgb;
    double gallop_period_ms;
    double petting_gain;
    double shoulder_height_cm;
    bool allow_bow_synthesis;
    bool crafted_standard_a_or_aa;
} PraPdlIdentityProfile;

uint64_t pra_pdl_cls_fnv1a_folded(const char *ascii_name);
PraPdlIdentityToken pra_pdl_cls_disambiguate_slug(const char *slug);
PraPdlIdentityProfile pra_pdl_cls_resolve_profile(PraPdlIdentityToken token);
bool pra_pdl_cls_verify_classic_no_bow(const PraPdlIdentityProfile *profile);
bool pra_pdl_cls_verify_zero_fallback(const char *unknown_slug);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_CLASSIC_DISAMBIGUATION_H */

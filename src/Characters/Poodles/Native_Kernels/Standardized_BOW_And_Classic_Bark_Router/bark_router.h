/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_BARK_ROUTER_H
#define PRA_PDL_BARK_ROUTER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraPdlBarkCharacterId {
    PRA_PDL_BARK_CHAR_UNKNOWN = 0,
    PRA_PDL_BARK_CHAR_ABIGAY = 1,
    PRA_PDL_BARK_CHAR_ANNINNE = 2,
    PRA_PDL_BARK_CHAR_DYMOND = 3,
    PRA_PDL_BARK_CHAR_ABIGAIL = 4,
    PRA_PDL_BARK_CHAR_CLASSIC_WHITE_A = 5,
    PRA_PDL_BARK_CHAR_CLASSIC_WHITE_AA = 6,
    PRA_PDL_BARK_CHAR_OLGA_OLIVIA = 7,
    PRA_PDL_BARK_CHAR_CHLOE = 8
} PraPdlBarkCharacterId;

typedef enum PraPdlBarkSynthesisPath {
    PRA_PDL_BARK_PATH_REJECTED_ZERO_FALLBACK = 0,
    PRA_PDL_BARK_PATH_BOW_STANDARD = 1,
    PRA_PDL_BARK_PATH_CLASSIC_A = 2,
    PRA_PDL_BARK_PATH_CLASSIC_AA = 3,
    PRA_PDL_BARK_PATH_BABYLONIAN_ISOLATED = 4
} PraPdlBarkSynthesisPath;

typedef struct PraPdlBarkRouteSpec {
    PraPdlBarkSynthesisPath path;
    double carrier_hz;
    double warm_subharmonic_hz;
    double peak_gain;
    double echo_tap1_ms;
    double echo_tap2_ms;
    bool allow_bow_toggle;
} PraPdlBarkRouteSpec;

PraPdlBarkRouteSpec pra_pdl_bark_resolve_route(
    PraPdlBarkCharacterId character_id,
    bool user_prefers_classic_toggle
);
double pra_pdl_bark_evaluate_formant_hz(
    const PraPdlBarkRouteSpec *spec,
    double normalized_t
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_BARK_ROUTER_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "bark_router.h"

#include <math.h>

PraPdlBarkRouteSpec pra_pdl_bark_resolve_route(
    PraPdlBarkCharacterId character_id,
    bool user_prefers_classic_toggle
) {
    PraPdlBarkRouteSpec spec;
    spec.path = PRA_PDL_BARK_PATH_REJECTED_ZERO_FALLBACK;
    spec.carrier_hz = 0.0;
    spec.warm_subharmonic_hz = 0.0;
    spec.peak_gain = 0.0;
    spec.echo_tap1_ms = 0.0;
    spec.echo_tap2_ms = 0.0;
    spec.allow_bow_toggle = false;

    switch (character_id) {
        case PRA_PDL_BARK_CHAR_ABIGAY:
            spec.path = user_prefers_classic_toggle ? PRA_PDL_BARK_PATH_CLASSIC_A : PRA_PDL_BARK_PATH_BOW_STANDARD;
            spec.carrier_hz = 685.0;
            spec.warm_subharmonic_hz = 342.5;
            spec.peak_gain = 0.5125; /* +2.5% above 0.5000 baseline */
            spec.echo_tap1_ms = 150.0;
            spec.echo_tap2_ms = 300.0;
            spec.allow_bow_toggle = true;
            break;
        case PRA_PDL_BARK_CHAR_ANNINNE:
            spec.path = user_prefers_classic_toggle ? PRA_PDL_BARK_PATH_CLASSIC_A : PRA_PDL_BARK_PATH_BOW_STANDARD;
            spec.carrier_hz = 650.0;
            spec.warm_subharmonic_hz = 325.0;
            spec.peak_gain = 0.5000;
            spec.echo_tap1_ms = 120.0;
            spec.echo_tap2_ms = 250.0;
            spec.allow_bow_toggle = true;
            break;
        case PRA_PDL_BARK_CHAR_DYMOND:
            spec.path = user_prefers_classic_toggle ? PRA_PDL_BARK_PATH_CLASSIC_AA : PRA_PDL_BARK_PATH_BOW_STANDARD;
            spec.carrier_hz = 590.0;
            spec.warm_subharmonic_hz = 295.0;
            spec.peak_gain = 0.5000;
            spec.echo_tap1_ms = 150.0;
            spec.echo_tap2_ms = 300.0;
            spec.allow_bow_toggle = true;
            break;
        case PRA_PDL_BARK_CHAR_ABIGAIL:
            spec.path = user_prefers_classic_toggle ? PRA_PDL_BARK_PATH_CLASSIC_AA : PRA_PDL_BARK_PATH_BOW_STANDARD;
            spec.carrier_hz = 715.0;
            spec.warm_subharmonic_hz = 357.5;
            spec.peak_gain = 0.5000;
            spec.echo_tap1_ms = 150.0;
            spec.echo_tap2_ms = 300.0;
            spec.allow_bow_toggle = true;
            break;
        case PRA_PDL_BARK_CHAR_CLASSIC_WHITE_A:
            /* Classic white poodles NEVER force BOW synthesis */
            spec.path = PRA_PDL_BARK_PATH_CLASSIC_A;
            spec.carrier_hz = 640.0;
            spec.warm_subharmonic_hz = 320.0;
            spec.peak_gain = 0.5000;
            spec.echo_tap1_ms = 150.0;
            spec.echo_tap2_ms = 300.0;
            spec.allow_bow_toggle = false;
            break;
        case PRA_PDL_BARK_CHAR_CLASSIC_WHITE_AA:
            spec.path = PRA_PDL_BARK_PATH_CLASSIC_AA;
            spec.carrier_hz = 610.0;
            spec.warm_subharmonic_hz = 305.0;
            spec.peak_gain = 0.5000;
            spec.echo_tap1_ms = 150.0;
            spec.echo_tap2_ms = 300.0;
            spec.allow_bow_toggle = false;
            break;
        case PRA_PDL_BARK_CHAR_OLGA_OLIVIA:
        case PRA_PDL_BARK_CHAR_CHLOE:
            spec.path = PRA_PDL_BARK_PATH_BABYLONIAN_ISOLATED;
            break;
        case PRA_PDL_BARK_CHAR_UNKNOWN:
        default:
            /* Strict Zero-Fallback Policy */
            spec.path = PRA_PDL_BARK_PATH_REJECTED_ZERO_FALLBACK;
            break;
    }
    return spec;
}

double pra_pdl_bark_evaluate_formant_hz(const PraPdlBarkRouteSpec *spec, double normalized_t) {
    if (!spec || spec->carrier_hz <= 0.0) return 0.0;
    double u = (normalized_t < 0.0) ? 0.0 : (normalized_t > 1.0 ? 1.0 : normalized_t);
    double glide = (spec->path == PRA_PDL_BARK_PATH_BOW_STANDARD)
        ? (1.0 + 0.14 * sin(3.14159265358979323846 * u))
        : (1.0 - 0.08 * u);
    return spec->carrier_hz * glide;
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "classic_disambiguation.h"

#include <ctype.h>
#include <string.h>

static char fold_ascii_char(unsigned char ch) {
    if (ch >= 'A' && ch <= 'Z') return (char)(ch + ('a' - 'A'));
    if (ch == ' ' || ch == '-') return '_';
    return (char)ch;
}

static bool ascii_folded_equals(const char *a, const char *b) {
    if (!a || !b) return false;
    while (*a != '\0' && *b != '\0') {
        if (fold_ascii_char((unsigned char)*a) != fold_ascii_char((unsigned char)*b)) {
            return false;
        }
        ++a;
        ++b;
    }
    return (*a == '\0') && (*b == '\0');
}

uint64_t pra_pdl_cls_fnv1a_folded(const char *ascii_name) {
    uint64_t h = 14695981039346656037ULL;
    if (!ascii_name) return h;
    for (const char *p = ascii_name; *p != '\0'; ++p) {
        h ^= (uint64_t)(unsigned char)fold_ascii_char((unsigned char)*p);
        h *= 1099511628211ULL;
    }
    return h;
}

PraPdlIdentityToken pra_pdl_cls_disambiguate_slug(const char *slug) {
    if (!slug || slug[0] == '\0') return PRA_PDL_ID_UNRESOLVED;
    if (ascii_folded_equals(slug, "abigay_rose_kone") || ascii_folded_equals(slug, "abigay")) {
        return PRA_PDL_ID_ABIGAY_ROSE_KONE;
    }
    if (ascii_folded_equals(slug, "anninne_amelia_rose_julisus") || ascii_folded_equals(slug, "anninne_amelia")) {
        return PRA_PDL_ID_ANNINNE_AMELIA;
    }
    if (ascii_folded_equals(slug, "dymond_daisy_qin_reynolds") || ascii_folded_equals(slug, "dymond")) {
        return PRA_PDL_ID_DYMOND_DAISY;
    }
    if (ascii_folded_equals(slug, "abigail_marigold_kenyatta") || ascii_folded_equals(slug, "abigail")) {
        return PRA_PDL_ID_ABIGAIL_MARIGOLD;
    }
    if (ascii_folded_equals(slug, "classic_white_a") || ascii_folded_equals(slug, "classic_white_poodle")) {
        return PRA_PDL_ID_CLASSIC_WHITE_A;
    }
    if (ascii_folded_equals(slug, "classic_white_aa")) {
        return PRA_PDL_ID_CLASSIC_WHITE_AA;
    }
    if (ascii_folded_equals(slug, "generic_small") || ascii_folded_equals(slug, "small_poodle")) {
        return PRA_PDL_ID_GENERIC_SMALL;
    }
    if (ascii_folded_equals(slug, "generic_yellow") || ascii_folded_equals(slug, "yellow_poodle")) {
        return PRA_PDL_ID_GENERIC_YELLOW;
    }
    return PRA_PDL_ID_UNRESOLVED;
}

PraPdlIdentityProfile pra_pdl_cls_resolve_profile(PraPdlIdentityToken token) {
    PraPdlIdentityProfile p;
    p.token = PRA_PDL_ID_UNRESOLVED;
    p.bark_rule = PRA_PDL_BARK_RULE_NONE;
    p.coat_primary_rgb = 0u;
    p.coat_accent_rgb = 0u;
    p.skin_rgb = 0u;
    p.gallop_period_ms = 0.0;
    p.petting_gain = 0.0;
    p.shoulder_height_cm = 0.0;
    p.allow_bow_synthesis = false;
    p.crafted_standard_a_or_aa = false;

    switch (token) {
        case PRA_PDL_ID_ABIGAY_ROSE_KONE:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_BOW_TOGGLEABLE;
            p.coat_primary_rgb = 0xF8F4F0u;
            p.coat_accent_rgb = 0xE8B4B8u;
            p.skin_rgb = 0xEEC4A8u;
            p.gallop_period_ms = 400.0;
            p.petting_gain = 1.040;
            p.shoulder_height_cm = 43.5;
            p.allow_bow_synthesis = true;
            p.crafted_standard_a_or_aa = true;
            break;
        case PRA_PDL_ID_ANNINNE_AMELIA:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_BOW_TOGGLEABLE;
            p.coat_primary_rgb = 0xEDE0D4u;
            p.coat_accent_rgb = 0xB83A14u;
            p.skin_rgb = 0xD2A072u;
            p.gallop_period_ms = 400.0;
            p.petting_gain = 1.040;
            p.shoulder_height_cm = 42.0;
            p.allow_bow_synthesis = true;
            p.crafted_standard_a_or_aa = true;
            break;
        case PRA_PDL_ID_DYMOND_DAISY:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_BOW_TOGGLEABLE;
            p.coat_primary_rgb = 0xF7EDE2u;
            p.coat_accent_rgb = 0xF2D479u;
            p.skin_rgb = 0xFED6AAu;
            p.gallop_period_ms = 400.0;
            p.petting_gain = 1.040;
            p.shoulder_height_cm = 41.5;
            p.allow_bow_synthesis = true;
            p.crafted_standard_a_or_aa = true;
            break;
        case PRA_PDL_ID_ABIGAIL_MARIGOLD:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_BOW_TOGGLEABLE;
            p.coat_primary_rgb = 0xF3E2BAu;
            p.coat_accent_rgb = 0xE2A83Cu;
            p.skin_rgb = 0xFFD5B8u;
            p.gallop_period_ms = 300.0;
            p.petting_gain = 1.050;
            p.shoulder_height_cm = 40.5;
            p.allow_bow_synthesis = true;
            p.crafted_standard_a_or_aa = true;
            break;
        case PRA_PDL_ID_CLASSIC_WHITE_A:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_CLASSIC_A_LOCKED;
            p.coat_primary_rgb = 0xFAFAFAu;
            p.coat_accent_rgb = 0xE0E0E0u;
            p.skin_rgb = 0xF2C8B0u;
            p.gallop_period_ms = 400.0;
            p.petting_gain = 1.000;
            p.shoulder_height_cm = 42.0;
            p.allow_bow_synthesis = false;
            p.crafted_standard_a_or_aa = false;
            break;
        case PRA_PDL_ID_CLASSIC_WHITE_AA:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_CLASSIC_AA_LOCKED;
            p.coat_primary_rgb = 0xF8F8FAu;
            p.coat_accent_rgb = 0xD8DCE4u;
            p.skin_rgb = 0xF2C8B0u;
            p.gallop_period_ms = 300.0;
            p.petting_gain = 1.000;
            p.shoulder_height_cm = 41.0;
            p.allow_bow_synthesis = false;
            p.crafted_standard_a_or_aa = false;
            break;
        case PRA_PDL_ID_GENERIC_SMALL:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_GENERIC_SYNTH;
            p.coat_primary_rgb = 0xE8E4DFu;
            p.coat_accent_rgb = 0xC8C0B8u;
            p.skin_rgb = 0xE8BEA6u;
            p.gallop_period_ms = 380.0;
            p.petting_gain = 1.000;
            p.shoulder_height_cm = 31.0;
            p.allow_bow_synthesis = false;
            p.crafted_standard_a_or_aa = false;
            break;
        case PRA_PDL_ID_GENERIC_YELLOW:
            p.token = token;
            p.bark_rule = PRA_PDL_BARK_RULE_GENERIC_SYNTH;
            p.coat_primary_rgb = 0xF4DA78u;
            p.coat_accent_rgb = 0xDFB848u;
            p.skin_rgb = 0xE8BEA6u;
            p.gallop_period_ms = 410.0;
            p.petting_gain = 1.000;
            p.shoulder_height_cm = 39.0;
            p.allow_bow_synthesis = false;
            p.crafted_standard_a_or_aa = false;
            break;
        case PRA_PDL_ID_UNRESOLVED:
        default:
            break;
    }
    return p;
}

bool pra_pdl_cls_verify_classic_no_bow(const PraPdlIdentityProfile *profile) {
    if (!profile) return false;
    if (profile->token == PRA_PDL_ID_CLASSIC_WHITE_A) {
        return !profile->allow_bow_synthesis && profile->bark_rule == PRA_PDL_BARK_RULE_CLASSIC_A_LOCKED;
    }
    if (profile->token == PRA_PDL_ID_CLASSIC_WHITE_AA) {
        return !profile->allow_bow_synthesis && profile->bark_rule == PRA_PDL_BARK_RULE_CLASSIC_AA_LOCKED;
    }
    return true;
}

bool pra_pdl_cls_verify_zero_fallback(const char *unknown_slug) {
    return pra_pdl_cls_disambiguate_slug(unknown_slug) == PRA_PDL_ID_UNRESOLVED;
}

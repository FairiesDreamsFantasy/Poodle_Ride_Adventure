/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_guard.h"

#include <stddef.h>

static char ascii_lower(char c) {
    if (c >= 'A' && c <= 'Z') {
        return (char)(c - 'A' + 'a');
    }
    return c;
}

static bool str_eq_ci(const char *a, const char *b) {
    if (!a || !b) return false;
    while (*a && *b) {
        if (ascii_lower(*a) != ascii_lower(*b)) return false;
        ++a;
        ++b;
    }
    return (*a == '\0' && *b == '\0');
}

uint64_t pra_rdr_guard_fnv1a_ascii_lower(const char *name) {
    uint64_t h = UINT64_C(14695981039346656037);
    if (!name) return h;
    for (size_t i = 0; name[i] != '\0'; ++i) {
        uint8_t ch = (uint8_t)ascii_lower(name[i]);
        h ^= (uint64_t)ch;
        h *= UINT64_C(1099511628211);
    }
    return h;
}

PraRdrGuardVerdict pra_rdr_guard_disambiguate(const char *name_or_id) {
    PraRdrGuardVerdict v = {
        PRA_RDR_KEY_UNKNOWN,
        pra_rdr_guard_fnv1a_ascii_lower(name_or_id),
        false,
        false,
        false,
        false,
        false,
        false
    };
    if (!name_or_id) return v;

    if (str_eq_ci(name_or_id, "fairy-rider") || str_eq_ci(name_or_id, "fairy_rider") || str_eq_ci(name_or_id, "fairy rider")) {
        v.key = PRA_RDR_KEY_FAIRY_RIDER;
    } else if (str_eq_ci(name_or_id, "mary")) {
        v.key = PRA_RDR_KEY_MARY;
    } else if (str_eq_ci(name_or_id, "edward")) {
        v.key = PRA_RDR_KEY_EDWARD;
    } else if (str_eq_ci(name_or_id, "george") || str_eq_ci(name_or_id, "george_blake") || str_eq_ci(name_or_id, "george blake")) {
        v.key = PRA_RDR_KEY_GEORGE_BLAKE;
    } else if (str_eq_ci(name_or_id, "angela") || str_eq_ci(name_or_id, "angela_blake") || str_eq_ci(name_or_id, "angela blake")) {
        v.key = PRA_RDR_KEY_ANGELA_BLAKE;
    } else if (str_eq_ci(name_or_id, "sean") || str_eq_ci(name_or_id, "sean_white") || str_eq_ci(name_or_id, "sean white")) {
        v.key = PRA_RDR_KEY_SEAN_WHITE;
    } else if (str_eq_ci(name_or_id, "shannon") || str_eq_ci(name_or_id, "shannon_white") || str_eq_ci(name_or_id, "shannon white")) {
        v.key = PRA_RDR_KEY_SHANNON_WHITE;
    } else if (str_eq_ci(name_or_id, "femmy")) {
        v.key = PRA_RDR_KEY_FEMMY;
    } else if (str_eq_ci(name_or_id, "philip")) {
        v.key = PRA_RDR_KEY_PHILIP_UNCATEGORIZED;
        v.is_selectable = true;
        v.is_babylon_free = false;
        v.is_uncategorized_preserved = true;
        v.allow_primary_pov = true;
        v.allow_primary_mount = true;
        return v;
    } else if (str_eq_ci(name_or_id, "priscilla")) {
        v.key = PRA_RDR_KEY_PRISCILLA_QUARANTINED;
        v.is_selectable = false;
        v.is_babylon_free = false;
        v.is_babylonian_quarantined = true;
        v.allow_primary_pov = false;
        v.allow_primary_mount = false;
        return v;
    }

    if (v.key >= PRA_RDR_KEY_FAIRY_RIDER && v.key <= PRA_RDR_KEY_FEMMY) {
        v.is_selectable = true;
        v.is_babylon_free = true;
        v.allow_primary_pov = true;
        v.allow_primary_mount = true;
    }
    return v;
}

bool pra_rdr_guard_verify_isolation(const PraRdrGuardVerdict *verdict) {
    if (!verdict) return false;
    if (verdict->key == PRA_RDR_KEY_PRISCILLA_QUARANTINED) {
        return verdict->is_babylonian_quarantined &&
               !verdict->is_babylon_free &&
               !verdict->allow_primary_pov &&
               !verdict->allow_primary_mount;
    }
    if (verdict->key == PRA_RDR_KEY_PHILIP_UNCATEGORIZED) {
        return verdict->is_uncategorized_preserved &&
               !verdict->is_babylon_free &&
               !verdict->is_babylonian_quarantined;
    }
    if (verdict->key >= PRA_RDR_KEY_FAIRY_RIDER && verdict->key <= PRA_RDR_KEY_FEMMY) {
        return verdict->is_babylon_free && !verdict->is_babylonian_quarantined;
    }
    return verdict->key == PRA_RDR_KEY_UNKNOWN && !verdict->is_selectable;
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_ZERO_FALLBACK_GUARD_H
#define PRA_RDR_ZERO_FALLBACK_GUARD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraRdrResolvedKey {
    PRA_RDR_KEY_UNKNOWN = -1,
    PRA_RDR_KEY_FAIRY_RIDER = 0,
    PRA_RDR_KEY_MARY = 1,
    PRA_RDR_KEY_EDWARD = 2,
    PRA_RDR_KEY_GEORGE_BLAKE = 3,
    PRA_RDR_KEY_ANGELA_BLAKE = 4,
    PRA_RDR_KEY_SEAN_WHITE = 5,
    PRA_RDR_KEY_SHANNON_WHITE = 6,
    PRA_RDR_KEY_FEMMY = 7,
    PRA_RDR_KEY_PHILIP_UNCATEGORIZED = 8,
    PRA_RDR_KEY_PRISCILLA_QUARANTINED = 99
} PraRdrResolvedKey;

typedef struct PraRdrGuardVerdict {
    PraRdrResolvedKey key;
    uint64_t fnv1a_hash;
    bool is_selectable;
    bool is_babylon_free;
    bool is_uncategorized_preserved;
    bool is_babylonian_quarantined;
    bool allow_primary_pov;
    bool allow_primary_mount;
} PraRdrGuardVerdict;

uint64_t pra_rdr_guard_fnv1a_ascii_lower(const char *name);

PraRdrGuardVerdict pra_rdr_guard_disambiguate(const char *name_or_id);

bool pra_rdr_guard_verify_isolation(const PraRdrGuardVerdict *verdict);

#ifdef __cplusplus
}
#endif

#endif /* PRA_RDR_ZERO_FALLBACK_GUARD_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_ARCHWAY_KEYSTONE_H
#define PRA_BB_ARCHWAY_KEYSTONE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_ARCH_STD_SPAN_FT 16.0
#define PRA_BB_ARCH_KEYSTONE_MU 0.62
#define PRA_BB_ARCH_MIN_SAFETY 1.50

typedef struct PraBbArchState {
    double thrust_kn;
    double keystone_compressive_mpa;
    bool clear_opening_ok;
} PraBbArchState;

PraBbArchState pra_bb_arch_eval(double span_ft, double rise_ft, double crown_load_kn);
bool pra_bb_arch_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_ARCHWAY_KEYSTONE_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_CLG_JOIST_H
#define PRA_BB_CLG_JOIST_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_CLG_JOIST_SPA_FT 16.0
#define PRA_BB_CLG_MAX_ANCHOR_KG 85.0
#define PRA_BB_CLG_DEF_LIMIT 240.0

typedef struct PraBbClgJstState {
    double midspan_moment_knm;
    double anchor_safety_ratio;
    bool joist_structurally_ok;
} PraBbClgJstState;

PraBbClgJstState pra_bb_clg_jst_eval(double joist_span_ft, double dead_load_kpa, double chandelier_kg);
bool pra_bb_clg_jst_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_CLG_JOIST_H */

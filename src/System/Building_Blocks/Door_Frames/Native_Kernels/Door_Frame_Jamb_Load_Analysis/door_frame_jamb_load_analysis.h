/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOOR_FRAME_JAMB_H
#define PRA_BB_DOOR_FRAME_JAMB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DFR_FRAME_W_FT 20.0
#define PRA_BB_DFR_OPEN_H_FT 20.0
#define PRA_BB_DFR_ALLOW_DEF_RATIO 360.0

typedef struct PraBbDfrState {
    double midspan_deflection_mm;
    double jamb_bearing_kpa;
    bool deflection_safe;
} PraBbDfrState;

PraBbDfrState pra_bb_dfr_eval(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa);
bool pra_bb_dfr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOOR_FRAME_JAMB_H */

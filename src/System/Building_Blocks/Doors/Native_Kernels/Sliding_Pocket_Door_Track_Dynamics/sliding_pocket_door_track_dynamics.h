/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOR_SLIDE_H
#define PRA_BB_DOR_SLIDE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DOR_ROLLER_MU 0.025
#define PRA_BB_DOR_MAX_SPEED_FPS 4.5
#define PRA_BB_DOR_GRAVITY 9.80665

typedef struct PraBbDorSldState {
    double net_accel_mps2;
    double stop_energy_j;
    bool track_motion_safe;
} PraBbDorSldState;

PraBbDorSldState pra_bb_dor_sld_eval(double door_mass_kg, double drive_force_n, double track_pos_01);
bool pra_bb_dor_sld_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOR_SLIDE_H */

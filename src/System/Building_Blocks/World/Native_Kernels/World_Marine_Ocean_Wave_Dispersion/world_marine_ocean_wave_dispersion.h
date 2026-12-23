/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_OCEAN_H
#define PRA_BB_WLD_OCEAN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_SEAWATER_RHO 1025.0
#define PRA_BB_WLD_G 9.80665
#define PRA_BB_WLD_ATM_KPA 101.325

typedef struct PraBbWldOcnState {
    double phase_speed_mps;
    double bottom_pressure_kpa;
    bool deep_water_regime;
} PraBbWldOcnState;

PraBbWldOcnState pra_bb_wld_ocn_eval(double wavelength_m, double water_depth_m, double wave_height_m);
bool pra_bb_wld_ocn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_OCEAN_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WALL_ACOUSTIC_STL_H
#define PRA_BB_WALL_ACOUSTIC_STL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WAL_MASS_COEFF 14.5
#define PRA_BB_WAL_REF_OFFSET 47.2
#define PRA_BB_WAL_FOAM_BONUS_DB 6.5

typedef struct PraBbWalState {
    double stl_db;
    double echo_reduction_db;
    bool barrier_effective;
} PraBbWalState;

PraBbWalState pra_bb_wal_eval(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft);
bool pra_bb_wal_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WALL_ACOUSTIC_STL_H */

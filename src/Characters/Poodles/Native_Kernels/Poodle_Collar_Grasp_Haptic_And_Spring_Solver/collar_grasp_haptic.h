/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_COLLAR_GRASP_HAPTIC_H
#define PRA_PDL_COLLAR_GRASP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct PraPdlCollarStrapSpec {
    double stiffness_n_per_m;
    double damping_n_s_per_m;
    double rest_slack_m;
    double yield_load_n;
} PraPdlCollarStrapSpec;

typedef struct PraPdlGraspSolution {
    double tensile_force_n;
    double safety_factor;
    double haptic_low_freq_01;
    double haptic_high_freq_01;
    double head_y_m;
    double rider_lean_y_m;
    bool grasp_engaged;
    bool over_yield_warning;
} PraPdlGraspSolution;

PraPdlCollarStrapSpec pra_pdl_grasp_default_strap(bool leather_strap);
PraPdlGraspSolution pra_pdl_grasp_solve(
    const PraPdlCollarStrapSpec *strap,
    double hand_displacement_m,
    double hand_velocity_mps,
    double poodle_y_m,
    double rider_lean_y_m,
    bool is_crafted_poodle,
    bool grasping
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_COLLAR_GRASP_HAPTIC_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "collar_grasp_haptic.h"

#include <math.h>

PraPdlCollarStrapSpec pra_pdl_grasp_default_strap(bool leather_strap) {
    if (leather_strap) {
        return (PraPdlCollarStrapSpec){640.0, 26.0, 0.045, 780.0};
    }
    return (PraPdlCollarStrapSpec){480.0, 19.0, 0.055, 620.0};
}

PraPdlGraspSolution pra_pdl_grasp_solve(
    const PraPdlCollarStrapSpec *strap,
    double hand_displacement_m,
    double hand_velocity_mps,
    double poodle_y_m,
    double rider_lean_y_m,
    bool is_crafted_poodle,
    bool grasping
) {
    PraPdlGraspSolution out = {0.0, 99.0, 0.0, 0.0, poodle_y_m, rider_lean_y_m, false, false};
    if (!is_crafted_poodle || !grasping) {
        return out;
    }
    PraPdlCollarStrapSpec sp = strap ? *strap : pra_pdl_grasp_default_strap(true);
    double stretch = fmax(0.0, hand_displacement_m - sp.rest_slack_m);
    double force = 0.0;
    if (stretch > 0.0) {
        force = fmax(0.0, sp.stiffness_n_per_m * stretch + sp.damping_n_s_per_m * hand_velocity_mps);
    }
    double yield_n = fmax(50.0, sp.yield_load_n);
    double load_ratio = fmin(1.5, force / yield_n);

    out.tensile_force_n = force;
    out.safety_factor = (force > 1e-6) ? (yield_n / force) : 99.0;
    out.haptic_low_freq_01 = fmax(0.0, fmin(1.0, 0.85 * load_ratio));
    out.haptic_high_freq_01 = fmax(0.0, fmin(1.0, 0.45 * load_ratio + 0.12 * fmin(1.0, fabs(hand_velocity_mps))));
    /* Head Stability: head_y remains strictly coupled to poodle_y_m */
    out.head_y_m = poodle_y_m;
    out.rider_lean_y_m = rider_lean_y_m;
    out.grasp_engaged = true;
    out.over_yield_warning = force > yield_n;
    return out;
}

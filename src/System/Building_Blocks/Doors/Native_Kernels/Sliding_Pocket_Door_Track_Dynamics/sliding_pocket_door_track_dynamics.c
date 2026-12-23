/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "sliding_pocket_door_track_dynamics.h"

#include <math.h>

PraBbDorSldState pra_bb_dor_sld_eval(double door_mass_kg, double drive_force_n, double track_pos_01) {
    PraBbDorSldState out;
    double m = door_mass_kg < 5.0 ? 5.0 : door_mass_kg;
    double f_fric = PRA_BB_DOR_ROLLER_MU * m * PRA_BB_DOR_GRAVITY;
    out.net_accel_mps2 = (drive_force_n - f_fric) / m;
    double clamped_p = track_pos_01 < 0.0 ? 0.0 : (track_pos_01 > 1.0 ? 1.0 : track_pos_01);
    out.stop_energy_j = 0.5 * m * (PRA_BB_DOR_MAX_SPEED_FPS * 0.3048) * (PRA_BB_DOR_MAX_SPEED_FPS * 0.3048) * (1.0 - clamped_p * 0.3);
    out.track_motion_safe = (out.net_accel_mps2 >= 0.0) && (out.stop_energy_j < 120.0);
    return out;
}

bool pra_bb_dor_sld_verify_invariants(void) {
    PraBbDorSldState p = pra_bb_dor_sld_eval(40.0, 35.0, 0.5);
    return p.track_motion_safe && p.net_accel_mps2 > 0.4;
}

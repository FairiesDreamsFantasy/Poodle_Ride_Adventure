/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rasta_manor_lobby_elevator_dynamics.h"

#include <math.h>

PraBbElvState pra_bb_elv_eval(double target_floor, double current_y_ft, double door_gap_px) {
    PraBbElvState out;
    double fl = target_floor < 0.0 ? 0.0 : (target_floor > 2.0 ? 2.0 : target_floor);
    double target_y = fl * 14.0;
    double err = target_y - current_y_ft;
    bool doors_closed = (door_gap_px <= 0.5);
    out.doors_interlocked = doors_closed;
    double raw_v = doors_closed ? (err * 0.65) : 0.0;
    if (raw_v > 6.5) raw_v = 6.5;
    if (raw_v < -6.5) raw_v = -6.5;
    out.hoist_velocity_fps = raw_v;
    out.beep_freq_hz = PRA_BB_ELV_HUM_HZ + fl * 220.0 + (fabs(err) < 0.25 ? 440.0 : 0.0);
    return out;
}

bool pra_bb_elv_verify_invariants(void) {
    PraBbElvState p = pra_bb_elv_eval(2.0, 0.0, 0.0);
    return p.doors_interlocked && fabs(PRA_BB_ELV_CAB_W_FT - 12.0) < 1e-9 && p.hoist_velocity_fps > 4.0;
}

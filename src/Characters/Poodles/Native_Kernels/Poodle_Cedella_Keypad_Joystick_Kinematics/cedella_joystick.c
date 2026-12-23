/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "cedella_joystick.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

double pra_pdl_cedella_wrap_deg(double deg) {
    double w = fmod(deg, 360.0);
    if (w < 0.0) w += 360.0;
    return w;
}

PraPdlCompassOctant pra_pdl_cedella_octant_of(double deg) {
    double w = pra_pdl_cedella_wrap_deg(deg + 22.5);
    uint32_t idx = (uint32_t)floor(w / PRA_PDL_CEDELLA_OCTANT_DEG) & 7u;
    return (PraPdlCompassOctant)idx;
}

/* Bitmask bits matching digits: bit k => numpad key k (bits 1,2,3,4,6,7,8,9) */
PraPdlCedellaStepResult pra_pdl_cedella_step_numpad(
    PraPdlCedellaState *st,
    uint8_t numpad_digits_mask,
    double move_speed_units_per_s,
    double dt_s
) {
    PraPdlCedellaStepResult res = {0.0, 0.0, 0.0, false, PRA_PDL_COMPASS_N, true};
    if (!st || dt_s <= 0.0) {
        if (st) {
            res.next_x = st->pos_x;
            res.next_y = st->pos_y;
            res.next_heading_deg = st->heading_deg;
            res.new_octant = pra_pdl_cedella_octant_of(st->heading_deg);
        }
        return res;
    }

    double dt = fmin(0.1, dt_s);
    double rot_dir = 0.0;
    if (numpad_digits_mask & (1u << 4)) rot_dir -= 1.0; /* Numpad 4: rotate CCW/Left */
    if (numpad_digits_mask & (1u << 6)) rot_dir += 1.0; /* Numpad 6: rotate CW/Right */
    st->heading_deg = pra_pdl_cedella_wrap_deg(st->heading_deg + rot_dir * PRA_PDL_CEDELLA_ROT_DEG_PER_SEC * dt);

    PraPdlCompassOctant oct = pra_pdl_cedella_octant_of(st->heading_deg);
    if (oct != st->last_announced_octant) {
        res.octant_crossed = true;
        st->last_announced_octant = oct;
    }
    res.new_octant = oct;

    double fwd = 0.0;
    double strafe = 0.0;
    if (numpad_digits_mask & (1u << 8)) fwd += 1.0;
    if (numpad_digits_mask & (1u << 2)) fwd -= 1.0;
    if (numpad_digits_mask & (1u << 7)) { fwd += 0.7071067811865475; strafe -= 0.7071067811865475; }
    if (numpad_digits_mask & (1u << 9)) { fwd += 0.7071067811865475; strafe += 0.7071067811865475; }
    if (numpad_digits_mask & (1u << 1)) { fwd -= 0.7071067811865475; strafe -= 0.7071067811865475; }
    if (numpad_digits_mask & (1u << 3)) { fwd -= 0.7071067811865475; strafe += 0.7071067811865475; }

    double mag = hypot(fwd, strafe);
    if (mag > 1.0) {
        fwd /= mag;
        strafe /= mag;
    }
    double rad = st->heading_deg * (M_PI / 180.0);
    double vx = (fwd * sin(rad) + strafe * cos(rad)) * move_speed_units_per_s;
    double vy = (fwd * cos(rad) - strafe * sin(rad)) * move_speed_units_per_s;

    /* Non-snapping continuous integration */
    st->pos_x += vx * dt;
    st->pos_y += vy * dt;

    res.next_x = st->pos_x;
    res.next_y = st->pos_y;
    res.next_heading_deg = st->heading_deg;
    res.bypassed_grid_snap = true;
    return res;
}

PraPdlCedellaStepResult pra_pdl_cedella_step_discrete_arrow(
    PraPdlCedellaState *st,
    int32_t turn_steps_45,
    int32_t move_step_sign,
    double grid_unit
) {
    PraPdlCedellaStepResult res = {0.0, 0.0, 0.0, false, PRA_PDL_COMPASS_N, false};
    if (!st) return res;

    if (turn_steps_45 != 0) {
        double snapped = round(st->heading_deg / PRA_PDL_CEDELLA_OCTANT_DEG) * PRA_PDL_CEDELLA_OCTANT_DEG;
        st->heading_deg = pra_pdl_cedella_wrap_deg(snapped + (double)turn_steps_45 * PRA_PDL_CEDELLA_OCTANT_DEG);
        PraPdlCompassOctant oct = pra_pdl_cedella_octant_of(st->heading_deg);
        res.octant_crossed = (oct != st->last_announced_octant);
        st->last_announced_octant = oct;
        res.new_octant = oct;
    } else {
        res.new_octant = st->last_announced_octant;
    }

    if (move_step_sign != 0) {
        double rad = st->heading_deg * (M_PI / 180.0);
        double unit = fmax(0.1, grid_unit);
        st->pos_x += (double)(move_step_sign > 0 ? 1 : -1) * sin(rad) * unit;
        st->pos_y += (double)(move_step_sign > 0 ? 1 : -1) * cos(rad) * unit;
    }

    res.next_x = st->pos_x;
    res.next_y = st->pos_y;
    res.next_heading_deg = st->heading_deg;
    res.bypassed_grid_snap = false;
    return res;
}

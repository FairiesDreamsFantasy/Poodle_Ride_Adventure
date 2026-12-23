/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "tea_room_clearance.h"

#include <math.h>

double pra_pdl_tea_circle_aabb_clearance(
    double px_ft,
    double py_ft,
    double radius_ft,
    const PraPdlTeaTable *table
) {
    if (!table) return 999.0;
    double cx = fmax(table->center_x_ft - table->half_w_ft,
                    fmin(px_ft, table->center_x_ft + table->half_w_ft));
    double cy = fmax(table->center_y_ft - table->half_h_ft,
                    fmin(py_ft, table->center_y_ft + table->half_h_ft));
    double dx = px_ft - cx;
    double dy = py_ft - cy;
    return hypot(dx, dy) - fmax(0.5, radius_ft);
}

bool pra_pdl_tea_table_respects_corridor(const PraPdlTeaTable *table, double poodle_radius_ft) {
    if (!table) return false;
    double r = fmax(1.0, poodle_radius_ft);
    double clr = pra_pdl_tea_circle_aabb_clearance(
        table->center_x_ft,
        PRA_PDL_TEA_CORRIDOR_Y_FT,
        r,
        table
    );
    return clr >= (PRA_PDL_TEA_CORRIDOR_HALF_FT * 0.5);
}

bool pra_pdl_tea_doorway_valid(const PraPdlTeaDoorway *door) {
    if (!door || door->door == PRA_PDL_DOOR_NONE) return false;
    if (door->threshold_span_ft < PRA_PDL_TEA_DOOR_MIN_FT ||
        door->threshold_span_ft > PRA_PDL_TEA_DOOR_MAX_FT) {
        return false;
    }
    return (door->max_x_ft > door->min_x_ft) && (door->max_y_ft > door->min_y_ft);
}

PraPdlTeaDoor pra_pdl_tea_check_door_trigger(
    double px_ft,
    double py_ft,
    double radius_ft,
    const PraPdlTeaDoorway *east_door,
    const PraPdlTeaDoorway *south_door
) {
    double r = fmax(0.0, radius_ft);
    if (pra_pdl_tea_doorway_valid(east_door)) {
        if (px_ft + r >= east_door->min_x_ft && px_ft - r <= east_door->max_x_ft &&
            py_ft + r >= east_door->min_y_ft && py_ft - r <= east_door->max_y_ft) {
            return PRA_PDL_DOOR_EAST;
        }
    }
    if (pra_pdl_tea_doorway_valid(south_door)) {
        if (px_ft + r >= south_door->min_x_ft && px_ft - r <= south_door->max_x_ft &&
            py_ft + r >= south_door->min_y_ft && py_ft - r <= south_door->max_y_ft) {
            return PRA_PDL_DOOR_SOUTH;
        }
    }
    return PRA_PDL_DOOR_NONE;
}

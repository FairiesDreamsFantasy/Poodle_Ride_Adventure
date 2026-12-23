/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file rasta_manor_mechanisms.c
 * @brief Deterministic C11 thermal hydraulics for the Rasta-Manor Dishwasher
 *        Room, Northeast Lobby Elevator motion & door state machine, and
 *        Tea Room 30-40 ft doorway + Y=200 corridor clearance auditor.
 */

#include "rasta_manor_mechanisms.h"
#include <math.h>
#include <string.h>

#define PRA_MANOR_EPS 1.0e-9

int32_t pra_manor_dishwasher_init(PraDishwasherRoom *room, uint32_t bay_count) {
    if (!room || bay_count == 0u || bay_count > PRA_DISHWASHER_MAX_UNITS) {
        return PRA_MANOR_ERR_INVALID_ARG;
    }
    memset(room, 0, sizeof(*room));
    /* Protected craftsmanship default: red valve "Hot water supply On/Off" renders "ON" */
    room->hot_water_valve_on = 1;
    room->supply_temp_f = 135.0;
    room->supply_pressure_psi = 55.0;
    room->ambient_temp_f = 70.0;
    room->bay_count = bay_count;

    for (uint32_t i = 0u; i < bay_count; ++i) {
        room->bays[i].bay_index = i;
        room->bays[i].pipe_length_ft = 6.0 + 4.5 * (double)i;
        room->bays[i].insulation_thickness_in = 0.75;
        room->bays[i].cycle_running = 1u;
    }
    return pra_manor_dishwasher_solve_hydraulics(room);
}

int32_t pra_manor_dishwasher_set_valve(PraDishwasherRoom *room, int32_t on_state) {
    if (!room) return PRA_MANOR_ERR_INVALID_ARG;
    room->hot_water_valve_on = on_state ? 1 : 0;
    return pra_manor_dishwasher_solve_hydraulics(room);
}

const char *pra_manor_dishwasher_valve_label(const PraDishwasherRoom *room) {
    if (!room) return "OFF";
    return room->hot_water_valve_on ? "ON" : "OFF";
}

int32_t pra_manor_dishwasher_solve_hydraulics(PraDishwasherRoom *room) {
    if (!room) return PRA_MANOR_ERR_INVALID_ARG;

    uint32_t active_bays = 0u;
    for (uint32_t i = 0u; i < room->bay_count; ++i) {
        if (room->bays[i].cycle_running) active_bays++;
    }

    for (uint32_t i = 0u; i < room->bay_count; ++i) {
        PraDishwasherBay *b = &room->bays[i];
        if (!room->hot_water_valve_on || !b->cycle_running) {
            b->flow_gpm = 0.0;
            b->pressure_psi = 0.0;
            b->inlet_temp_f = room->ambient_temp_f;
            b->outlet_temp_f = room->ambient_temp_f;
            continue;
        }
        /* Darcy-Weisbach simplified branch head-loss for 0.75" copper insulated manifold */
        double load_factor = (active_bays > 1u) ? (1.0 / (1.0 + 0.08 * (double)(active_bays - 1u))) : 1.0;
        double friction_drop_psi = 0.14 * b->pipe_length_ft;
        double psi = (room->supply_pressure_psi * load_factor) - friction_drop_psi;
        if (psi < 5.0) psi = 5.0;

        /* Flow scales with sqrt(pressure) */
        double flow = 1.65 * sqrt(psi / 55.0);

        /* Cylindrical insulation thermal resistance reduces radial heat loss */
        double insul_factor = 1.0 / (1.0 + 2.4 * fmax(0.1, b->insulation_thickness_in));
        double decay_coeff = 0.0085 * insul_factor / fmax(0.25, flow);
        double delta_t = room->supply_temp_f - room->ambient_temp_f;
        double t_in = room->ambient_temp_f + delta_t * exp(-decay_coeff * b->pipe_length_ft);

        b->pressure_psi = psi;
        b->flow_gpm = flow;
        b->inlet_temp_f = t_in;
        b->outlet_temp_f = t_in - 6.5; /* heat exchange inside wash tub */
    }
    return PRA_MANOR_ERR_OK;
}

int32_t pra_manor_elevator_init(PraLobbyElevator *elev,
                                int32_t min_floor,
                                int32_t max_floor,
                                double floor_height_ft) {
    if (!elev || min_floor > max_floor || !(floor_height_ft > PRA_MANOR_EPS)) {
        return PRA_MANOR_ERR_INVALID_ARG;
    }
    memset(elev, 0, sizeof(*elev));
    elev->min_floor = min_floor;
    elev->max_floor = max_floor;
    elev->current_floor = (0 >= min_floor && 0 <= max_floor) ? 0 : min_floor;
    elev->target_floor = elev->current_floor;
    elev->floor_height_ft = floor_height_ft;
    elev->car_z_ft = (double)elev->current_floor * floor_height_ft;
    elev->max_speed_fps = 10.5;
    elev->max_accel_fps2 = 6.0;
    elev->door_state = PRA_ELEV_DOOR_CLOSED;
    elev->door_open_fraction = 0.0;
    return PRA_MANOR_ERR_OK;
}

int32_t pra_manor_elevator_call_floor(PraLobbyElevator *elev, int32_t floor) {
    if (!elev) return PRA_MANOR_ERR_INVALID_ARG;
    if (floor < elev->min_floor || floor > elev->max_floor) {
        return PRA_MANOR_ERR_INVALID_ARG;
    }
    elev->target_floor = floor;
    if (floor == elev->current_floor && fabs(elev->car_vz_fps) <= PRA_MANOR_EPS) {
        if (elev->door_state == PRA_ELEV_DOOR_CLOSED || elev->door_state == PRA_ELEV_DOOR_CLOSING) {
            elev->door_state = PRA_ELEV_DOOR_OPENING;
        }
    } else if (elev->door_state == PRA_ELEV_DOOR_OPEN || elev->door_state == PRA_ELEV_DOOR_OPENING) {
        elev->door_state = PRA_ELEV_DOOR_CLOSING;
    }
    return PRA_MANOR_ERR_OK;
}

int32_t pra_manor_elevator_step(PraLobbyElevator *elev, double dt_sec) {
    if (!elev || !(dt_sec >= 0.0)) {
        return PRA_MANOR_ERR_INVALID_ARG;
    }
    elev->beep_triggered_this_step = 0;

    /* Steel door actuation */
    const double door_speed = 0.85; /* full travel in ~1.18 sec */
    if (elev->door_state == PRA_ELEV_DOOR_OPENING) {
        elev->door_open_fraction += door_speed * dt_sec;
        if (elev->door_open_fraction >= 1.0) {
            elev->door_open_fraction = 1.0;
            elev->door_state = PRA_ELEV_DOOR_OPEN;
            elev->door_hold_timer_sec = 4.0;
        }
        elev->hum_gain = 0.08;
        return PRA_MANOR_ERR_OK;
    }
    if (elev->door_state == PRA_ELEV_DOOR_OPEN) {
        elev->door_hold_timer_sec -= dt_sec;
        if (elev->door_hold_timer_sec <= 0.0 || elev->target_floor != elev->current_floor) {
            elev->door_state = PRA_ELEV_DOOR_CLOSING;
        }
        elev->hum_gain = 0.02;
        return PRA_MANOR_ERR_OK;
    }
    if (elev->door_state == PRA_ELEV_DOOR_CLOSING) {
        elev->door_open_fraction -= door_speed * dt_sec;
        if (elev->door_open_fraction <= 0.0) {
            elev->door_open_fraction = 0.0;
            elev->door_state = PRA_ELEV_DOOR_CLOSED;
        }
        elev->hum_gain = 0.08;
        return PRA_MANOR_ERR_OK;
    }

    /* Closed doors: trapezoidal motion toward target floor */
    double target_z = (double)elev->target_floor * elev->floor_height_ft;
    double err = target_z - elev->car_z_ft;
    double abs_err = fabs(err);
    if (abs_err <= 0.02 && fabs(elev->car_vz_fps) <= 0.15) {
        elev->car_z_ft = target_z;
        elev->car_vz_fps = 0.0;
        if (elev->current_floor != elev->target_floor) {
            elev->current_floor = elev->target_floor;
            elev->beep_triggered_this_step = 1;
            elev->door_state = PRA_ELEV_DOOR_OPENING;
        }
        elev->hum_gain = 0.02;
        return PRA_MANOR_ERR_OK;
    }

    double dir = (err >= 0.0) ? 1.0 : -1.0;
    double stopping_dist = (elev->car_vz_fps * elev->car_vz_fps) / (2.0 * elev->max_accel_fps2);
    double accel = (abs_err <= stopping_dist + 0.05) ? (-dir * elev->max_accel_fps2) : (dir * elev->max_accel_fps2);

    elev->car_vz_fps += accel * dt_sec;
    if (elev->car_vz_fps >  elev->max_speed_fps) elev->car_vz_fps =  elev->max_speed_fps;
    if (elev->car_vz_fps < -elev->max_speed_fps) elev->car_vz_fps = -elev->max_speed_fps;
    elev->car_z_ft += elev->car_vz_fps * dt_sec;

    /* Check overshoot snap */
    double new_err = target_z - elev->car_z_ft;
    if (err * new_err <= 0.0) {
        elev->car_z_ft = target_z;
        elev->car_vz_fps = 0.0;
        elev->current_floor = elev->target_floor;
        elev->beep_triggered_this_step = 1;
        elev->door_state = PRA_ELEV_DOOR_OPENING;
    } else {
        int32_t nearest = (int32_t)llround(elev->car_z_ft / elev->floor_height_ft);
        if (nearest != elev->current_floor && nearest >= elev->min_floor && nearest <= elev->max_floor) {
            elev->current_floor = nearest;
            elev->beep_triggered_this_step = 1;
        }
    }

    elev->hum_gain = 0.05 + 0.35 * (fabs(elev->car_vz_fps) / elev->max_speed_fps);
    return PRA_MANOR_ERR_OK;
}

int32_t pra_manor_audit_tea_room(double east_door_width_ft,
                                 double south_door_width_ft,
                                 const PraTeaRoomTable *tables,
                                 size_t table_count,
                                 PraTeaRoomAudit *out_audit) {
    if (!out_audit) return PRA_MANOR_ERR_INVALID_ARG;
    memset(out_audit, 0, sizeof(*out_audit));

    out_audit->east_door_threshold_ft = east_door_width_ft;
    out_audit->south_door_threshold_ft = south_door_width_ft;
    out_audit->east_door_valid = (east_door_width_ft >= PRA_TEA_ROOM_DOOR_MIN_FT &&
                                  east_door_width_ft <= PRA_TEA_ROOM_DOOR_MAX_FT) ? 1 : 0;
    out_audit->south_door_valid = (south_door_width_ft >= PRA_TEA_ROOM_DOOR_MIN_FT &&
                                   south_door_width_ft <= PRA_TEA_ROOM_DOOR_MAX_FT) ? 1 : 0;

    int32_t conflicts = 0;
    if (tables && table_count > 0) {
        for (size_t i = 0; i < table_count; ++i) {
            double dist_from_y200 = fabs(tables[i].center_y_ft - PRA_TEA_ROOM_CORRIDOR_Y_FT);
            if (dist_from_y200 < (tables[i].radius_ft + PRA_TEA_ROOM_CORRIDOR_HALF_W_FT)) {
                conflicts++;
            }
        }
    }
    out_audit->conflicting_table_count = conflicts;
    out_audit->corridor_y200_clear = (conflicts == 0) ? 1 : 0;
    out_audit->audit_passed = (out_audit->east_door_valid &&
                               out_audit->south_door_valid &&
                               out_audit->corridor_y200_clear) ? 1 : 0;
    return out_audit->audit_passed ? PRA_MANOR_ERR_OK : PRA_MANOR_ERR_INVARIANT_BROKEN;
}

int32_t pra_manor_verify_level0_start(uint32_t starting_level_id, int32_t is_rasta_manor) {
    return (starting_level_id == PRA_LEVEL_ZERO_ID && is_rasta_manor != 0)
        ? PRA_MANOR_ERR_OK
        : PRA_MANOR_ERR_INVARIANT_BROKEN;
}

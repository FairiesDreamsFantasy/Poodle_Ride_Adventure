/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file rasta_manor_mechanisms.h
 * @brief Scientific physics and architectural validators for Rasta-Manor (Level 0):
 *        Dishwasher Room insulated hot-water hydraulics, Northeast Lobby Elevator
 *        kinematics & steel door controller, and Tea Room 30-40 ft doorway / Y=200
 *        corridor clearance auditor.
 */

#ifndef PRA_ENGINE_RASTA_MANOR_MECHANISMS_H
#define PRA_ENGINE_RASTA_MANOR_MECHANISMS_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LEVEL_ZERO_ID               0u
#define PRA_DISHWASHER_MAX_UNITS        8
#define PRA_TEA_ROOM_MAX_TABLES         24
#define PRA_TEA_ROOM_DOOR_MIN_FT        30.0
#define PRA_TEA_ROOM_DOOR_MAX_FT        40.0
#define PRA_TEA_ROOM_CORRIDOR_Y_FT      200.0
#define PRA_TEA_ROOM_CORRIDOR_HALF_W_FT 12.0

#define PRA_ELEV_DOOR_CLOSED            0u
#define PRA_ELEV_DOOR_OPENING           1u
#define PRA_ELEV_DOOR_OPEN              2u
#define PRA_ELEV_DOOR_CLOSING           3u

#define PRA_MANOR_ERR_OK                0
#define PRA_MANOR_ERR_INVALID_ARG       (-1)
#define PRA_MANOR_ERR_INVARIANT_BROKEN  (-2)

typedef struct PraDishwasherBay {
    uint32_t bay_index;
    double   pipe_length_ft;
    double   insulation_thickness_in;
    double   inlet_temp_f;
    double   outlet_temp_f;
    double   flow_gpm;
    double   pressure_psi;
    uint8_t  cycle_running;
} PraDishwasherBay;

typedef struct PraDishwasherRoom {
    int32_t          hot_water_valve_on;  /* Default 1 ("ON") */
    double           supply_temp_f;       /* 135.0 F standard */
    double           supply_pressure_psi; /* 55.0 PSI standard */
    double           ambient_temp_f;
    uint32_t         bay_count;
    PraDishwasherBay bays[PRA_DISHWASHER_MAX_UNITS];
} PraDishwasherRoom;

typedef struct PraLobbyElevator {
    int32_t  current_floor;
    int32_t  target_floor;
    int32_t  min_floor;
    int32_t  max_floor;
    double   floor_height_ft;
    double   car_z_ft;
    double   car_vz_fps;
    double   max_speed_fps;
    double   max_accel_fps2;
    uint32_t door_state;
    double   door_open_fraction; /* [0.0 closed, 1.0 open] */
    double   door_hold_timer_sec;
    int32_t  beep_triggered_this_step;
    double   hum_gain;
} PraLobbyElevator;

typedef struct PraTeaRoomTable {
    uint32_t table_id;
    double   center_x_ft;
    double   center_y_ft;
    double   radius_ft;
} PraTeaRoomTable;

typedef struct PraTeaRoomAudit {
    double  east_door_threshold_ft;
    double  south_door_threshold_ft;
    int32_t east_door_valid;
    int32_t south_door_valid;
    int32_t corridor_y200_clear;
    int32_t conflicting_table_count;
    int32_t audit_passed;
} PraTeaRoomAudit;

int32_t pra_manor_dishwasher_init(PraDishwasherRoom *room, uint32_t bay_count);
int32_t pra_manor_dishwasher_set_valve(PraDishwasherRoom *room, int32_t on_state);
const char *pra_manor_dishwasher_valve_label(const PraDishwasherRoom *room);
int32_t pra_manor_dishwasher_solve_hydraulics(PraDishwasherRoom *room);

int32_t pra_manor_elevator_init(PraLobbyElevator *elev, int32_t min_floor, int32_t max_floor, double floor_height_ft);
int32_t pra_manor_elevator_call_floor(PraLobbyElevator *elev, int32_t floor);
int32_t pra_manor_elevator_step(PraLobbyElevator *elev, double dt_sec);

int32_t pra_manor_audit_tea_room(double east_door_width_ft,
                                 double south_door_width_ft,
                                 const PraTeaRoomTable *tables,
                                 size_t table_count,
                                 PraTeaRoomAudit *out_audit);

int32_t pra_manor_verify_level0_start(uint32_t starting_level_id, int32_t is_rasta_manor);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_RASTA_MANOR_MECHANISMS_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_TEA_ROOM_CLEARANCE_H
#define PRA_PDL_TEA_ROOM_CLEARANCE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_TEA_DOOR_MIN_FT        30.0
#define PRA_PDL_TEA_DOOR_MAX_FT        40.0
#define PRA_PDL_TEA_CORRIDOR_Y_FT      200.0
#define PRA_PDL_TEA_CORRIDOR_HALF_FT   18.0

typedef enum PraPdlTeaDoor {
    PRA_PDL_DOOR_NONE = 0,
    PRA_PDL_DOOR_EAST = 1,
    PRA_PDL_DOOR_SOUTH = 2
} PraPdlTeaDoor;

typedef struct PraPdlTeaTable {
    double center_x_ft;
    double center_y_ft;
    double half_w_ft;
    double half_h_ft;
} PraPdlTeaTable;

typedef struct PraPdlTeaDoorway {
    PraPdlTeaDoor door;
    double min_x_ft;
    double max_x_ft;
    double min_y_ft;
    double max_y_ft;
    double threshold_span_ft;
} PraPdlTeaDoorway;

bool pra_pdl_tea_table_respects_corridor(const PraPdlTeaTable *table, double poodle_radius_ft);
bool pra_pdl_tea_doorway_valid(const PraPdlTeaDoorway *door);
PraPdlTeaDoor pra_pdl_tea_check_door_trigger(
    double px_ft,
    double py_ft,
    double radius_ft,
    const PraPdlTeaDoorway *east_door,
    const PraPdlTeaDoorway *south_door
);
double pra_pdl_tea_circle_aabb_clearance(
    double px_ft,
    double py_ft,
    double radius_ft,
    const PraPdlTeaTable *table
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_TEA_ROOM_CLEARANCE_H */

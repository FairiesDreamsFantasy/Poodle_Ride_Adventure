/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_CEDELLA_JOYSTICK_H
#define PRA_PDL_CEDELLA_JOYSTICK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_CEDELLA_ROT_DEG_PER_SEC   180.0
#define PRA_PDL_CEDELLA_OCTANT_DEG        45.0

typedef enum PraPdlCompassOctant {
    PRA_PDL_COMPASS_N = 0,
    PRA_PDL_COMPASS_NE = 1,
    PRA_PDL_COMPASS_E = 2,
    PRA_PDL_COMPASS_SE = 3,
    PRA_PDL_COMPASS_S = 4,
    PRA_PDL_COMPASS_SW = 5,
    PRA_PDL_COMPASS_W = 6,
    PRA_PDL_COMPASS_NW = 7
} PraPdlCompassOctant;

typedef struct PraPdlCedellaState {
    double pos_x;
    double pos_y;
    double heading_deg;
    PraPdlCompassOctant last_announced_octant;
} PraPdlCedellaState;

typedef struct PraPdlCedellaStepResult {
    double next_x;
    double next_y;
    double next_heading_deg;
    bool octant_crossed;
    PraPdlCompassOctant new_octant;
    bool bypassed_grid_snap;
} PraPdlCedellaStepResult;

double pra_pdl_cedella_wrap_deg(double deg);
PraPdlCompassOctant pra_pdl_cedella_octant_of(double deg);
PraPdlCedellaStepResult pra_pdl_cedella_step_numpad(
    PraPdlCedellaState *st,
    uint8_t numpad_digits_mask,
    double move_speed_units_per_s,
    double dt_s
);
PraPdlCedellaStepResult pra_pdl_cedella_step_discrete_arrow(
    PraPdlCedellaState *st,
    int32_t turn_steps_45,
    int32_t move_step_sign,
    double grid_unit
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_CEDELLA_JOYSTICK_H */

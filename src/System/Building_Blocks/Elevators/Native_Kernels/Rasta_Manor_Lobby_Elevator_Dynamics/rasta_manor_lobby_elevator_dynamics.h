/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_LOBBY_ELEVATOR_H
#define PRA_BB_LOBBY_ELEVATOR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_ELV_CAB_W_FT 12.0
#define PRA_BB_ELV_FLOORS 3.0
#define PRA_BB_ELV_HUM_HZ 110.0

typedef struct PraBbElvState {
    double hoist_velocity_fps;
    double beep_freq_hz;
    bool doors_interlocked;
} PraBbElvState;

PraBbElvState pra_bb_elv_eval(double target_floor, double current_y_ft, double door_gap_px);
bool pra_bb_elv_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_LOBBY_ELEVATOR_H */

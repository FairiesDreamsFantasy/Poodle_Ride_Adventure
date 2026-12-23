/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BLD_BROWN_BULLDOG_ACOUSTICS_H
#define PRA_BLD_BROWN_BULLDOG_ACOUSTICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BLD_HEIGHT_INCHES 15.0
#define PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT 200.0
#define PRA_BLD_DOOR_THRESHOLD_MIN_FT 30.0
#define PRA_BLD_DOOR_THRESHOLD_MAX_FT 40.0

typedef struct PraBldNpcAcousticProfile {
    double shoulder_height_ft;
    double chest_bark_f0_hz;
    double throat_formant_hz;
    double nose_moisture_wet_01;
    double nose_specular_glint;
    bool tea_room_y200_path_clear;
    bool separate_from_poodle_bow;
} PraBldNpcAcousticProfile;

PraBldNpcAcousticProfile pra_bld_brown_eval_npc(
    double npc_y_ft,
    double excitation_01,
    double room_absorption_alpha
);

bool pra_bld_brown_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BLD_BROWN_BULLDOG_ACOUSTICS_H */

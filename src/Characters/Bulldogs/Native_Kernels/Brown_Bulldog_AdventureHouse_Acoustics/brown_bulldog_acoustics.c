/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "brown_bulldog_acoustics.h"

#include <math.h>

PraBldNpcAcousticProfile pra_bld_brown_eval_npc(
    double npc_y_ft,
    double excitation_01,
    double room_absorption_alpha
) {
    double exc = excitation_01 < 0.0 ? 0.0 : (excitation_01 > 1.0 ? 1.0 : excitation_01);
    double alpha = room_absorption_alpha < 0.05 ? 0.05 : (room_absorption_alpha > 0.98 ? 0.98 : room_absorption_alpha);

    PraBldNpcAcousticProfile out;
    out.shoulder_height_ft = PRA_BLD_HEIGHT_INCHES / 12.0;
    out.chest_bark_f0_hz = 320.0 + exc * 45.0;
    out.throat_formant_hz = 640.0 + exc * 90.0;
    /* Standardization C: Cold & Wet Nose (contrast with warm & dry crafted poodle noses) */
    out.nose_moisture_wet_01 = 0.88;
    out.nose_specular_glint = 0.82 * (1.0 - alpha * 0.15);
    out.tea_room_y200_path_clear = fabs(npc_y_ft - PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT) >= 18.0;
    out.separate_from_poodle_bow = true;
    return out;
}

bool pra_bld_brown_verify_invariants(void) {
    PraBldNpcAcousticProfile sample = pra_bld_brown_eval_npc(150.0, 0.5, 0.25);
    return fabs(PRA_BLD_HEIGHT_INCHES - 15.0) <= 1e-9
        && sample.separate_from_poodle_bow
        && sample.tea_room_y200_path_clear
        && sample.nose_moisture_wet_01 >= 0.8;
}

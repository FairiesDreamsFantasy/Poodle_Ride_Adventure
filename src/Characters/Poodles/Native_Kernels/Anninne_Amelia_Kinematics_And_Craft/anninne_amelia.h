/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ANNINNE_AMELIA_H
#define PRA_PDL_ANNINNE_AMELIA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_ANNINNE_TAIL_STANCE_DEG    45.0
#define PRA_PDL_ANNINNE_PETTING_GAIN       1.0400
#define PRA_PDL_ANNINNE_GALLOP_PERIOD_MS   400.0
#define PRA_PDL_ANNINNE_ECHO_PRIMARY_MS    120.0
#define PRA_PDL_ANNINNE_ECHO_SECONDARY_MS  250.0
#define PRA_PDL_ANNINNE_CHARM_HORIZONTAL   1
#define PRA_PDL_ANNINNE_PAW_PAD_RGB        0xB83A14u
#define PRA_PDL_ANNINNE_SHINY_TAN_RGB      0xD2A072u

typedef struct PraPdlAnninneState {
    double phase_norm;
    double poodle_y_offset;
    double rider_lean_y_offset;
    double head_y_offset;
    double tail_angle_deg;
    double charm_roll_rad;
    double wavy_hair_displacement;
    double skin_tan_specular;
    double nose_mirror_radiance;
    uint32_t beat_123;
    bool horizontal_diamond_charm;
    bool dark_red_orange_paw_pads;
    bool dry_nose_verified;
} PraPdlAnninneState;

void pra_pdl_anninne_init(PraPdlAnninneState *st);
void pra_pdl_anninne_step(
    PraPdlAnninneState *st,
    double dt_ms,
    double rider_lean_y_offset,
    double wind_velocity,
    double cos_view_angle,
    bool galloping
);
double pra_pdl_anninne_wavy_hair_harmonic(double strand_u, double phase_rad, double wind_velocity);
double pra_pdl_anninne_paw_pad_pressure(double stance_phase, double stride_impulse);
double pra_pdl_anninne_tail_stabilize(double current_deg, double impulse_deg, double dt_sec);
bool pra_pdl_anninne_verify_craft(const PraPdlAnninneState *st, double epsilon);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ANNINNE_AMELIA_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ABIGAIL_MARIGOLD_H
#define PRA_PDL_ABIGAIL_MARIGOLD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_ABIGAIL_PETTING_GAIN       1.0500
#define PRA_PDL_ABIGAIL_GALLOP_PERIOD_MS   300.0
#define PRA_PDL_ABIGAIL_ECHO_PRIMARY_MS    150.0
#define PRA_PDL_ABIGAIL_ECHO_SECONDARY_MS  300.0
#define PRA_PDL_ABIGAIL_SLENDER_ASPECT     0.7200
#define PRA_PDL_ABIGAIL_CREAM_RGB          0xF3E2BAu
#define PRA_PDL_ABIGAIL_MARIGOLD_RGB       0xE2A83Cu
#define PRA_PDL_ABIGAIL_PEACH_SKIN_RGB     0xFFD5B8u

typedef struct PraPdlAbigailState {
    double phase_norm;
    double poodle_y_offset;
    double rider_lean_y_offset;
    double head_y_offset;
    double coat_shading_factor;
    double slender_head_width;
    double nose_mirror_radiance;
    double bark_pitch_hz;
    uint32_t beat_123;
    bool dry_nose_verified;
} PraPdlAbigailState;

void pra_pdl_abigail_init(PraPdlAbigailState *st);
void pra_pdl_abigail_step(
    PraPdlAbigailState *st,
    double dt_ms,
    double rider_lean_y_offset,
    double light_dot_n,
    double cos_view_angle,
    bool galloping
);
double pra_pdl_abigail_slender_profile_x(double normalized_y, double base_radius);
double pra_pdl_abigail_marigold_coat_shade(double radial_u, double light_dot_n);
bool pra_pdl_abigail_verify_head_invariant(const PraPdlAbigailState *st, double epsilon);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ABIGAIL_MARIGOLD_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_HEAD_STABILITY_COUPLER_H
#define PRA_PDL_HEAD_STABILITY_COUPLER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_HEAD_MAX_LEAN_RAD        0.6632251157578452 /* 38 deg */
#define PRA_PDL_HEAD_COLLAR_STIFFNESS    185.0
#define PRA_PDL_HEAD_COLLAR_DAMPING      24.5

typedef enum PraPdlCraftedId {
    PRA_PDL_CRAFTED_ABIGAY = 1,
    PRA_PDL_CRAFTED_ANNINNE = 2,
    PRA_PDL_CRAFTED_DYMOND = 3,
    PRA_PDL_CRAFTED_ABIGAIL = 4
} PraPdlCraftedId;

typedef struct PraPdlHeadCouplerState {
    PraPdlCraftedId poodle_id;
    double poodle_y_offset;
    double rider_lean_y_offset;
    double rider_lean_angle_rad;
    double head_y_offset;
    double cervical_pitch_comp_rad;
    double collar_tension_n;
    double grip_extension_norm;
    double occipital_x;
    double occipital_y;
    bool invariant_locked;
} PraPdlHeadCouplerState;

void pra_pdl_head_init(PraPdlHeadCouplerState *st, PraPdlCraftedId poodle_id);
void pra_pdl_head_solve_coupler(
    PraPdlHeadCouplerState *st,
    double poodle_y_offset,
    double rider_lean_angle_rad,
    double rider_mass_kg,
    double gallop_accel_mps2
);
double pra_pdl_head_compute_collar_tension(
    double lean_angle_rad,
    double grip_stretch_m,
    double grip_vel_mps,
    double gallop_accel_mps2
);
bool pra_pdl_head_solve_cervical_ik(
    double shoulder_x,
    double shoulder_y,
    double target_head_y,
    double bone1_len,
    double bone2_len,
    double *out_mid_x,
    double *out_mid_y
);
bool pra_pdl_head_invariant_verified(const PraPdlHeadCouplerState *st, double epsilon);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_HEAD_STABILITY_COUPLER_H */

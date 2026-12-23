/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ACCESSORIES_KINEMATICS_H
#define PRA_PDL_ACCESSORIES_KINEMATICS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_ACC_GRAVITY_MPS2             9.80665
#define PRA_PDL_ACC_DIAMOND_ASPECT           1.6250
#define PRA_PDL_ACC_MAX_CLASP_LOAD_N         280.0
#define PRA_PDL_ACC_AIR_DENSITY_KG_M3        1.225

typedef enum PraPdlCharmGeometry {
    PRA_PDL_CHARM_ROUND_TAG = 0,
    PRA_PDL_CHARM_HORIZONTAL_DIAMOND = 1, /* Anninne-Amelia */
    PRA_PDL_CHARM_HEART_MEDALLION = 2,
    PRA_PDL_CHARM_MARIGOLD_CREST = 3
} PraPdlCharmGeometry;

typedef struct PraPdlAccVec2 {
    double x;
    double y;
} PraPdlAccVec2;

typedef struct PraPdlAccQuaternion {
    double w;
    double x;
    double y;
    double z;
} PraPdlAccQuaternion;

typedef struct PraPdlCharmState {
    PraPdlCharmGeometry geometry;
    double pivot_length_m;
    double charm_mass_kg;
    double drag_coeff;
    double cross_area_m2;
    double angle_rad;
    double angular_vel_rad_s;
    double roll_twist_rad;
    double clasp_tension_n;
    double ribbon_flutter_amp;
    double kinetic_energy_j;
    double potential_energy_j;
    double diamond_aspect_ratio;
    PraPdlAccQuaternion orientation;
    bool horizontal_diamond_locked;
} PraPdlCharmState;

void pra_pdl_acc_init(
    PraPdlCharmState *st,
    PraPdlCharmGeometry geometry,
    double pivot_length_m,
    double charm_mass_kg
);
double pra_pdl_acc_rk4_step(
    PraPdlCharmState *st,
    double dt_sec,
    double neck_accel_x_mps2,
    double neck_accel_y_mps2,
    double headwind_mps,
    double rider_grip_force_n
);
PraPdlAccQuaternion pra_pdl_acc_quat_from_euler(double roll_rad, double pitch_rad, double yaw_rad);
PraPdlAccQuaternion pra_pdl_acc_quat_normalize(PraPdlAccQuaternion q);
size_t pra_pdl_acc_build_diamond_contour(
    double half_width_px,
    double half_height_px,
    double roll_rad,
    PraPdlAccVec2 *out_vertices,
    size_t max_vertices
);
double pra_pdl_acc_ribbon_wave(double s_norm, double time_sec, double speed_mps);
bool pra_pdl_acc_verify_clasp_safety(const PraPdlCharmState *st);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ACCESSORIES_KINEMATICS_H */

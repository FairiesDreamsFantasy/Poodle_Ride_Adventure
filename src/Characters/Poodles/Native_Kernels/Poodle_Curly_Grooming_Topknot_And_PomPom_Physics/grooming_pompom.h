/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_GROOMING_POMPOM_PHYSICS_H
#define PRA_PDL_GROOMING_POMPOM_PHYSICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraPdlCoatStyle {
    PRA_PDL_COAT_CLASSIC_CONTINENTAL = 0,
    PRA_PDL_COAT_LONG_WAVY_ANNINNE = 1,
    PRA_PDL_COAT_TEDDY_CURL = 2,
    PRA_PDL_COAT_SLENDER_MARIGOLD = 3
} PraPdlCoatStyle;

typedef struct PraPdlPomPomSpec {
    double rest_radius_cm;
    double curl_frequency_hz;
    double wave_amplitude_cm;
    double spring_k_n_per_m;
    double damping_ratio;
    double rest_volume_cm3;
} PraPdlPomPomSpec;

typedef struct PraPdlSquashDeformation {
    double scale_x;
    double scale_y;
    double scale_z;
    double volume_cm3;
    double volume_error_rel;
} PraPdlSquashDeformation;

typedef struct PraPdlHelixPoint {
    double x;
    double y;
    double z;
    double tangent_x;
    double tangent_y;
    double tangent_z;
} PraPdlHelixPoint;

typedef struct PraPdlEarPendulumState {
    double theta_rad;
    double omega_rad_s;
    double length_m;
    double damping;
} PraPdlEarPendulumState;

PraPdlPomPomSpec pra_pdl_groom_get_spec(PraPdlCoatStyle style, double base_radius_cm);
PraPdlSquashDeformation pra_pdl_groom_conserve_volume(double rest_radius_cm, double vertical_squash);
PraPdlHelixPoint pra_pdl_groom_eval_curl(
    const PraPdlPomPomSpec *spec,
    double phase_t,
    double time_s,
    double poodle_y_offset
);
void pra_pdl_groom_step_ear_pendulum(
    PraPdlEarPendulumState *ear,
    double base_accel_x_mps2,
    double base_accel_y_mps2,
    double dt_s
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_GROOMING_POMPOM_PHYSICS_H */

/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Kernel (C11 Header)
 *
 * Extended Karplus-Strong digital waveguide strings (Thiran allpass fractional
 * delay + stiffness dispersion), Kelly-Lochbaum scattering tube junctions, and
 * CFL-verified 2D FDTD damped acoustic membrane/plate wave solver.
 */

#ifndef PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_KERNEL_H
#define PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_WG_MAX_DELAY_LEN       4096u
#define PRA_KL_MAX_SECTIONS        16u
#define PRA_FDTD_GRID_DIM          16u /* 16x16 acoustic membrane grid */
#define PRA_FDTD_GRID_CELLS        (PRA_FDTD_GRID_DIM * PRA_FDTD_GRID_DIM)

typedef struct pra_wg_string {
    double sample_rate_hz;
    double freq_hz;
    double damping;            /* [0.90, 0.9995] */
    double brightness;         /* [0.0, 1.0] loop low-pass blend */
    double allpass_coeff;      /* Thiran 1st-order fractional delay coeff */
    double allpass_state_x1;
    double allpass_state_y1;
    double lp_state;
    uint32_t delay_int;
    uint32_t write_idx;
    float delay_buf[PRA_WG_MAX_DELAY_LEN];
} pra_wg_string_t;

typedef struct pra_kl_tube {
    uint32_t section_count;
    double reflection_k[PRA_KL_MAX_SECTIONS];
    double forward_wave[PRA_KL_MAX_SECTIONS];
    double backward_wave[PRA_KL_MAX_SECTIONS];
    double lip_reflection;
    double glottis_reflection;
} pra_kl_tube_t;

typedef struct pra_fdtd_membrane {
    double sample_rate_hz;
    double courant_lambda;     /* Strictly <= 1/sqrt(2) (~0.7071) */
    double damping_sigma;      /* Viscous decay factor */
    double curr[PRA_FDTD_GRID_CELLS];
    double prev[PRA_FDTD_GRID_CELLS];
    double next[PRA_FDTD_GRID_CELLS];
} pra_fdtd_membrane_t;

/* Digital Waveguide String */
void pra_wg_string_init(pra_wg_string_t *wg, double sample_rate_hz,
                        double freq_hz, double damping, double brightness);
void pra_wg_string_pluck(pra_wg_string_t *wg, double amplitude,
                         double pick_position_0_to_1, uint32_t seed);
double pra_wg_string_tick(pra_wg_string_t *wg);
void pra_wg_string_render(pra_wg_string_t *wg, float *out, size_t frames);

/* Kelly-Lochbaum Acoustic Tube */
double pra_kl_reflection_from_areas(double area_left, double area_right);
void pra_kl_tube_init(pra_kl_tube_t *tube, const double *areas,
                      uint32_t section_count, double lip_refl, double glottis_refl);
double pra_kl_tube_tick(pra_kl_tube_t *tube, double excitation);

/* 2D FDTD Acoustic Membrane / Plate Solver */
int pra_fdtd_is_cfl_stable(double courant_lambda);
void pra_fdtd_init(pra_fdtd_membrane_t *mem, double sample_rate_hz,
                   double wave_speed_mps, double grid_spacing_m,
                   double damping_sigma);
void pra_fdtd_strike(pra_fdtd_membrane_t *mem, uint32_t gx, uint32_t gy,
                     double amplitude, double radius_cells);
double pra_fdtd_step_and_sample(pra_fdtd_membrane_t *mem, uint32_t listen_x,
                                uint32_t listen_y);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_KERNEL_H */

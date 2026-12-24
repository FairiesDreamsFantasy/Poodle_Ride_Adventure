/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_QUADRUPED_BALLISTICS_AND_GAIT_H
#define PRA_ENGINE_QUADRUPED_BALLISTICS_AND_GAIT_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAIT_OK 0
#define PRA_GAIT_ERR_NULL -1
#define PRA_GAIT_ERR_INVALID_ARG -2
#define PRA_GAIT_ERR_BABYLONIAN_ISOLATED -100

#define PRA_GRAVITY_FT_S2 32.1740485564
#define PRA_GRAVITY_M_S2 9.80665
#define PRA_FT_TO_M 0.3048
#define PRA_FORELIMB_LOAD_FRACTION 0.62
#define PRA_HINDLIMB_LOAD_FRACTION 0.38

#define PRA_STD_A_GALLOP_PERIOD_MS 400.0
#define PRA_STD_AA_GALLOP_PERIOD_MS 300.0
#define PRA_STEP_UNIT_DIVISIONS 16

typedef enum pra_poodle_lineage {
    PRA_LINEAGE_ABIGAY_ROSE_KONE = 0,       /* Standardization "A" (400ms 1-2-3 gallop) */
    PRA_LINEAGE_ANNINNE_AMELIA = 1,         /* Standardization "A" (400ms 1-2-3 gallop) */
    PRA_LINEAGE_DYMOND_DAISY = 2,           /* Standardization "A" / "AA" bark */
    PRA_LINEAGE_ABIGAIL_MARIGOLD = 3,       /* Standardization "AA" (300ms 1-2-3 gallop) */
    PRA_LINEAGE_CLASSIC_WHITE = 4,          /* Classic crafted lineage */
    PRA_LINEAGE_BABYLONIAN_OLGA_OLIVIA = 90,/* Strictly isolated from crafted gait & jump */
    PRA_LINEAGE_BABYLONIAN_PRISCILLA = 91   /* Strictly isolated from crafted gait & jump */
} pra_poodle_lineage_t;

typedef enum pra_gait_mode {
    PRA_GAIT_IDLE = 0,
    PRA_GAIT_VERY_SLOW_WALK_NYHABINGHI = 1,
    PRA_GAIT_SLOW_WALK_NYHABINGHI = 2,
    PRA_GAIT_WALK = 3,
    PRA_GAIT_TROT = 4,
    PRA_GAIT_CANTER = 5,
    PRA_GAIT_GALLOP = 6
} pra_gait_mode_t;

typedef enum pra_jump_kind {
    PRA_JUMP_NONE = 0,
    PRA_JUMP_STANDING = 1,
    PRA_JUMP_FORWARD = 2,
    PRA_JUMP_RUNNING = 3
} pra_jump_kind_t;

typedef struct pra_gait_metrics {
    double cycle_period_ms;
    double speed_ft_s;
    double stride_length_ft;
    double poodle_y_offset_ft;
    double rider_y_offset_ft;
    double head_y_offset_ft;     /* Locked strictly to poodle_y_offset_ft */
    double phase_0_to_1;
    int32_t beat_index_1_to_3;   /* 1, 2, or 3 for gallop; 1..4 for walks */
    int32_t step_unit_0_to_15;   /* 16-unit locomotion phase */
    int32_t footfall_triggered;
} pra_gait_metrics_t;

typedef struct pra_ballistic_state {
    pra_poodle_lineage_t lineage;
    pra_jump_kind_t jump_kind;
    int32_t airborne;
    double x_ft;
    double y_ft;
    double z_ft;                 /* Vertical altitude above ground */
    double vx_ft_s;
    double vy_ft_s;
    double vz_ft_s;
    double mass_kg;
    double drag_coeff;
    double elapsed_air_sec;
    double peak_altitude_ft;
    double predicted_flight_sec;
    double launch_speed_ft_s;
    double touchdown_vz_ft_s;
    double forelimb_impulse_ns;
    double hindlimb_impulse_ns;
    double landing_kinetic_j;
    int32_t landed_this_step;
} pra_ballistic_state_t;

int pra_lineage_is_babylonian(pra_poodle_lineage_t lineage);
double pra_lineage_gallop_period_ms(pra_poodle_lineage_t lineage);

int pra_gait_evaluate(pra_poodle_lineage_t lineage, pra_gait_mode_t mode,
                      double elapsed_ms, double prev_elapsed_ms,
                      double rider_lean_ratio, pra_gait_metrics_t *out_metrics);

int pra_ballistics_init(pra_ballistic_state_t *st, pra_poodle_lineage_t lineage,
                        double mass_kg, double x_ft, double y_ft);

int pra_ballistics_launch(pra_ballistic_state_t *st, pra_jump_kind_t kind,
                          double heading_rad, double ground_speed_ft_s,
                          double vertical_boost_ft_s);

int pra_ballistics_step(pra_ballistic_state_t *st, double dt_sec);

int pra_ballistics_cancel_on_pause_or_exit(pra_ballistic_state_t *st);

double pra_ballistics_compute_apex_ft(double vz0_ft_s);
double pra_ballistics_compute_flight_time_sec(double vz0_ft_s);
double pra_ballistics_compute_range_ft(double horizontal_speed_ft_s, double vz0_ft_s);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_QUADRUPED_BALLISTICS_AND_GAIT_H */

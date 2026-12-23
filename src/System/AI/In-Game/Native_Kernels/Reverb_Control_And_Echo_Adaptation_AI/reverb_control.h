/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Reverb_Control_And_Echo_Adaptation_AI
 */

#ifndef PRA_AI_REVERB_H
#define PRA_AI_REVERB_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_REVERB_FT_TO_M            0.3048
#define PRA_AI_REVERB_SPEED_OF_SOUND_MS  343.2
#define PRA_AI_REVERB_EYRING_CONST       0.161

typedef enum pra_ai_reverb_zone_class {
    PRA_REV_ZONE_ENCLOSED_ROOM   = 0,
    PRA_REV_ZONE_GRAND_FOYER     = 1,
    PRA_REV_ZONE_PORCH_OPEN      = 2,
    PRA_REV_ZONE_ARCHWAY_PORTAL  = 3,
    PRA_REV_ZONE_OUTDOOR_GARDEN  = 4,
    PRA_REV_ZONE_MEDITATION_HALL = 5,
    PRA_REV_ZONE_CAVERN_STONE    = 6
} pra_ai_reverb_zone_class_t;

typedef enum pra_ai_reverb_poodle_echo {
    PRA_REV_POODLE_ABIGAY         = 0,
    PRA_REV_POODLE_ANNINNE_AMELIA = 1,
    PRA_REV_POODLE_DYMOND         = 2,
    PRA_REV_POODLE_ABIGAIL        = 3
} pra_ai_reverb_poodle_echo_t;

typedef struct pra_ai_reverb_geometry {
    double length_ft;
    double width_ft;
    double height_ft;
    double floor_alpha;
    double wall_alpha;
    double ceiling_alpha;
    double humidity_pct;
    double open_aperture_ratio;
    pra_ai_reverb_zone_class_t zone_class;
} pra_ai_reverb_geometry_t;

typedef struct pra_ai_reverb_solution {
    uint8_t dry_bypass;
    double  volume_m3;
    double  surface_area_m2;
    double  mean_alpha;
    double  rt60_sec;
    double  predelay_ms;
    double  wet_gain;
    double  damping_hz;
    double  schroeder_hz;
    double  critical_dist_m;
} pra_ai_reverb_solution_t;

typedef struct pra_ai_reverb_echo_plan {
    uint8_t echo_active;
    double  primary_delay_ms;
    double  secondary_delay_ms;
    double  primary_gain;
    double  secondary_gain;
    double  feedback_limit;
} pra_ai_reverb_echo_plan_t;

double pra_ai_reverb_air_attenuation_m(double humidity_pct);
int    pra_ai_reverb_is_dry_bypass(const pra_ai_reverb_geometry_t *geom);
int    pra_ai_reverb_solve_cavity(const pra_ai_reverb_geometry_t *geom, pra_ai_reverb_solution_t *out_sol);
int    pra_ai_reverb_compute_bark_echo(pra_ai_reverb_poodle_echo_t poodle,
                                       const pra_ai_reverb_solution_t *sol,
                                       pra_ai_reverb_echo_plan_t *out_echo);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_REVERB_H */

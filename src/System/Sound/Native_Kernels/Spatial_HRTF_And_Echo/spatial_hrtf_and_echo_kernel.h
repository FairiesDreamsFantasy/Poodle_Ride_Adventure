/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Kernel (C11 Header)
 *
 * iPadOS WebKit NaN-proof 3D spatial panner, Woodworth spherical ITD/ILD,
 * equal-power stereo + 5.1/7.1 VBAP surround gains, bounded Doppler shift,
 * and Hermite-interpolated dynamic acoustic echo preserving exact protected
 * character delay timings (120/250ms Anninne-Amelia; 150/300ms Abigay/Dymond/Abigail).
 */

#ifndef PRA_SPATIAL_HRTF_AND_ECHO_KERNEL_H
#define PRA_SPATIAL_HRTF_AND_ECHO_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SPATIAL_SPEED_OF_SOUND_MPS     343.2
#define PRA_SPATIAL_HEAD_RADIUS_M          0.0875
#define PRA_SPATIAL_MIN_REF_DISTANCE_M     1.0
#define PRA_SPATIAL_MAX_DISTANCE_M         10000.0
#define PRA_ECHO_MAX_DELAY_SAMPLES         32768u

/* Protected Character Echo Timings (milliseconds) */
#define PRA_ECHO_ANNINNE_PRIMARY_MS        120.0
#define PRA_ECHO_ANNINNE_SECONDARY_MS      250.0
#define PRA_ECHO_STANDARD_PRIMARY_MS       150.0
#define PRA_ECHO_STANDARD_SECONDARY_MS     300.0

typedef enum pra_distance_model {
    PRA_DIST_INVERSE = 0,
    PRA_DIST_LINEAR = 1,
    PRA_DIST_EXPONENTIAL = 2
} pra_distance_model_t;

typedef enum pra_echo_character_id {
    PRA_ECHO_CHAR_ABIGAY = 0,
    PRA_ECHO_CHAR_ANNINNE_AMELIA = 1,
    PRA_ECHO_CHAR_DYMOND = 2,
    PRA_ECHO_CHAR_ABIGAIL = 3
} pra_echo_character_id_t;

typedef enum pra_echo_area_class {
    PRA_AREA_FOYER_GRAND = 0,
    PRA_AREA_CHAMBER_INDOOR = 1,
    PRA_AREA_PORCH_SEMI_OPEN = 2,
    PRA_AREA_GARDEN_OPEN = 3,
    PRA_AREA_DRY_BYPASS = 4
} pra_echo_area_class_t;

typedef struct pra_vec3 {
    double x;
    double y;
    double z;
} pra_vec3_t;

typedef struct pra_spatial_listener {
    pra_vec3_t pos;
    pra_vec3_t forward;
    pra_vec3_t up;
    pra_vec3_t velocity;
} pra_spatial_listener_t;

typedef struct pra_spatial_source {
    pra_vec3_t pos;
    pra_vec3_t velocity;
    double ref_distance;
    double max_distance;
    double rolloff_factor;
    pra_distance_model_t model;
} pra_spatial_source_t;

typedef struct pra_spatial_solution {
    double distance_m;
    double azimuth_rad;
    double elevation_rad;
    double distance_gain;
    double itd_seconds;
    double ild_left_gain;
    double ild_right_gain;
    double stereo_left_gain;
    double stereo_right_gain;
    double doppler_pitch_ratio;
    double surround_51[6]; /* FL, FR, C, LFE, SL, SR */
    double surround_71[8]; /* FL, FR, C, LFE, SL, SR, RL, RR */
} pra_spatial_solution_t;

typedef struct pra_echo_profile {
    uint8_t enabled;
    double primary_delay_ms;
    double secondary_delay_ms;
    double primary_gain;
    double secondary_gain;
    double feedback;
    double high_damping_cutoff_hz;
} pra_echo_profile_t;

typedef struct pra_echo_delay_line {
    double sample_rate_hz;
    pra_echo_profile_t profile;
    uint32_t write_index;
    double lp_state;
    float buffer[PRA_ECHO_MAX_DELAY_SAMPLES];
} pra_echo_delay_line_t;

/* Spatial & HRTF math */
double pra_spatial_distance_attenuation(double distance_m, double ref_dist,
                                        double max_dist, double rolloff,
                                        pra_distance_model_t model);
double pra_spatial_woodworth_itd(double azimuth_rad);
void pra_spatial_head_shadow_ild(double azimuth_rad, double *out_left, double *out_right);
double pra_spatial_doppler_ratio(pra_vec3_t src_pos, pra_vec3_t src_vel,
                                 pra_vec3_t dst_pos, pra_vec3_t dst_vel);
void pra_spatial_vbap_51(double azimuth_rad, double out_gains[6]);
void pra_spatial_vbap_71(double azimuth_rad, double out_gains[8]);
void pra_spatial_solve(const pra_spatial_listener_t *listener,
                       const pra_spatial_source_t *source,
                       pra_spatial_solution_t *out);

/* Dynamic Acoustic Echo preserving protected character timings */
void pra_echo_resolve_profile(pra_echo_character_id_t character,
                              pra_echo_area_class_t area,
                              pra_echo_profile_t *out);
void pra_echo_init(pra_echo_delay_line_t *line, double sample_rate_hz,
                   const pra_echo_profile_t *profile);
void pra_echo_reset(pra_echo_delay_line_t *line);
double pra_echo_read_hermite(const pra_echo_delay_line_t *line, double delay_samples);
double pra_echo_process_sample(pra_echo_delay_line_t *line, double input);
void pra_echo_process_block(pra_echo_delay_line_t *line, const float *in,
                            float *out, size_t frames);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SPATIAL_HRTF_AND_ECHO_KERNEL_H */

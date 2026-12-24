/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Kernel (C11 Header)
 * Zero-hardcoding room acoustics engine: Eyring-Norris RT60, ISO 9613-1 air damping,
 * 1st-order image-source early reflections, Room Constant / Critical Distance wet gain,
 * and BIBO-stable 4-comb + 2-allpass Schroeder FDN reverb processor.
 */

#ifndef PRA_EYRING_NORRIS_REVERB_KERNEL_H
#define PRA_EYRING_NORRIS_REVERB_KERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SPEED_OF_SOUND_M_S 343.2
#define PRA_FT_TO_METERS 0.3048
#define PRA_REVERB_NUM_COMBS 4u
#define PRA_REVERB_NUM_ALLPASS 2u
#define PRA_REVERB_MAX_COMB_DELAY 4096u
#define PRA_REVERB_MAX_ALLPASS_DELAY 1024u
#define PRA_REVERB_MAX_FEEDBACK 0.96
#define PRA_REVERB_NUM_EARLY_TAPS 6u

typedef enum pra_acoustic_enclosure {
    PRA_ENCLOSURE_INDOOR_ROOM = 0,
    PRA_ENCLOSURE_OPEN_PORCH = 1,
    PRA_ENCLOSURE_ARCHWAY = 2,
    PRA_ENCLOSURE_MEDITATION_HALL = 3,
    PRA_ENCLOSURE_OUTDOOR_COURTYARD = 4
} pra_acoustic_enclosure_t;

typedef struct pra_room_cavity {
    double width_ft;
    double length_ft;
    double ceiling_ft;
    double floor_alpha;
    double ceiling_alpha;
    double wall_alpha;
    double temperature_c;
    double relative_humidity_pct;
    double listener_distance_m;
    pra_acoustic_enclosure_t enclosure;
} pra_room_cavity_t;

typedef struct pra_early_reflection_tap {
    double delay_sec;
    double gain;
    double pan; /* -1.0 left .. +1.0 right */
} pra_early_reflection_tap_t;

typedef struct pra_reverb_parameters {
    double volume_m3;
    double surface_area_m2;
    double mean_absorption;
    double air_attenuation_m;
    double rt60_sec;
    double room_constant_m2;
    double critical_distance_m;
    double wet_gain;
    double dry_gain;
    double pre_delay_sec;
    double schroeder_feedback;
    double hf_damping_hz;
    bool bypass_dry_zone;
    pra_early_reflection_tap_t early_taps[PRA_REVERB_NUM_EARLY_TAPS];
} pra_reverb_parameters_t;

typedef struct pra_comb_filter {
    float buffer[PRA_REVERB_MAX_COMB_DELAY];
    uint32_t delay_samples;
    uint32_t write_idx;
    float feedback;
    float damp_coeff;
    float lp_state;
} pra_comb_filter_t;

typedef struct pra_allpass_filter {
    float buffer[PRA_REVERB_MAX_ALLPASS_DELAY];
    uint32_t delay_samples;
    uint32_t write_idx;
    float feedback;
} pra_allpass_filter_t;

typedef struct pra_schroeder_tank {
    double sample_rate_hz;
    pra_comb_filter_t combs_l[PRA_REVERB_NUM_COMBS];
    pra_comb_filter_t combs_r[PRA_REVERB_NUM_COMBS];
    pra_allpass_filter_t allpass_l[PRA_REVERB_NUM_ALLPASS];
    pra_allpass_filter_t allpass_r[PRA_REVERB_NUM_ALLPASS];
    float wet_gain;
    float dry_gain;
    bool bypassed;
} pra_schroeder_tank_t;

double pra_iso9613_air_absorption_m(
    double freq_hz,
    double temp_c,
    double rel_humidity_pct
);

void pra_derive_eyring_reverb_params(
    const pra_room_cavity_t *cavity,
    double sample_rate_hz,
    pra_reverb_parameters_t *out_params
);

void pra_schroeder_tank_init(
    pra_schroeder_tank_t *tank,
    double sample_rate_hz
);

void pra_schroeder_tank_configure(
    pra_schroeder_tank_t *tank,
    const pra_reverb_parameters_t *params
);

void pra_schroeder_tank_reset(pra_schroeder_tank_t *tank);

void pra_schroeder_tank_process_block(
    pra_schroeder_tank_t *tank,
    const float *in_left,
    const float *in_right,
    float *out_left,
    float *out_right,
    size_t num_frames
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_EYRING_NORRIS_REVERB_KERNEL_H */

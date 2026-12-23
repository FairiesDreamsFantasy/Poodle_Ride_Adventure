/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (C11 Header)
 * Soft-knee ceiling limiter, multi-bus priority ducking matrix, LUFS momentary
 * loudness estimator, crest-factor analyzer, and Babylonian bus isolation.
 */
#ifndef PRA_AI_MIX_HEADROOM_H
#define PRA_AI_MIX_HEADROOM_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_MIX_BUS_COUNT              5u
#define PRA_AI_MIX_CEILING_DBFS          -1.0
#define PRA_AI_MIX_ABIGAY_YIP_GAIN        0.5125
#define PRA_AI_MIX_PETTING_GAIN_PRIMARY   1.040
#define PRA_AI_MIX_PETTING_GAIN_ABIGAIL   1.050

typedef enum {
    PRA_AI_MIX_BUS_TTS_SPEECH      = 0,
    PRA_AI_MIX_BUS_CRAFTED_VOCAL   = 1,
    PRA_AI_MIX_BUS_FOLEY_LANDING   = 2,
    PRA_AI_MIX_BUS_AMBIENT_REVERB  = 3,
    PRA_AI_MIX_BUS_BABYLONIAN_RAW  = 4
} pra_ai_mix_bus_id_t;

typedef struct {
    double threshold_db;
    double ceiling_db;
    double ratio;
    double knee_width_db;
    double attack_ms;
    double release_ms;
    double sample_rate_hz;
    double env_linear;
} pra_ai_mix_limiter_t;

typedef struct {
    double bus_input_rms[PRA_AI_MIX_BUS_COUNT];
    double bus_gain_out[PRA_AI_MIX_BUS_COUNT];
    double crafted_reverb_send;
    double babylonian_reverb_send;
    double summed_peak_linear;
    double limiter_gain_reduction_db;
    double momentary_lufs;
    double crest_factor_db;
    int32_t babylonian_isolated;
} pra_ai_mix_frame_report_t;

double pra_ai_mix_linear_to_db(double linear);
double pra_ai_mix_db_to_linear(double db);
void   pra_ai_mix_limiter_init(
    pra_ai_mix_limiter_t *lim,
    double threshold_db,
    double ceiling_db,
    double ratio,
    double knee_width_db,
    double attack_ms,
    double release_ms,
    double sample_rate_hz
);
double pra_ai_mix_soft_knee_gain_db(
    double input_db,
    double threshold_db,
    double ratio,
    double knee_width_db
);
double pra_ai_mix_limiter_process_sample(pra_ai_mix_limiter_t *lim, double sample);
double pra_ai_mix_momentary_lufs(const double *samples, size_t count);
double pra_ai_mix_crest_factor_db(const double *samples, size_t count);
double pra_ai_mix_bus_duck_gain(
    pra_ai_mix_bus_id_t bus,
    double              tts_activity,
    double              crafted_vocal_activity,
    double              foley_activity
);
pra_ai_mix_frame_report_t pra_ai_mix_evaluate_mix_frame(
    pra_ai_mix_limiter_t *lim,
    const double          bus_rms[PRA_AI_MIX_BUS_COUNT],
    int32_t               active_char_is_babylonian,
    double                requested_reverb_send
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_MIX_HEADROOM_H */

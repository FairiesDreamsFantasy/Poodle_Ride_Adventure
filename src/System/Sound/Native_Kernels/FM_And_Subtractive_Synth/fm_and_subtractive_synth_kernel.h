/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FM & Subtractive Synthesizer Kernel (C11 Header)
 *
 * 4-operator FM synthesis (8 algorithms + feedback), PolyBLEP anti-aliased
 * oscillators, 4-stage exponential ADSR envelopes, ZDF State-Variable Filter,
 * 4-pole nonlinear ladder filter, and 16-voice polyphonic LRU allocator.
 */

#ifndef PRA_FM_AND_SUBTRACTIVE_SYNTH_KERNEL_H
#define PRA_FM_AND_SUBTRACTIVE_SYNTH_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SYNTH_FM_OPERATORS 4u
#define PRA_SYNTH_MAX_VOICES   16u

typedef enum pra_osc_wave {
    PRA_WAVE_SINE = 0,
    PRA_WAVE_SAW = 1,
    PRA_WAVE_SQUARE = 2,
    PRA_WAVE_TRIANGLE = 3
} pra_osc_wave_t;

typedef enum pra_adsr_stage {
    PRA_ADSR_IDLE = 0,
    PRA_ADSR_ATTACK = 1,
    PRA_ADSR_DECAY = 2,
    PRA_ADSR_SUSTAIN = 3,
    PRA_ADSR_RELEASE = 4
} pra_adsr_stage_t;

typedef enum pra_svf_mode {
    PRA_SVF_LOWPASS = 0,
    PRA_SVF_HIGHPASS = 1,
    PRA_SVF_BANDPASS = 2,
    PRA_SVF_NOTCH = 3
} pra_svf_mode_t;

typedef struct pra_adsr_params {
    double attack_s;
    double decay_s;
    double sustain_level;
    double release_s;
} pra_adsr_params_t;

typedef struct pra_adsr_state {
    pra_adsr_stage_t stage;
    double level;
    double sample_rate_hz;
    pra_adsr_params_t params;
} pra_adsr_state_t;

typedef struct pra_polyblep_osc {
    pra_osc_wave_t wave;
    double phase;       /* [0, 1) */
    double freq_hz;
    double pulse_width; /* [0.05, 0.95] */
    double tri_integrator;
} pra_polyblep_osc_t;

typedef struct pra_zdf_svf {
    double g;
    double k;
    double a1;
    double a2;
    double a3;
    double ic1eq;
    double ic2eq;
} pra_zdf_svf_t;

typedef struct pra_ladder_filter {
    double cutoff_hz;
    double resonance; /* [0.0, 3.85] */
    double stage[4];
} pra_ladder_filter_t;

typedef struct pra_fm_operator_cfg {
    double freq_ratio;
    double detune_hz;
    double output_level;
    double feedback; /* Only used on op 3 (index 3) */
    pra_adsr_params_t env;
} pra_fm_operator_cfg_t;

typedef struct pra_fm_patch {
    uint32_t algorithm; /* 0..7 */
    pra_fm_operator_cfg_t ops[PRA_SYNTH_FM_OPERATORS];
} pra_fm_patch_t;

typedef struct pra_fm_voice {
    uint8_t active;
    uint8_t midi_note;
    uint64_t age_counter;
    double base_freq_hz;
    double velocity;
    double phase[PRA_SYNTH_FM_OPERATORS];
    double last_op3_out;
    double prev_op3_out;
    pra_adsr_state_t env[PRA_SYNTH_FM_OPERATORS];
} pra_fm_voice_t;

typedef struct pra_poly_fm_synth {
    double sample_rate_hz;
    uint64_t tick_counter;
    pra_fm_patch_t patch;
    pra_fm_voice_t voices[PRA_SYNTH_MAX_VOICES];
    pra_zdf_svf_t master_svf;
} pra_poly_fm_synth_t;

/* Utilities */
double pra_synth_midi_to_hz(double midi_note);
double pra_synth_polyblep(double t, double dt);

/* ADSR */
void pra_adsr_init(pra_adsr_state_t *env, double sample_rate_hz,
                   const pra_adsr_params_t *params);
void pra_adsr_gate_on(pra_adsr_state_t *env);
void pra_adsr_gate_off(pra_adsr_state_t *env);
double pra_adsr_tick(pra_adsr_state_t *env);

/* Oscillators & Filters */
void pra_osc_init(pra_polyblep_osc_t *osc, pra_osc_wave_t wave, double freq_hz);
double pra_osc_tick(pra_polyblep_osc_t *osc, double sample_rate_hz);

void pra_svf_set(pra_zdf_svf_t *svf, double sample_rate_hz,
                 double cutoff_hz, double q);
double pra_svf_tick(pra_zdf_svf_t *svf, double input, pra_svf_mode_t mode);

void pra_ladder_init(pra_ladder_filter_t *flt, double cutoff_hz, double resonance);
double pra_ladder_tick(pra_ladder_filter_t *flt, double input, double sample_rate_hz);

/* 4-Op FM Polyphonic Synthesizer */
void pra_fm_synth_init(pra_poly_fm_synth_t *synth, double sample_rate_hz,
                       const pra_fm_patch_t *patch);
int pra_fm_synth_note_on(pra_poly_fm_synth_t *synth, uint8_t midi_note,
                         double velocity);
void pra_fm_synth_note_off(pra_poly_fm_synth_t *synth, uint8_t midi_note);
void pra_fm_synth_render(pra_poly_fm_synth_t *synth, float *mono_out, size_t frames);

#ifdef __cplusplus
}
#endif

#endif /* PRA_FM_AND_SUBTRACTIVE_SYNTH_KERNEL_H */

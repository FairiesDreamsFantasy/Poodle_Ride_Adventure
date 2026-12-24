/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_FORMANT_SYNTH_BANK_H
#define PRA_PDL_FORMANT_SYNTH_BANK_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_SYNTH_FORMANT_COUNT  4u
#define PRA_PDL_SYNTH_ABIGAY_GAIN    0.5125

typedef enum PraPdlVoiceProfileId {
    PRA_PDL_VOICE_ABIGAY = 0,
    PRA_PDL_VOICE_ANNINNE_AMELIA = 1,
    PRA_PDL_VOICE_DYMOND = 2,
    PRA_PDL_VOICE_ABIGAIL = 3,
    PRA_PDL_VOICE_CLASSIC_A = 4,
    PRA_PDL_VOICE_CLASSIC_AA = 5,
    PRA_PDL_VOICE_BABYLONIAN = 6
} PraPdlVoiceProfileId;

typedef struct PraPdlFormantBand {
    double center_hz;
    double bandwidth_hz;
    double amplitude;
} PraPdlFormantBand;

typedef struct PraPdlBiquadState {
    double b0, b1, b2, a1, a2;
    double z1, z2;
} PraPdlBiquadState;

typedef struct PraPdlVoicePreset {
    PraPdlVoiceProfileId id;
    double f0_hz;
    double output_gain;
    double open_quotient;
    PraPdlFormantBand bands[PRA_PDL_SYNTH_FORMANT_COUNT];
    bool crafted_allowed;
} PraPdlVoicePreset;

typedef struct PraPdlFormantSynthEngine {
    PraPdlVoicePreset preset;
    PraPdlBiquadState filters[PRA_PDL_SYNTH_FORMANT_COUNT];
    double sample_rate_hz;
    double glottal_phase;
} PraPdlFormantSynthEngine;

PraPdlVoicePreset pra_pdl_synth_get_preset(PraPdlVoiceProfileId id);
void pra_pdl_synth_biquad_bandpass(PraPdlBiquadState *bq, double fs, double fc, double bw);
void pra_pdl_synth_engine_init(PraPdlFormantSynthEngine *eng, PraPdlVoiceProfileId id, double sr);
double pra_pdl_synth_glottal_excitation(double phase_01, double open_quotient);
void pra_pdl_synth_render_block(PraPdlFormantSynthEngine *eng, double *out_samples, size_t count, double duration_s);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_FORMANT_SYNTH_BANK_H */

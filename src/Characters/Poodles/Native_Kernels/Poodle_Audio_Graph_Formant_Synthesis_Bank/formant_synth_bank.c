/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "formant_synth_bank.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

PraPdlVoicePreset pra_pdl_synth_get_preset(PraPdlVoiceProfileId id) {
    PraPdlVoicePreset p;
    memset(&p, 0, sizeof(p));
    p.id = id;
    if (id == PRA_PDL_VOICE_BABYLONIAN) {
        p.crafted_allowed = false;
        p.output_gain = 0.0;
        return p;
    }

    p.crafted_allowed = true;
    switch (id) {
        case PRA_PDL_VOICE_ABIGAY:
            p.f0_hz = 360.0;
            p.output_gain = PRA_PDL_SYNTH_ABIGAY_GAIN;
            p.open_quotient = 0.56;
            p.bands[0] = (PraPdlFormantBand){680.0, 95.0, 0.88};
            p.bands[1] = (PraPdlFormantBand){1420.0, 130.0, 0.64};
            p.bands[2] = (PraPdlFormantBand){2680.0, 185.0, 0.36};
            p.bands[3] = (PraPdlFormantBand){3750.0, 240.0, 0.18};
            break;
        case PRA_PDL_VOICE_ANNINNE_AMELIA:
            p.f0_hz = 374.0;
            p.output_gain = 0.500;
            p.open_quotient = 0.54;
            p.bands[0] = (PraPdlFormantBand){705.0, 92.0, 0.86};
            p.bands[1] = (PraPdlFormantBand){1480.0, 128.0, 0.66};
            p.bands[2] = (PraPdlFormantBand){2790.0, 180.0, 0.38};
            p.bands[3] = (PraPdlFormantBand){3890.0, 235.0, 0.20};
            break;
        case PRA_PDL_VOICE_DYMOND:
            p.f0_hz = 330.0;
            p.output_gain = 0.500;
            p.open_quotient = 0.62;
            p.bands[0] = (PraPdlFormantBand){590.0, 105.0, 0.92};
            p.bands[1] = (PraPdlFormantBand){1310.0, 140.0, 0.62};
            p.bands[2] = (PraPdlFormantBand){2520.0, 195.0, 0.34};
            p.bands[3] = (PraPdlFormantBand){3520.0, 250.0, 0.16};
            break;
        case PRA_PDL_VOICE_ABIGAIL:
            p.f0_hz = 385.0;
            p.output_gain = 0.500;
            p.open_quotient = 0.52;
            p.bands[0] = (PraPdlFormantBand){725.0, 88.0, 0.84};
            p.bands[1] = (PraPdlFormantBand){1560.0, 122.0, 0.68};
            p.bands[2] = (PraPdlFormantBand){2880.0, 175.0, 0.40};
            p.bands[3] = (PraPdlFormantBand){4020.0, 225.0, 0.22};
            break;
        case PRA_PDL_VOICE_CLASSIC_AA:
            p.f0_hz = 320.0;
            p.output_gain = 0.480;
            p.open_quotient = 0.64;
            p.bands[0] = (PraPdlFormantBand){560.0, 110.0, 0.90};
            p.bands[1] = (PraPdlFormantBand){1240.0, 150.0, 0.58};
            p.bands[2] = (PraPdlFormantBand){2400.0, 210.0, 0.30};
            p.bands[3] = (PraPdlFormantBand){3380.0, 260.0, 0.14};
            break;
        case PRA_PDL_VOICE_CLASSIC_A:
        default:
            p.f0_hz = 345.0;
            p.output_gain = 0.485;
            p.open_quotient = 0.60;
            p.bands[0] = (PraPdlFormantBand){620.0, 102.0, 0.89};
            p.bands[1] = (PraPdlFormantBand){1360.0, 142.0, 0.60};
            p.bands[2] = (PraPdlFormantBand){2580.0, 200.0, 0.32};
            p.bands[3] = (PraPdlFormantBand){3600.0, 250.0, 0.15};
            break;
    }
    return p;
}

void pra_pdl_synth_biquad_bandpass(PraPdlBiquadState *bq, double fs, double fc, double bw) {
    if (!bq) return;
    double sr = fmax(8000.0, fs);
    double center = fmax(60.0, fmin(0.45 * sr, fc));
    double width = fmax(15.0, bw);
    double w0 = 2.0 * M_PI * center / sr;
    double q = center / width;
    double alpha = sin(w0) / (2.0 * fmax(0.25, q));
    double a0 = 1.0 + alpha;
    bq->b0 = alpha / a0;
    bq->b1 = 0.0;
    bq->b2 = -alpha / a0;
    bq->a1 = (-2.0 * cos(w0)) / a0;
    bq->a2 = (1.0 - alpha) / a0;
    bq->z1 = 0.0;
    bq->z2 = 0.0;
}

void pra_pdl_synth_engine_init(PraPdlFormantSynthEngine *eng, PraPdlVoiceProfileId id, double sr) {
    if (!eng) return;
    eng->preset = pra_pdl_synth_get_preset(id);
    eng->sample_rate_hz = fmax(8000.0, sr);
    eng->glottal_phase = 0.0;
    for (uint32_t k = 0u; k < PRA_PDL_SYNTH_FORMANT_COUNT; ++k) {
        pra_pdl_synth_biquad_bandpass(
            &eng->filters[k],
            eng->sample_rate_hz,
            eng->preset.bands[k].center_hz,
            eng->preset.bands[k].bandwidth_hz
        );
    }
}

double pra_pdl_synth_glottal_excitation(double phase_01, double open_quotient) {
    double t = phase_01 - floor(phase_01);
    double oq = fmax(0.25, fmin(0.88, open_quotient));
    if (t >= oq) return 0.0;
    double u = t / oq;
    /* Smooth Rosenberg polynomial glottal flow derivative */
    return (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u);
}

static inline double step_biquad(PraPdlBiquadState *bq, double x) {
    double y = bq->b0 * x + bq->z1;
    bq->z1 = bq->b1 * x - bq->a1 * y + bq->z2;
    bq->z2 = bq->b2 * x - bq->a2 * y;
    return y;
}

void pra_pdl_synth_render_block(PraPdlFormantSynthEngine *eng, double *out_samples, size_t count, double duration_s) {
    if (!eng || !out_samples || count == 0u) return;
    if (!eng->preset.crafted_allowed) {
        memset(out_samples, 0, count * sizeof(double));
        return;
    }
    double dur = fmax(0.05, duration_s);
    double sr = eng->sample_rate_hz;
    double dphi = eng->preset.f0_hz / sr;
    for (size_t i = 0u; i < count; ++i) {
        double t_s = (double)i / sr;
        double env = (t_s >= dur) ? 0.0 : sin(M_PI * (t_s / dur)) * exp(-2.2 * (t_s / dur));
        double g = pra_pdl_synth_glottal_excitation(eng->glottal_phase, eng->preset.open_quotient);
        eng->glottal_phase += dphi;
        if (eng->glottal_phase >= 1.0) eng->glottal_phase -= floor(eng->glottal_phase);

        double tract = 0.0;
        for (uint32_t k = 0u; k < PRA_PDL_SYNTH_FORMANT_COUNT; ++k) {
            tract += eng->preset.bands[k].amplitude * step_biquad(&eng->filters[k], g);
        }
        out_samples[i] = tanh(tract * env) * eng->preset.output_gain;
    }
}

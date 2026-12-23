/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (C11)
 * Implements soft-knee true-peak limiting, multi-bus priority ducking,
 * momentary LUFS loudness estimation, crest-factor measurement, and
 * strict Babylonian acoustic bus isolation.
 */
#include "pra_ai_mix_headroom.h"
#include <math.h>
#include <string.h>

static double pra_mix_clamp(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

double pra_ai_mix_linear_to_db(double linear) {
    double mag = fabs(linear);
    if (mag < 1e-12) {
        return -240.0;
    }
    return 20.0 * log10(mag);
}

double pra_ai_mix_db_to_linear(double db) {
    if (db <= -240.0) {
        return 0.0;
    }
    return pow(10.0, db / 20.0);
}

void pra_ai_mix_limiter_init(
    pra_ai_mix_limiter_t *lim,
    double threshold_db,
    double ceiling_db,
    double ratio,
    double knee_width_db,
    double attack_ms,
    double release_ms,
    double sample_rate_hz
) {
    if (!lim) {
        return;
    }
    lim->threshold_db = threshold_db;
    lim->ceiling_db = ceiling_db;
    lim->ratio = (ratio < 1.0) ? 1.0 : ratio;
    lim->knee_width_db = (knee_width_db < 0.0) ? 0.0 : knee_width_db;
    lim->attack_ms = (attack_ms < 0.05) ? 0.05 : attack_ms;
    lim->release_ms = (release_ms < 1.0) ? 1.0 : release_ms;
    lim->sample_rate_hz = (sample_rate_hz < 8000.0) ? 48000.0 : sample_rate_hz;
    lim->env_linear = 0.0;
}

double pra_ai_mix_soft_knee_gain_db(
    double input_db,
    double threshold_db,
    double ratio,
    double knee_width_db
) {
    double safe_ratio = (ratio < 1.0) ? 1.0 : ratio;
    double safe_knee = (knee_width_db < 0.0) ? 0.0 : knee_width_db;
    double overshoot = input_db - threshold_db;
    double half_knee = 0.5 * safe_knee;

    if (2.0 * overshoot <= -safe_knee) {
        return 0.0;
    }
    if (2.0 * fabs(overshoot) < safe_knee && safe_knee > 1e-9) {
        double term = overshoot + half_knee;
        double compressed = input_db + ((1.0 / safe_ratio) - 1.0) * (term * term) / (2.0 * safe_knee);
        return compressed - input_db;
    }
    double compressed = threshold_db + overshoot / safe_ratio;
    return compressed - input_db;
}

double pra_ai_mix_limiter_process_sample(pra_ai_mix_limiter_t *lim, double sample) {
    if (!lim) {
        return sample;
    }
    double abs_in = fabs(sample);
    double attack_coeff = exp(-1000.0 / (lim->attack_ms * lim->sample_rate_hz));
    double release_coeff = exp(-1000.0 / (lim->release_ms * lim->sample_rate_hz));

    if (abs_in > lim->env_linear) {
        lim->env_linear = attack_coeff * lim->env_linear + (1.0 - attack_coeff) * abs_in;
    } else {
        lim->env_linear = release_coeff * lim->env_linear + (1.0 - release_coeff) * abs_in;
    }

    double env_db = pra_ai_mix_linear_to_db(lim->env_linear);
    double gr_db = pra_ai_mix_soft_knee_gain_db(env_db, lim->threshold_db, lim->ratio, lim->knee_width_db);
    double out = sample * pra_ai_mix_db_to_linear(gr_db);

    double ceil_lin = pra_ai_mix_db_to_linear(lim->ceiling_db);
    if (fabs(out) > ceil_lin) {
        out = (out >= 0.0) ? ceil_lin : -ceil_lin;
    }
    return out;
}

double pra_ai_mix_momentary_lufs(const double *samples, size_t count) {
    if (!samples || count == 0u) {
        return -70.0;
    }
    double sum_sq = 0.0;
    for (size_t i = 0; i < count; ++i) {
        sum_sq += samples[i] * samples[i];
    }
    double mean_sq = sum_sq / (double)count;
    if (mean_sq <= 1e-12) {
        return -70.0;
    }
    /* ITU-R BS.1770-4 reference constant (-0.691 dB offset) */
    double lufs = -0.691 + 10.0 * log10(mean_sq);
    return pra_mix_clamp(lufs, -70.0, 0.0);
}

double pra_ai_mix_crest_factor_db(const double *samples, size_t count) {
    if (!samples || count == 0u) {
        return 0.0;
    }
    double peak = 0.0;
    double sum_sq = 0.0;
    for (size_t i = 0; i < count; ++i) {
        double a = fabs(samples[i]);
        if (a > peak) {
            peak = a;
        }
        sum_sq += a * a;
    }
    double rms = sqrt(sum_sq / (double)count);
    if (rms <= 1e-12 || peak <= 1e-12) {
        return 0.0;
    }
    return 20.0 * log10(peak / rms);
}

double pra_ai_mix_bus_duck_gain(
    pra_ai_mix_bus_id_t bus,
    double              tts_activity,
    double              crafted_vocal_activity,
    double              foley_activity
) {
    double tts = pra_mix_clamp(tts_activity, 0.0, 1.0);
    double voc = pra_mix_clamp(crafted_vocal_activity, 0.0, 1.0);
    double fol = pra_mix_clamp(foley_activity, 0.0, 1.0);

    switch (bus) {
        case PRA_AI_MIX_BUS_TTS_SPEECH:
            /* Screen-reader accessibility speech is never ducked */
            return 1.0;

        case PRA_AI_MIX_BUS_CRAFTED_VOCAL:
            /* Preserve crafted barks (0.5125) and petting gains (1.040/1.050); gentle -3 dB under TTS only */
            return pra_ai_mix_db_to_linear(-3.0 * tts);

        case PRA_AI_MIX_BUS_FOLEY_LANDING:
            /* Duck landing/footstep foley under TTS (-7 dB) and crafted vocal (-2.5 dB) */
            return pra_ai_mix_db_to_linear(-7.0 * tts - 2.5 * voc);

        case PRA_AI_MIX_BUS_AMBIENT_REVERB:
            /* Duck ambient/reverb bed under TTS (-10 dB), vocal (-4 dB), and heavy foley (-1.5 dB) */
            return pra_ai_mix_db_to_linear(-10.0 * tts - 4.0 * voc - 1.5 * fol);

        case PRA_AI_MIX_BUS_BABYLONIAN_RAW:
            /* Keep Babylonian noise strictly attenuated under TTS (-12 dB) & capped */
            return pra_ai_mix_db_to_linear(-12.0 * tts - 3.0 * voc);

        default:
            return 0.0;
    }
}

pra_ai_mix_frame_report_t pra_ai_mix_evaluate_mix_frame(
    pra_ai_mix_limiter_t *lim,
    const double          bus_rms[PRA_AI_MIX_BUS_COUNT],
    int32_t               active_char_is_babylonian,
    double                requested_reverb_send
) {
    pra_ai_mix_frame_report_t rep;
    memset(&rep, 0, sizeof(rep));
    if (!bus_rms) {
        return rep;
    }

    double tts_act = pra_mix_clamp(bus_rms[PRA_AI_MIX_BUS_TTS_SPEECH] * 2.5, 0.0, 1.0);
    double voc_act = pra_mix_clamp(bus_rms[PRA_AI_MIX_BUS_CRAFTED_VOCAL] * 2.0, 0.0, 1.0);
    double fol_act = pra_mix_clamp(bus_rms[PRA_AI_MIX_BUS_FOLEY_LANDING] * 2.0, 0.0, 1.0);

    double energy_sum = 0.0;
    double peak_sum = 0.0;

    for (size_t b = 0; b < PRA_AI_MIX_BUS_COUNT; ++b) {
        double in_rms = (bus_rms[b] < 0.0) ? 0.0 : bus_rms[b];
        rep.bus_input_rms[b] = in_rms;
        double gain = pra_ai_mix_bus_duck_gain((pra_ai_mix_bus_id_t)b, tts_act, voc_act, fol_act);
        if (b == PRA_AI_MIX_BUS_BABYLONIAN_RAW && !active_char_is_babylonian) {
            gain = 0.0;
        }
        if (b == PRA_AI_MIX_BUS_CRAFTED_VOCAL && active_char_is_babylonian) {
            gain = 0.0;
        }
        rep.bus_gain_out[b] = gain;
        double scaled = in_rms * gain;
        energy_sum += scaled * scaled;
        peak_sum += scaled * 1.4142135623730951;
    }

    double clamped_send = pra_mix_clamp(requested_reverb_send, 0.0, 1.0);
    if (active_char_is_babylonian) {
        /* Babylonian isolation barrier: zero reverb/echo bus coupling */
        rep.crafted_reverb_send = 0.0;
        rep.babylonian_reverb_send = 0.0;
        rep.babylonian_isolated = 1;
    } else {
        rep.crafted_reverb_send = clamped_send;
        rep.babylonian_reverb_send = 0.0;
        rep.babylonian_isolated = 1;
    }

    double rms_total = sqrt(energy_sum);
    rep.momentary_lufs = (energy_sum > 1e-12)
        ? pra_mix_clamp(-0.691 + 10.0 * log10(energy_sum), -70.0, 0.0)
        : -70.0;
    rep.crest_factor_db = (rms_total > 1e-12 && peak_sum > 1e-12)
        ? 20.0 * log10(peak_sum / rms_total)
        : 0.0;

    if (lim) {
        double peak_db = pra_ai_mix_linear_to_db(peak_sum);
        rep.limiter_gain_reduction_db = pra_ai_mix_soft_knee_gain_db(
            peak_db, lim->threshold_db, lim->ratio, lim->knee_width_db
        );
        rep.summed_peak_linear = pra_ai_mix_limiter_process_sample(lim, peak_sum);
    } else {
        rep.limiter_gain_reduction_db = 0.0;
        rep.summed_peak_linear = peak_sum;
    }
    return rep;
}

/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FM & Subtractive Synthesizer Kernel (C11 Implementation)
 */

#include "fm_and_subtractive_synth_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

double pra_synth_midi_to_hz(double midi_note) {
    double n = clamp_d(midi_note, 0.0, 127.0);
    return 440.0 * pow(2.0, (n - 69.0) / 12.0);
}

double pra_synth_polyblep(double t, double dt) {
    if (dt <= 0.0 || !isfinite(dt)) return 0.0;
    if (t < dt) {
        double x = t / dt;
        return x + x - x * x - 1.0;
    }
    if (t > 1.0 - dt) {
        double x = (t - 1.0) / dt;
        return x * x + x + x + 1.0;
    }
    return 0.0;
}

void pra_adsr_init(pra_adsr_state_t *env, double sample_rate_hz,
                   const pra_adsr_params_t *params) {
    if (!env) return;
    memset(env, 0, sizeof(*env));
    env->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    env->stage = PRA_ADSR_IDLE;
    env->level = 0.0;
    if (params) {
        env->params.attack_s = clamp_d(params->attack_s, 0.001, 10.0);
        env->params.decay_s = clamp_d(params->decay_s, 0.002, 10.0);
        env->params.sustain_level = clamp_d(params->sustain_level, 0.0, 1.0);
        env->params.release_s = clamp_d(params->release_s, 0.003, 12.0);
    } else {
        env->params.attack_s = 0.01;
        env->params.decay_s = 0.15;
        env->params.sustain_level = 0.65;
        env->params.release_s = 0.22;
    }
}

void pra_adsr_gate_on(pra_adsr_state_t *env) {
    if (!env) return;
    env->stage = PRA_ADSR_ATTACK;
}

void pra_adsr_gate_off(pra_adsr_state_t *env) {
    if (!env) return;
    if (env->stage != PRA_ADSR_IDLE) {
        env->stage = PRA_ADSR_RELEASE;
    }
}

double pra_adsr_tick(pra_adsr_state_t *env) {
    if (!env) return 0.0;
    double fs = env->sample_rate_hz;
    switch (env->stage) {
        case PRA_ADSR_IDLE:
            env->level = 0.0;
            return 0.0;
        case PRA_ADSR_ATTACK: {
            double inc = 1.0 / (env->params.attack_s * fs);
            env->level += inc;
            if (env->level >= 1.0) {
                env->level = 1.0;
                env->stage = PRA_ADSR_DECAY;
            }
            return env->level;
        }
        case PRA_ADSR_DECAY: {
            double coeff = exp(-4.60517 / (env->params.decay_s * fs));
            env->level = env->params.sustain_level +
                         (env->level - env->params.sustain_level) * coeff;
            if (fabs(env->level - env->params.sustain_level) < 1.0e-4) {
                env->level = env->params.sustain_level;
                env->stage = PRA_ADSR_SUSTAIN;
            }
            return env->level;
        }
        case PRA_ADSR_SUSTAIN:
            env->level = env->params.sustain_level;
            return env->level;
        case PRA_ADSR_RELEASE: {
            double coeff = exp(-6.90775 / (env->params.release_s * fs));
            env->level *= coeff;
            if (env->level < 1.0e-4) {
                env->level = 0.0;
                env->stage = PRA_ADSR_IDLE;
            }
            return env->level;
        }
    }
    return 0.0;
}

void pra_osc_init(pra_polyblep_osc_t *osc, pra_osc_wave_t wave, double freq_hz) {
    if (!osc) return;
    osc->wave = wave;
    osc->phase = 0.0;
    osc->freq_hz = clamp_d(freq_hz, 8.0, 20000.0);
    osc->pulse_width = 0.5;
    osc->tri_integrator = 0.0;
}

double pra_osc_tick(pra_polyblep_osc_t *osc, double sample_rate_hz) {
    if (!osc) return 0.0;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double dt = clamp_d(osc->freq_hz / fs, 1.0e-6, 0.45);
    double t = osc->phase;
    double out = 0.0;

    switch (osc->wave) {
        case PRA_WAVE_SINE:
            out = sin(2.0 * M_PI * t);
            break;
        case PRA_WAVE_SAW:
            out = (2.0 * t - 1.0) - pra_synth_polyblep(t, dt);
            break;
        case PRA_WAVE_SQUARE: {
            double pw = clamp_d(osc->pulse_width, 0.05, 0.95);
            out = (t < pw) ? 1.0 : -1.0;
            out += pra_synth_polyblep(t, dt);
            double t2 = fmod(t + 1.0 - pw, 1.0);
            out -= pra_synth_polyblep(t2, dt);
            break;
        }
        case PRA_WAVE_TRIANGLE: {
            double sq = (t < 0.5) ? 1.0 : -1.0;
            sq += pra_synth_polyblep(t, dt);
            sq -= pra_synth_polyblep(fmod(t + 0.5, 1.0), dt);
            osc->tri_integrator = (4.0 * dt * sq) + (1.0 - 4.0 * dt) * osc->tri_integrator;
            out = clamp_d(osc->tri_integrator, -1.0, 1.0);
            break;
        }
    }

    osc->phase += dt;
    if (osc->phase >= 1.0) osc->phase -= 1.0;
    return isfinite(out) ? out : 0.0;
}

void pra_svf_set(pra_zdf_svf_t *svf, double sample_rate_hz,
                 double cutoff_hz, double q) {
    if (!svf) return;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double fc = clamp_d(cutoff_hz, 18.0, fs * 0.44);
    double q_c = clamp_d(q, 0.35, 24.0);
    svf->g = tan(M_PI * fc / fs);
    svf->k = 1.0 / q_c;
    svf->a1 = 1.0 / (1.0 + svf->g * (svf->g + svf->k));
    svf->a2 = svf->g * svf->a1;
    svf->a3 = svf->g * svf->a2;
}

double pra_svf_tick(pra_zdf_svf_t *svf, double input, pra_svf_mode_t mode) {
    if (!svf) return 0.0;
    double v0 = isfinite(input) ? input : 0.0;
    double v3 = v0 - svf->ic2eq;
    double v1 = svf->a1 * svf->ic1eq + svf->a2 * v3;
    double v2 = svf->ic2eq + svf->a2 * svf->ic1eq + svf->a3 * v3;
    svf->ic1eq = 2.0 * v1 - svf->ic1eq;
    svf->ic2eq = 2.0 * v2 - svf->ic2eq;

    if (!isfinite(svf->ic1eq) || fabs(svf->ic1eq) < 1.0e-24) svf->ic1eq = 0.0;
    if (!isfinite(svf->ic2eq) || fabs(svf->ic2eq) < 1.0e-24) svf->ic2eq = 0.0;

    switch (mode) {
        case PRA_SVF_HIGHPASS: return v0 - svf->k * v1 - v2;
        case PRA_SVF_BANDPASS: return v1;
        case PRA_SVF_NOTCH:    return v0 - svf->k * v1;
        case PRA_SVF_LOWPASS:
        default:               return v2;
    }
}

void pra_ladder_init(pra_ladder_filter_t *flt, double cutoff_hz, double resonance) {
    if (!flt) return;
    memset(flt, 0, sizeof(*flt));
    flt->cutoff_hz = clamp_d(cutoff_hz, 20.0, 18000.0);
    flt->resonance = clamp_d(resonance, 0.0, 3.85);
}

double pra_ladder_tick(pra_ladder_filter_t *flt, double input, double sample_rate_hz) {
    if (!flt) return 0.0;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double fc = clamp_d(flt->cutoff_hz, 20.0, fs * 0.38);
    double g = clamp_d(1.0 - exp(-2.0 * M_PI * fc / fs), 0.0005, 0.85);
    double x = isfinite(input) ? input : 0.0;
    double fb = flt->resonance * flt->stage[3];
    double drive = tanh(x - fb);

    flt->stage[0] += g * (drive - tanh(flt->stage[0]));
    flt->stage[1] += g * (tanh(flt->stage[0]) - tanh(flt->stage[1]));
    flt->stage[2] += g * (tanh(flt->stage[1]) - tanh(flt->stage[2]));
    flt->stage[3] += g * (tanh(flt->stage[2]) - tanh(flt->stage[3]));
    for (int i = 0; i < 4; ++i) {
        if (!isfinite(flt->stage[i]) || fabs(flt->stage[i]) < 1.0e-24) flt->stage[i] = 0.0;
    }
    return flt->stage[3];
}

void pra_fm_synth_init(pra_poly_fm_synth_t *synth, double sample_rate_hz,
                       const pra_fm_patch_t *patch) {
    if (!synth) return;
    memset(synth, 0, sizeof(*synth));
    synth->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    if (patch) {
        synth->patch = *patch;
    } else {
        synth->patch.algorithm = 0u;
        static const double kRatios[4] = { 1.0, 2.0, 3.0, 1.0 };
        static const double kLevels[4] = { 0.85, 0.45, 0.28, 0.20 };
        for (uint32_t i = 0; i < PRA_SYNTH_FM_OPERATORS; ++i) {
            synth->patch.ops[i].freq_ratio = kRatios[i];
            synth->patch.ops[i].detune_hz = 0.0;
            synth->patch.ops[i].output_level = kLevels[i];
            synth->patch.ops[i].feedback = (i == 3u) ? 0.18 : 0.0;
            synth->patch.ops[i].env.attack_s = 0.008;
            synth->patch.ops[i].env.decay_s = 0.24;
            synth->patch.ops[i].env.sustain_level = 0.45;
            synth->patch.ops[i].env.release_s = 0.30;
        }
    }
    pra_svf_set(&synth->master_svf, synth->sample_rate_hz, 9500.0, 0.7071);
}

int pra_fm_synth_note_on(pra_poly_fm_synth_t *synth, uint8_t midi_note, double velocity) {
    if (!synth) return -1;
    uint32_t slot = 0u;
    uint8_t found_free = 0u;
    uint64_t oldest_age = UINT64_MAX;

    for (uint32_t i = 0; i < PRA_SYNTH_MAX_VOICES; ++i) {
        if (!synth->voices[i].active) {
            slot = i;
            found_free = 1u;
            break;
        }
        if (synth->voices[i].age_counter < oldest_age) {
            oldest_age = synth->voices[i].age_counter;
            slot = i;
        }
    }
    (void)found_free;

    pra_fm_voice_t *v = &synth->voices[slot];
    memset(v, 0, sizeof(*v));
    v->active = 1u;
    v->midi_note = midi_note;
    v->age_counter = ++synth->tick_counter;
    v->base_freq_hz = pra_synth_midi_to_hz((double)midi_note);
    v->velocity = clamp_d(velocity, 0.05, 1.0);
    for (uint32_t op = 0; op < PRA_SYNTH_FM_OPERATORS; ++op) {
        pra_adsr_init(&v->env[op], synth->sample_rate_hz, &synth->patch.ops[op].env);
        pra_adsr_gate_on(&v->env[op]);
    }
    return (int)slot;
}

void pra_fm_synth_note_off(pra_poly_fm_synth_t *synth, uint8_t midi_note) {
    if (!synth) return;
    for (uint32_t i = 0; i < PRA_SYNTH_MAX_VOICES; ++i) {
        if (synth->voices[i].active && synth->voices[i].midi_note == midi_note) {
            for (uint32_t op = 0; op < PRA_SYNTH_FM_OPERATORS; ++op) {
                pra_adsr_gate_off(&synth->voices[i].env[op]);
            }
        }
    }
}

static double tick_fm_voice(pra_fm_voice_t *v, const pra_fm_patch_t *patch, double fs) {
    double e[PRA_SYNTH_FM_OPERATORS];
    uint8_t any_running = 0u;
    for (uint32_t i = 0; i < PRA_SYNTH_FM_OPERATORS; ++i) {
        e[i] = pra_adsr_tick(&v->env[i]) * patch->ops[i].output_level;
        if (v->env[i].stage != PRA_ADSR_IDLE) any_running = 1u;
    }
    if (!any_running) {
        v->active = 0u;
        return 0.0;
    }

    double inc[PRA_SYNTH_FM_OPERATORS];
    for (uint32_t i = 0; i < PRA_SYNTH_FM_OPERATORS; ++i) {
        double f = clamp_d(v->base_freq_hz * patch->ops[i].freq_ratio + patch->ops[i].detune_hz,
                           8.0, fs * 0.45);
        inc[i] = (2.0 * M_PI * f) / fs;
    }

    double fb_mod = clamp_d(patch->ops[3].feedback, 0.0, 1.5) * 0.5 * (v->last_op3_out + v->prev_op3_out);
    double op3 = sin(v->phase[3] + fb_mod) * e[3];
    v->prev_op3_out = v->last_op3_out;
    v->last_op3_out = op3;

    double out = 0.0;
    switch (patch->algorithm % 8u) {
        case 0u: { /* 4 -> 3 -> 2 -> 1 (serial stack) */
            double op2 = sin(v->phase[2] + 3.2 * op3) * e[2];
            double op1 = sin(v->phase[1] + 3.2 * op2) * e[1];
            out = sin(v->phase[0] + 3.2 * op1) * e[0];
            break;
        }
        case 1u: { /* (4 + 3) -> 2 -> 1 */
            double op2 = sin(v->phase[2]) * e[2];
            double op1 = sin(v->phase[1] + 2.5 * (op3 + op2)) * e[1];
            out = sin(v->phase[0] + 3.0 * op1) * e[0];
            break;
        }
        case 2u: { /* (4 -> 3) + (2 -> 1) dual pair */
            double op2 = sin(v->phase[2] + 3.0 * op3) * e[2];
            double op1 = sin(v->phase[1]) * e[1];
            double op0 = sin(v->phase[0] + 3.0 * op1) * e[0];
            out = 0.5 * (op0 + op2);
            break;
        }
        case 3u: { /* 4 -> (3 + 2 + 1) parallel carriers modulated by 4 */
            double op2 = sin(v->phase[2] + 2.4 * op3) * e[2];
            double op1 = sin(v->phase[1] + 2.4 * op3) * e[1];
            double op0 = sin(v->phase[0] + 2.4 * op3) * e[0];
            out = (op0 + op1 + op2) / 3.0;
            break;
        }
        case 4u: { /* (4 -> 3 -> 2) + 1 */
            double op2 = sin(v->phase[2] + 2.8 * op3) * e[2];
            double op1 = sin(v->phase[1] + 2.8 * op2) * e[1];
            double op0 = sin(v->phase[0]) * e[0];
            out = 0.5 * (op0 + op1);
            break;
        }
        case 5u: { /* (4 -> 3) + 2 + 1 */
            double op2 = sin(v->phase[2] + 3.0 * op3) * e[2];
            double op1 = sin(v->phase[1]) * e[1];
            double op0 = sin(v->phase[0]) * e[0];
            out = (op0 + op1 + op2) / 3.0;
            break;
        }
        case 6u: { /* (4 + 3 + 2) -> 1 */
            double op2 = sin(v->phase[2]) * e[2];
            double op1 = sin(v->phase[1]) * e[1];
            out = sin(v->phase[0] + 2.0 * (op3 + op2 + op1)) * e[0];
            break;
        }
        case 7u:
        default: { /* 4 + 3 + 2 + 1 pure additive carriers */
            double op2 = sin(v->phase[2]) * e[2];
            double op1 = sin(v->phase[1]) * e[1];
            double op0 = sin(v->phase[0]) * e[0];
            out = 0.25 * (op0 + op1 + op2 + op3);
            break;
        }
    }

    for (uint32_t i = 0; i < PRA_SYNTH_FM_OPERATORS; ++i) {
        v->phase[i] += inc[i];
        if (v->phase[i] >= 2.0 * M_PI) v->phase[i] -= 2.0 * M_PI;
    }

    return out * v->velocity;
}

void pra_fm_synth_render(pra_poly_fm_synth_t *synth, float *mono_out, size_t frames) {
    if (!synth || !mono_out || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        double mix = 0.0;
        for (uint32_t i = 0; i < PRA_SYNTH_MAX_VOICES; ++i) {
            if (synth->voices[i].active) {
                mix += tick_fm_voice(&synth->voices[i], &synth->patch, synth->sample_rate_hz);
            }
        }
        double filtered = pra_svf_tick(&synth->master_svf, mix * 0.35, PRA_SVF_LOWPASS);
        mono_out[n] = (float)clamp_d(tanh(filtered), -0.99, 0.99);
    }
}

/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Kernel (C11 Implementation)
 */

#include "granular_and_bgm_sequencer_kernel.h"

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

static uint32_t xorshift32(uint32_t *s) {
    uint32_t x = *s;
    if (x == 0u) x = 0x6C078965u;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *s = x;
    return x;
}

static double rand01(uint32_t *s) {
    return (double)(xorshift32(s) >> 8) * (1.0 / 16777216.0);
}

void pra_bgm_transport_init(pra_bgm_transport_t *tr, double sample_rate_hz,
                            double bpm, uint32_t beats_per_bar) {
    if (!tr) return;
    memset(tr, 0, sizeof(*tr));
    tr->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    tr->bpm = clamp_d(bpm, 30.0, 300.0);
    tr->target_bpm = tr->bpm;
    tr->bpm_slew_per_sec = 40.0;
    tr->swing_ratio = 0.50;
    tr->beats_per_bar = (beats_per_bar >= 1u && beats_per_bar <= 16u) ? beats_per_bar : 4u;
}

void pra_bgm_transport_set_tempo_ramp(pra_bgm_transport_t *tr, double target_bpm,
                                      double slew_bpm_per_sec) {
    if (!tr) return;
    tr->target_bpm = clamp_d(target_bpm, 30.0, 300.0);
    tr->bpm_slew_per_sec = clamp_d(slew_bpm_per_sec, 1.0, 500.0);
}

uint32_t pra_bgm_transport_advance(pra_bgm_transport_t *tr, size_t frames) {
    if (!tr || frames == 0u) return 0u;
    double dt = (double)frames / tr->sample_rate_hz;
    double diff = tr->target_bpm - tr->bpm;
    double max_delta = tr->bpm_slew_per_sec * dt;
    if (fabs(diff) <= max_delta) {
        tr->bpm = tr->target_bpm;
    } else {
        tr->bpm += (diff > 0.0) ? max_delta : -max_delta;
    }

    double ticks_per_sec = (tr->bpm / 60.0) * (double)PRA_BGM_PPQN;
    tr->tick_accumulator += ticks_per_sec * dt;
    uint32_t elapsed = (uint32_t)floor(tr->tick_accumulator);
    tr->tick_accumulator -= (double)elapsed;
    tr->total_ticks += (uint64_t)elapsed;

    uint64_t ticks_per_bar = (uint64_t)PRA_BGM_PPQN * (uint64_t)tr->beats_per_bar;
    tr->current_bar = (uint32_t)(tr->total_ticks / ticks_per_bar);
    uint64_t bar_ticks = tr->total_ticks % ticks_per_bar;
    tr->current_beat = (uint32_t)(bar_ticks / PRA_BGM_PPQN);
    tr->current_step16 = (uint32_t)((bar_ticks / (PRA_BGM_PPQN / 4u)) % (tr->beats_per_bar * 4u));
    return elapsed;
}

double pra_bgm_swing_delay_seconds(double bpm, double swing_ratio, uint32_t step16) {
    if ((step16 & 1u) == 0u) return 0.0; /* Only off-beat 16th steps receive swing */
    double b = clamp_d(bpm, 30.0, 300.0);
    double sw = clamp_d(swing_ratio, 0.50, 0.72);
    double eighth_s = 60.0 / (b * 2.0);
    return (sw - 0.50) * eighth_s;
}

uint32_t pra_bgm_euclidean_pattern(uint32_t pulses, uint32_t steps,
                                   uint32_t rotation,
                                   uint8_t out_pattern[PRA_BGM_MAX_EUCLIDEAN_STEPS]) {
    if (!out_pattern) return 0u;
    memset(out_pattern, 0, PRA_BGM_MAX_EUCLIDEAN_STEPS);
    if (steps == 0u) return 0u;
    if (steps > PRA_BGM_MAX_EUCLIDEAN_STEPS) steps = PRA_BGM_MAX_EUCLIDEAN_STEPS;
    if (pulses > steps) pulses = steps;

    /* Exact Bresenham/Bjorklund pulse distribution */
    uint32_t bucket = 0u;
    uint8_t raw[PRA_BGM_MAX_EUCLIDEAN_STEPS];
    for (uint32_t i = 0; i < steps; ++i) {
        bucket += pulses;
        if (bucket >= steps) {
            bucket -= steps;
            raw[i] = 1u;
        } else {
            raw[i] = 0u;
        }
    }

    uint32_t rot = rotation % steps;
    for (uint32_t i = 0; i < steps; ++i) {
        out_pattern[(i + rot) % steps] = raw[i];
    }
    return steps;
}

int pra_bgm_quantize_to_scale(int midi_note, int root_pc, pra_music_scale_t scale) {
    static const uint16_t kScaleMasks[6] = {
        0x0AB5u, /* Major:        0,2,4,5,7,9,11 */
        0x05ADu, /* Natural Minor:0,2,3,5,7,8,10 */
        0x06ADu, /* Dorian:       0,2,3,5,7,9,10 */
        0x06B5u, /* Mixolydian:   0,2,4,5,7,9,10 */
        0x0295u, /* Maj Pent:     0,2,4,7,9 */
        0x0AD5u  /* Lydian:       0,2,4,6,7,9,11 */
    };
    int clamped = (midi_note < 0) ? 0 : ((midi_note > 127) ? 127 : midi_note);
    int root = ((root_pc % 12) + 12) % 12;
    uint32_t sidx = (uint32_t)scale;
    if (sidx >= 6u) sidx = 0u;
    uint16_t mask = kScaleMasks[sidx];

    for (int delta = 0; delta <= 6; ++delta) {
        int up = clamped + delta;
        if (up <= 127) {
            int pc = (((up - root) % 12) + 12) % 12;
            if ((mask & (1u << pc)) != 0u) return up;
        }
        if (delta > 0) {
            int dn = clamped - delta;
            if (dn >= 0) {
                int pc = (((dn - root) % 12) + 12) % 12;
                if ((mask & (1u << pc)) != 0u) return dn;
            }
        }
    }
    return clamped;
}

void pra_granular_init(pra_granular_cloud_t *cloud, double sample_rate_hz,
                       double spawn_rate_hz, double grain_duration_s, uint32_t seed) {
    if (!cloud) return;
    memset(cloud, 0, sizeof(*cloud));
    cloud->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    cloud->spawn_rate_hz = clamp_d(spawn_rate_hz, 1.0, 120.0);
    cloud->grain_duration_s = clamp_d(grain_duration_s, 0.015, 0.50);
    cloud->pitch_ratio = 1.0;
    cloud->pitch_jitter = 0.04;
    cloud->pan_spread = 0.65;
    cloud->rng_state = (seed != 0u) ? seed : 0x5EED1234u;
}

static void spawn_grain(pra_granular_cloud_t *cloud, size_t source_frames) {
    for (uint32_t i = 0; i < PRA_GRAIN_MAX_VOICES; ++i) {
        if (!cloud->voices[i].active) {
            pra_grain_voice_t *g = &cloud->voices[i];
            g->active = 1u;
            g->age_samples = 0u;
            g->length_samples = (uint32_t)clamp_d(cloud->grain_duration_s * cloud->sample_rate_hz,
                                                  128.0, 48000.0);
            double jitter = (rand01(&cloud->rng_state) * 2.0 - 1.0) * cloud->pitch_jitter;
            g->read_rate = clamp_d(cloud->pitch_ratio * (1.0 + jitter), 0.25, 4.0);
            g->read_pos = rand01(&cloud->rng_state) * (double)(source_frames > 1u ? source_frames - 1u : 1u);

            double pan = (rand01(&cloud->rng_state) * 2.0 - 1.0) * clamp_d(cloud->pan_spread, 0.0, 1.0);
            double angle = (pan + 1.0) * 0.25 * M_PI;
            g->gain_left = cos(angle);
            g->gain_right = sin(angle);
            return;
        }
    }
}

void pra_granular_render_stereo(pra_granular_cloud_t *cloud,
                                const float *source_mono, size_t source_frames,
                                float *out_left, float *out_right, size_t frames) {
    if (!cloud || !source_mono || !out_left || !out_right || source_frames < 2u || frames == 0u) {
        return;
    }

    double spawn_inc = cloud->spawn_rate_hz / cloud->sample_rate_hz;
    for (size_t n = 0; n < frames; ++n) {
        cloud->spawn_phase += spawn_inc;
        if (cloud->spawn_phase >= 1.0) {
            cloud->spawn_phase -= 1.0;
            spawn_grain(cloud, source_frames);
        }

        double acc_l = 0.0;
        double acc_r = 0.0;
        uint32_t active_n = 0u;

        for (uint32_t v = 0; v < PRA_GRAIN_MAX_VOICES; ++v) {
            pra_grain_voice_t *g = &cloud->voices[v];
            if (!g->active) continue;
            if (g->age_samples >= g->length_samples) {
                g->active = 0u;
                continue;
            }
            ++active_n;

            double env_p = (double)g->age_samples / (double)g->length_samples;
            double win = 0.5 - 0.5 * cos(2.0 * M_PI * env_p);

            double pos = fmod(g->read_pos, (double)source_frames);
            if (pos < 0.0) pos += (double)source_frames;
            size_t idx0 = (size_t)floor(pos);
            size_t idx1 = (idx0 + 1u) % source_frames;
            double frac = pos - (double)idx0;
            double sample = ((double)source_mono[idx0] * (1.0 - frac) + (double)source_mono[idx1] * frac) * win;

            acc_l += sample * g->gain_left;
            acc_r += sample * g->gain_right;

            g->read_pos += g->read_rate;
            g->age_samples += 1u;
        }

        double norm = (active_n > 1u) ? (1.0 / sqrt((double)active_n)) : 1.0;
        out_left[n] = (float)clamp_d(acc_l * norm, -1.0, 1.0);
        out_right[n] = (float)clamp_d(acc_r * norm, -1.0, 1.0);
    }
}

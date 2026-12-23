/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Audio Ring Buffer, Resampler & Speech Prosody Kernel (C11 Implementation)
 */

#include "audio_buffer_and_prosody_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const uint32_t kRingMask = PRA_RING_CAPACITY_FRAMES - 1u;

static const pra_vowel_formant_spec_t kVowels[5] = {
    /* A */ { { 730.0, 1090.0, 2440.0, 3400.0 }, { 70.0, 100.0, 140.0, 210.0 }, { 1.00, 0.72, 0.34, 0.16 } },
    /* E */ { { 530.0, 1840.0, 2480.0, 3500.0 }, { 60.0, 95.0, 145.0, 220.0 },  { 0.95, 0.78, 0.38, 0.18 } },
    /* I */ { { 270.0, 2290.0, 3010.0, 3700.0 }, { 50.0, 90.0, 150.0, 230.0 },  { 0.92, 0.70, 0.42, 0.20 } },
    /* O */ { { 570.0, 840.0, 2410.0, 3300.0 },  { 65.0, 85.0, 135.0, 200.0 },  { 1.00, 0.74, 0.28, 0.14 } },
    /* U */ { { 300.0, 870.0, 2240.0, 3200.0 },  { 55.0, 80.0, 130.0, 195.0 },  { 0.96, 0.66, 0.24, 0.12 } }
};

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

void pra_ring_init(pra_spsc_stereo_ring_t *ring) {
    if (!ring) return;
    memset(ring, 0, sizeof(*ring));
}

uint32_t pra_ring_available_read(const pra_spsc_stereo_ring_t *ring) {
    if (!ring) return 0u;
    return ring->write_idx - ring->read_idx;
}

uint32_t pra_ring_available_write(const pra_spsc_stereo_ring_t *ring) {
    if (!ring) return 0u;
    return PRA_RING_CAPACITY_FRAMES - pra_ring_available_read(ring);
}

uint32_t pra_ring_push(pra_spsc_stereo_ring_t *ring, const float *left,
                       const float *right, uint32_t frames) {
    if (!ring || !left || !right || frames == 0u) return 0u;
    uint32_t avail = pra_ring_available_write(ring);
    uint32_t to_write = frames;
    if (to_write > avail) {
        ring->overrun_count += (uint64_t)(to_write - avail);
        to_write = avail;
    }
    for (uint32_t i = 0; i < to_write; ++i) {
        uint32_t slot = (ring->write_idx + i) & kRingMask;
        ring->left[slot] = isfinite(left[i]) ? left[i] : 0.0f;
        ring->right[slot] = isfinite(right[i]) ? right[i] : 0.0f;
    }
    ring->write_idx += to_write;
    return to_write;
}

uint32_t pra_ring_pop(pra_spsc_stereo_ring_t *ring, float *left,
                      float *right, uint32_t frames) {
    if (!ring || !left || !right || frames == 0u) return 0u;
    uint32_t avail = pra_ring_available_read(ring);
    uint32_t to_read = frames;
    if (to_read > avail) {
        ring->underrun_count += (uint64_t)(to_read - avail);
        to_read = avail;
    }
    for (uint32_t i = 0; i < to_read; ++i) {
        uint32_t slot = (ring->read_idx + i) & kRingMask;
        left[i] = ring->left[slot];
        right[i] = ring->right[slot];
    }
    for (uint32_t i = to_read; i < frames; ++i) {
        left[i] = 0.0f;
        right[i] = 0.0f;
    }
    ring->read_idx += to_read;
    return to_read;
}

double pra_resampler_blackman_sinc(double x, int half_taps) {
    if (half_taps <= 0) return 0.0;
    double ax = fabs(x);
    if (ax >= (double)half_taps) return 0.0;
    double sinc = (ax < 1.0e-8) ? 1.0 : (sin(M_PI * x) / (M_PI * x));
    double ratio = x / (double)half_taps;
    double win = 0.42 + 0.50 * cos(M_PI * ratio) + 0.08 * cos(2.0 * M_PI * ratio);
    return sinc * win;
}

size_t pra_resampler_convert_mono(const float *in, size_t in_frames,
                                  double in_rate_hz, float *out,
                                  size_t max_out_frames, double out_rate_hz) {
    if (!in || !out || in_frames == 0u || max_out_frames == 0u) return 0u;
    double fs_in = clamp_d(in_rate_hz, 8000.0, 192000.0);
    double fs_out = clamp_d(out_rate_hz, 8000.0, 192000.0);
    double step = fs_in / fs_out;
    size_t target = (size_t)floor(((double)in_frames) / step);
    if (target > max_out_frames) target = max_out_frames;

    const int half_taps = 6;
    const double cutoff_scale = (step > 1.0) ? (1.0 / step) : 1.0;

    for (size_t o = 0; o < target; ++o) {
        double src_pos = (double)o * step;
        int center = (int)floor(src_pos);
        double acc = 0.0;
        double norm = 0.0;

        for (int k = -half_taps + 1; k <= half_taps; ++k) {
            int idx = center + k;
            if (idx < 0 || (size_t)idx >= in_frames) continue;
            double dist = (src_pos - (double)idx) * cutoff_scale;
            double w = pra_resampler_blackman_sinc(dist, half_taps);
            acc += (double)in[idx] * w;
            norm += w;
        }
        double val = (fabs(norm) > 1.0e-8) ? (acc / norm) : 0.0;
        out[o] = (float)clamp_d(val, -1.0, 1.0);
    }
    return target;
}

void pra_formant_get_vowel(pra_vowel_id_t vowel, pra_vowel_formant_spec_t *out) {
    if (!out) return;
    uint32_t idx = (uint32_t)vowel;
    if (idx >= 5u) idx = 0u;
    *out = kVowels[idx];
}

void pra_formant_bank_init(pra_formant_bank_t *bank, double sample_rate_hz,
                           pra_vowel_id_t vowel) {
    if (!bank) return;
    memset(bank, 0, sizeof(*bank));
    bank->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    pra_vowel_formant_spec_t spec;
    pra_formant_get_vowel(vowel, &spec);

    for (uint32_t i = 0; i < PRA_FORMANT_COUNT; ++i) {
        double f = clamp_d(spec.freq_hz[i], 80.0, bank->sample_rate_hz * 0.44);
        double bw = clamp_d(spec.bandwidth_hz[i], 20.0, 1200.0);
        double r = exp(-M_PI * bw / bank->sample_rate_hz);
        double w = 2.0 * M_PI * f / bank->sample_rate_hz;
        bank->filters[i].a1 = -2.0 * r * cos(w);
        bank->filters[i].a2 = r * r;
        bank->filters[i].b0 = (1.0 - r * r) * 0.5 * spec.gain[i];
        bank->filters[i].y1 = 0.0;
        bank->filters[i].y2 = 0.0;
    }
}

double pra_formant_bank_tick(pra_formant_bank_t *bank, double glottal_excitation) {
    if (!bank) return 0.0;
    double x = isfinite(glottal_excitation) ? glottal_excitation : 0.0;
    double sum = 0.0;
    for (uint32_t i = 0; i < PRA_FORMANT_COUNT; ++i) {
        pra_formant_resonator_t *f = &bank->filters[i];
        double y = f->b0 * x - f->a1 * f->y1 - f->a2 * f->y2;
        if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
        f->y2 = f->y1;
        f->y1 = y;
        sum += y;
    }
    return clamp_d(sum, -1.5, 1.5);
}

uint64_t pra_tts_fnv1a_hash(const char *utf8_text) {
    uint64_t h = 14695981039346656037ULL;
    if (!utf8_text) return h;
    for (const unsigned char *p = (const unsigned char *)utf8_text; *p != 0u; ++p) {
        h ^= (uint64_t)(*p);
        h *= 1099511628211ULL;
    }
    return h;
}

void pra_tts_scheduler_init(pra_tts_scheduler_t *sched, uint8_t ipados_safe_mode) {
    if (!sched) return;
    memset(sched, 0, sizeof(*sched));
    sched->ipados_safe_mode = ipados_safe_mode ? 1u : 0u;
    sched->min_stagger_ms = ipados_safe_mode ? PRA_TTS_IPADOS_STAGGER_MS : 45.0;
    sched->dedup_window_ms = 650.0;
    sched->last_dispatch_ms = -10000.0;
    sched->last_spoken_ms = -10000.0;
}

int pra_tts_enqueue(pra_tts_scheduler_t *sched, const char *utf8_text,
                    uint32_t priority, uint8_t interrupt_current, double now_ms) {
    if (!sched || !utf8_text || utf8_text[0] == '\0') return -1;
    uint64_t h = pra_tts_fnv1a_hash(utf8_text);

    /* Suppress duplicate rapid-fire announcements within dedup window */
    if (h == sched->last_spoken_hash && (now_ms - sched->last_spoken_ms) < sched->dedup_window_ms) {
        return 0;
    }
    for (uint32_t i = 0; i < sched->queue_len; ++i) {
        if (sched->queue[i].text_hash == h) return 0;
    }

    if (interrupt_current) {
        sched->queue_len = 0u;
    }
    if (sched->queue_len >= PRA_TTS_QUEUE_CAPACITY) {
        return -2;
    }

    size_t len = strlen(utf8_text);
    pra_tts_utterance_t u;
    u.text_hash = h;
    u.priority = priority;
    u.scheduled_ms = now_ms;
    u.duration_est_ms = clamp_d((double)len * 62.0, 260.0, 9000.0);
    u.interrupt_current = interrupt_current ? 1u : 0u;

    /* Priority-ordered insertion (higher priority dispatched first) */
    uint32_t pos = sched->queue_len;
    while (pos > 0u && sched->queue[pos - 1u].priority < priority) {
        sched->queue[pos] = sched->queue[pos - 1u];
        --pos;
    }
    sched->queue[pos] = u;
    sched->queue_len += 1u;
    return 1;
}

int pra_tts_poll_next(pra_tts_scheduler_t *sched, double now_ms,
                      pra_tts_utterance_t *out_utterance) {
    if (!sched || !out_utterance || sched->queue_len == 0u) return 0;
    if ((now_ms - sched->last_dispatch_ms) < sched->min_stagger_ms) {
        return 0; /* Enforce iPadOS AVSpeechSynthesizer stagger window */
    }
    *out_utterance = sched->queue[0];
    for (uint32_t i = 1u; i < sched->queue_len; ++i) {
        sched->queue[i - 1u] = sched->queue[i];
    }
    sched->queue_len -= 1u;
    sched->last_dispatch_ms = now_ms;
    sched->last_spoken_hash = out_utterance->text_hash;
    sched->last_spoken_ms = now_ms;
    return 1;
}

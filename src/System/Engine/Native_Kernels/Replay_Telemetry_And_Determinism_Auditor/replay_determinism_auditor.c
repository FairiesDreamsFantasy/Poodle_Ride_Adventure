/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file replay_determinism_auditor.c
 * @brief Deterministic C11 RLE input replay tape, quantized FNV-1a state-hash
 *        auditor, and P50/P95/P99 frame-time jitter statistics engine.
 */

#include "replay_determinism_auditor.h"
#include <math.h>
#include <string.h>

#define PRA_DET_FNV_OFFSET 14695981039346656037ULL
#define PRA_DET_FNV_PRIME  1099511628211ULL

static uint64_t det_mix64(uint64_t h, uint64_t v) {
    for (int i = 0; i < 8; ++i) {
        h ^= (v >> (i * 8)) & 0xFFULL;
        h *= PRA_DET_FNV_PRIME;
    }
    return h;
}

static int64_t quantize_millifeet(double v) {
    if (!isfinite(v)) return 0;
    return (int64_t)llround(v * 1000.0);
}

int32_t pra_replay_init(PraReplayTape *tape, uint64_t initial_seed) {
    if (!tape) return PRA_REPLAY_ERR_INVALID_ARG;
    memset(tape, 0, sizeof(*tape));
    tape->initial_seed = initial_seed;
    return PRA_REPLAY_ERR_OK;
}

int32_t pra_replay_record_frame(PraReplayTape *tape, uint32_t input_mask) {
    if (!tape) return PRA_REPLAY_ERR_INVALID_ARG;
    if (tape->run_count > 0u) {
        PraInputRun *last = &tape->runs[tape->run_count - 1u];
        if (last->input_mask == input_mask && last->repeat_frames < UINT32_MAX) {
            last->repeat_frames++;
            tape->total_frames++;
            return PRA_REPLAY_ERR_OK;
        }
    }
    if (tape->run_count >= PRA_REPLAY_MAX_RUNS) {
        return PRA_REPLAY_ERR_BUFFER_FULL;
    }
    tape->runs[tape->run_count].input_mask = input_mask;
    tape->runs[tape->run_count].repeat_frames = 1u;
    tape->run_count++;
    tape->total_frames++;
    return PRA_REPLAY_ERR_OK;
}

int32_t pra_replay_sample_frame(const PraReplayTape *tape,
                                uint64_t frame_index,
                                uint32_t *out_mask) {
    if (!tape || !out_mask) return PRA_REPLAY_ERR_INVALID_ARG;
    if (frame_index >= tape->total_frames) {
        return PRA_REPLAY_ERR_OUT_OF_RANGE;
    }
    uint64_t cursor = 0ULL;
    for (uint32_t i = 0u; i < tape->run_count; ++i) {
        uint64_t next = cursor + (uint64_t)tape->runs[i].repeat_frames;
        if (frame_index < next) {
            *out_mask = tape->runs[i].input_mask;
            return PRA_REPLAY_ERR_OK;
        }
        cursor = next;
    }
    return PRA_REPLAY_ERR_OUT_OF_RANGE;
}

double pra_replay_compression_ratio(const PraReplayTape *tape) {
    if (!tape || tape->run_count == 0u) {
        return 1.0;
    }
    double raw_bytes = (double)tape->total_frames * 4.0;
    double rle_bytes = (double)tape->run_count * 8.0;
    return (rle_bytes > 0.0) ? (raw_bytes / rle_bytes) : 1.0;
}

int32_t pra_det_init(PraDeterminismAuditor *aud, uint64_t seed) {
    if (!aud) return PRA_REPLAY_ERR_INVALID_ARG;
    aud->rolling_state_hash = det_mix64(PRA_DET_FNV_OFFSET, seed);
    aud->frames_hashed = 0ULL;
    aud->last_tick = 0ULL;
    return PRA_REPLAY_ERR_OK;
}

uint64_t pra_det_hash_step(PraDeterminismAuditor *aud,
                           uint64_t tick,
                           uint32_t area_id,
                           uint32_t poodle_id,
                           double x_ft, double y_ft, double z_ft,
                           double heading_deg) {
    if (!aud) return 0ULL;
    uint64_t h = aud->rolling_state_hash;
    h = det_mix64(h, tick);
    h = det_mix64(h, ((uint64_t)area_id << 32) | (uint64_t)poodle_id);
    h = det_mix64(h, (uint64_t)quantize_millifeet(x_ft));
    h = det_mix64(h, (uint64_t)quantize_millifeet(y_ft));
    h = det_mix64(h, (uint64_t)quantize_millifeet(z_ft));
    h = det_mix64(h, (uint64_t)quantize_millifeet(heading_deg));
    aud->rolling_state_hash = h;
    aud->frames_hashed++;
    aud->last_tick = tick;
    return h;
}

int32_t pra_framewin_init(PraFrameWindow *win) {
    if (!win) return PRA_REPLAY_ERR_INVALID_ARG;
    memset(win, 0, sizeof(*win));
    return PRA_REPLAY_ERR_OK;
}

int32_t pra_framewin_push(PraFrameWindow *win, double frame_ms, double target_ms) {
    if (!win || !(frame_ms >= 0.0)) return PRA_REPLAY_ERR_INVALID_ARG;
    win->samples_ms[win->write_pos] = frame_ms;
    win->write_pos = (win->write_pos + 1u) % PRA_FRAME_HIST_WINDOW;
    if (win->count < PRA_FRAME_HIST_WINDOW) {
        win->count++;
    }
    if (target_ms > 0.0 && frame_ms > target_ms * 1.35) {
        win->dropped_vblanks++;
    }
    return PRA_REPLAY_ERR_OK;
}

static double percentile_sorted(const double *sorted, uint32_t n, double p) {
    if (n == 0u) return 0.0;
    if (n == 1u) return sorted[0];
    double idx = p * (double)(n - 1u);
    uint32_t lo = (uint32_t)floor(idx);
    uint32_t hi = (lo + 1u < n) ? (lo + 1u) : lo;
    double frac = idx - (double)lo;
    return sorted[lo] + (sorted[hi] - sorted[lo]) * frac;
}

int32_t pra_framewin_compute_stats(const PraFrameWindow *win, PraFrameStats *out_stats) {
    if (!win || !out_stats) return PRA_REPLAY_ERR_INVALID_ARG;
    memset(out_stats, 0, sizeof(*out_stats));
    out_stats->dropped_vblanks = win->dropped_vblanks;
    uint32_t n = win->count;
    if (n == 0u) return PRA_REPLAY_ERR_OK;

    double sorted[PRA_FRAME_HIST_WINDOW];
    double sum = 0.0;
    for (uint32_t i = 0u; i < n; ++i) {
        sorted[i] = win->samples_ms[i];
        sum += sorted[i];
    }
    /* Insertion sort (N <= 128) */
    for (uint32_t i = 1u; i < n; ++i) {
        double key = sorted[i];
        uint32_t j = i;
        while (j > 0u && sorted[j - 1u] > key) {
            sorted[j] = sorted[j - 1u];
            --j;
        }
        sorted[j] = key;
    }

    double mean = sum / (double)n;
    double var_sum = 0.0;
    for (uint32_t i = 0u; i < n; ++i) {
        double d = sorted[i] - mean;
        var_sum += d * d;
    }

    out_stats->mean_ms = mean;
    out_stats->p50_ms = percentile_sorted(sorted, n, 0.50);
    out_stats->p95_ms = percentile_sorted(sorted, n, 0.95);
    out_stats->p99_ms = percentile_sorted(sorted, n, 0.99);
    out_stats->max_ms = sorted[n - 1u];
    out_stats->jitter_std_ms = sqrt(var_sum / (double)n);
    return PRA_REPLAY_ERR_OK;
}

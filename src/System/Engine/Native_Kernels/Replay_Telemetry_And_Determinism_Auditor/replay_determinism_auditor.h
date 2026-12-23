/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file replay_determinism_auditor.h
 * @brief Deterministic input-bitmask RLE recorder, quantized simulation state
 *        FNV-1a hash verifier, and internal P50/P95/P99 frame-time analyzer.
 */

#ifndef PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_H
#define PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REPLAY_MAX_RUNS         512
#define PRA_FRAME_HIST_WINDOW       128

#define PRA_REPLAY_ERR_OK           0
#define PRA_REPLAY_ERR_INVALID_ARG  (-1)
#define PRA_REPLAY_ERR_BUFFER_FULL  (-2)
#define PRA_REPLAY_ERR_OUT_OF_RANGE (-3)

typedef struct PraInputRun {
    uint32_t input_mask;
    uint32_t repeat_frames;
} PraInputRun;

typedef struct PraReplayTape {
    PraInputRun runs[PRA_REPLAY_MAX_RUNS];
    uint32_t    run_count;
    uint64_t    total_frames;
    uint64_t    initial_seed;
} PraReplayTape;

typedef struct PraDeterminismAuditor {
    uint64_t rolling_state_hash;
    uint64_t frames_hashed;
    uint64_t last_tick;
} PraDeterminismAuditor;

typedef struct PraFrameWindow {
    double   samples_ms[PRA_FRAME_HIST_WINDOW];
    uint32_t write_pos;
    uint32_t count;
    uint64_t dropped_vblanks;
} PraFrameWindow;

typedef struct PraFrameStats {
    double   mean_ms;
    double   p50_ms;
    double   p95_ms;
    double   p99_ms;
    double   max_ms;
    double   jitter_std_ms;
    uint64_t dropped_vblanks;
} PraFrameStats;

int32_t pra_replay_init(PraReplayTape *tape, uint64_t initial_seed);
int32_t pra_replay_record_frame(PraReplayTape *tape, uint32_t input_mask);
int32_t pra_replay_sample_frame(const PraReplayTape *tape, uint64_t frame_index, uint32_t *out_mask);
double  pra_replay_compression_ratio(const PraReplayTape *tape);

int32_t pra_det_init(PraDeterminismAuditor *aud, uint64_t seed);
uint64_t pra_det_hash_step(PraDeterminismAuditor *aud,
                           uint64_t tick,
                           uint32_t area_id,
                           uint32_t poodle_id,
                           double x_ft, double y_ft, double z_ft,
                           double heading_deg);

int32_t pra_framewin_init(PraFrameWindow *win);
int32_t pra_framewin_push(PraFrameWindow *win, double frame_ms, double target_ms);
int32_t pra_framewin_compute_stats(const PraFrameWindow *win, PraFrameStats *out_stats);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_H */

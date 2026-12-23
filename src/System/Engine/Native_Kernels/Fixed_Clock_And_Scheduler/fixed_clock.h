/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (C11 Header)
 */
#ifndef PRA_ENGINE_FIXED_CLOCK_AND_SCHEDULER_H
#define PRA_ENGINE_FIXED_CLOCK_AND_SCHEDULER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SCHED_MAX_EVENTS 128
#define PRA_FIXED_DT_60HZ (1.0 / 60.0)
#define PRA_MAX_FRAME_DT_SEC 0.10
#define PRA_MAX_SUBSTEPS_PER_FRAME 6

typedef enum pra_sched_category {
    PRA_CAT_GENERAL = 0,
    PRA_CAT_HOOFSTEP = 1,
    PRA_CAT_JUMP_LANDING = 2,
    PRA_CAT_ELEVATOR_CHIME = 3,
    PRA_CAT_PORTAL_WARMUP = 4,
    PRA_CAT_AMBIENT_CUE = 5
} pra_sched_category_t;

typedef enum pra_ram_pressure_tier {
    PRA_RAM_OPTIMAL = 0,
    PRA_RAM_MODERATE = 1,
    PRA_RAM_ELEVATED = 2,
    PRA_RAM_CRITICAL_IPADOS = 3
} pra_ram_pressure_tier_t;

typedef struct pra_fixed_clock {
    double fixed_dt_sec;
    double max_frame_dt_sec;
    int32_t max_substeps;
    double accumulator_sec;
    double sim_time_sec;
    double alpha;
    uint64_t tick_count;
    int32_t paused;
    int32_t clamped_frames;
} pra_fixed_clock_t;

typedef struct pra_sched_event {
    uint64_t event_id;
    uint32_t generation;
    pra_sched_category_t category;
    int32_t active;
    double fire_time_sec;
    int32_t payload_a;
    double payload_b;
} pra_sched_event_t;

typedef struct pra_event_timeline {
    double now_sec;
    uint32_t current_generation;
    uint64_t next_event_id;
    pra_sched_event_t slots[PRA_SCHED_MAX_EVENTS];
} pra_event_timeline_t;

typedef struct pra_xoshiro256ss {
    uint64_t s[4];
} pra_xoshiro256ss_t;

typedef struct pra_hw_budget {
    double target_frame_ms;
    double ewma_frame_ms;
    double peak_frame_ms;
    double heap_used_mb;
    double heap_limit_mb;
    pra_ram_pressure_tier_t ram_tier;
    int32_t recommended_max_audio_voices;
    int32_t recommended_particle_cap;
    int32_t should_trim_caches;
} pra_hw_budget_t;

void pra_fixed_clock_init(pra_fixed_clock_t *clk, double fixed_dt_sec);
void pra_fixed_clock_set_paused(pra_fixed_clock_t *clk, int32_t paused);
int32_t pra_fixed_clock_advance(pra_fixed_clock_t *clk, double raw_frame_dt_sec);

void pra_timeline_init(pra_event_timeline_t *tl);
uint64_t pra_timeline_schedule(pra_event_timeline_t *tl, pra_sched_category_t cat,
                               double delay_sec, int32_t payload_a, double payload_b);
int pra_timeline_cancel_event(pra_event_timeline_t *tl, uint64_t event_id);
size_t pra_timeline_cancel_category(pra_event_timeline_t *tl, pra_sched_category_t cat);
uint32_t pra_timeline_invalidate_all_on_pause_or_exit(pra_event_timeline_t *tl);
size_t pra_timeline_advance_and_pop(pra_event_timeline_t *tl, double dt_sec,
                                    pra_sched_event_t *out_fired, size_t max_out);
size_t pra_timeline_pending_count(const pra_event_timeline_t *tl);

uint64_t pra_splitmix64_next(uint64_t *state);
void pra_xoshiro_seed(pra_xoshiro256ss_t *rng, uint64_t seed);
uint64_t pra_xoshiro_next_u64(pra_xoshiro256ss_t *rng);
double pra_xoshiro_next_unit(pra_xoshiro256ss_t *rng);
double pra_xoshiro_next_range(pra_xoshiro256ss_t *rng, double lo, double hi);
double pra_xoshiro_next_gaussian(pra_xoshiro256ss_t *rng, double mean, double stddev);

void pra_hw_budget_init(pra_hw_budget_t *b, double target_fps, double heap_limit_mb);
void pra_hw_budget_update(pra_hw_budget_t *b, double frame_ms, double heap_used_mb);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_FIXED_CLOCK_AND_SCHEDULER_H */

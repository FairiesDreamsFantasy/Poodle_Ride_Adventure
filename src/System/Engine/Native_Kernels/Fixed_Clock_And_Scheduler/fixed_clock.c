/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (C11)
 */
#include "fixed_clock.h"
#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

static uint64_t rotl64(uint64_t x, int k) {
    return (x << k) | (x >> (64 - k));
}

void pra_fixed_clock_init(pra_fixed_clock_t *clk, double fixed_dt_sec) {
    if (!clk) return;
    memset(clk, 0, sizeof(*clk));
    clk->fixed_dt_sec = (isfinite(fixed_dt_sec) && fixed_dt_sec >= 0.001 && fixed_dt_sec <= 0.1)
                      ? fixed_dt_sec : PRA_FIXED_DT_60HZ;
    clk->max_frame_dt_sec = PRA_MAX_FRAME_DT_SEC;
    clk->max_substeps = PRA_MAX_SUBSTEPS_PER_FRAME;
}

void pra_fixed_clock_set_paused(pra_fixed_clock_t *clk, int32_t paused) {
    if (!clk) return;
    clk->paused = paused ? 1 : 0;
    if (clk->paused) {
        clk->accumulator_sec = 0.0;
        clk->alpha = 0.0;
    }
}

int32_t pra_fixed_clock_advance(pra_fixed_clock_t *clk, double raw_frame_dt_sec) {
    if (!clk || clk->paused || !isfinite(raw_frame_dt_sec) || raw_frame_dt_sec <= 0.0) {
        return 0;
    }
    double dt = raw_frame_dt_sec;
    if (dt > clk->max_frame_dt_sec) {
        dt = clk->max_frame_dt_sec;
        clk->clamped_frames++;
    }
    clk->accumulator_sec += dt;
    int32_t steps = 0;
    while (clk->accumulator_sec >= clk->fixed_dt_sec && steps < clk->max_substeps) {
        clk->accumulator_sec -= clk->fixed_dt_sec;
        clk->sim_time_sec += clk->fixed_dt_sec;
        clk->tick_count++;
        steps++;
    }
    if (clk->accumulator_sec > clk->fixed_dt_sec) {
        clk->accumulator_sec = fmod(clk->accumulator_sec, clk->fixed_dt_sec);
    }
    clk->alpha = clamp_d(clk->accumulator_sec / clk->fixed_dt_sec, 0.0, 1.0);
    return steps;
}

void pra_timeline_init(pra_event_timeline_t *tl) {
    if (!tl) return;
    memset(tl, 0, sizeof(*tl));
    tl->current_generation = 1;
    tl->next_event_id = 1;
}

uint64_t pra_timeline_schedule(pra_event_timeline_t *tl, pra_sched_category_t cat,
                               double delay_sec, int32_t payload_a, double payload_b) {
    if (!tl || !isfinite(delay_sec)) return 0;
    double d = (delay_sec < 0.0) ? 0.0 : delay_sec;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        if (!tl->slots[i].active) {
            pra_sched_event_t *e = &tl->slots[i];
            e->event_id = tl->next_event_id++;
            e->generation = tl->current_generation;
            e->category = cat;
            e->active = 1;
            e->fire_time_sec = tl->now_sec + d;
            e->payload_a = payload_a;
            e->payload_b = isfinite(payload_b) ? payload_b : 0.0;
            return e->event_id;
        }
    }
    return 0;
}

int pra_timeline_cancel_event(pra_event_timeline_t *tl, uint64_t event_id) {
    if (!tl || event_id == 0) return -1;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        if (tl->slots[i].active && tl->slots[i].event_id == event_id) {
            tl->slots[i].active = 0;
            return 0;
        }
    }
    return -2;
}

size_t pra_timeline_cancel_category(pra_event_timeline_t *tl, pra_sched_category_t cat) {
    if (!tl) return 0;
    size_t canceled = 0;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        if (tl->slots[i].active && tl->slots[i].category == cat) {
            tl->slots[i].active = 0;
            canceled++;
        }
    }
    return canceled;
}

uint32_t pra_timeline_invalidate_all_on_pause_or_exit(pra_event_timeline_t *tl) {
    if (!tl) return 0;
    tl->current_generation++;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        tl->slots[i].active = 0;
    }
    return tl->current_generation;
}

size_t pra_timeline_advance_and_pop(pra_event_timeline_t *tl, double dt_sec,
                                    pra_sched_event_t *out_fired, size_t max_out) {
    if (!tl || !isfinite(dt_sec) || dt_sec < 0.0) return 0;
    tl->now_sec += dt_sec;

    size_t fired_count = 0;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        pra_sched_event_t *e = &tl->slots[i];
        if (!e->active) continue;
        if (e->generation != tl->current_generation) {
            e->active = 0;
            continue;
        }
        if (e->fire_time_sec <= tl->now_sec + 1e-12) {
            e->active = 0;
            if (out_fired && fired_count < max_out) {
                out_fired[fired_count++] = *e;
            }
        }
    }

    /* Deterministic insertion sort of fired events by (fire_time_sec, event_id) */
    if (out_fired && fired_count > 1) {
        for (size_t i = 1; i < fired_count; ++i) {
            pra_sched_event_t key = out_fired[i];
            size_t j = i;
            while (j > 0 && (out_fired[j - 1].fire_time_sec > key.fire_time_sec ||
                             (out_fired[j - 1].fire_time_sec == key.fire_time_sec &&
                              out_fired[j - 1].event_id > key.event_id))) {
                out_fired[j] = out_fired[j - 1];
                --j;
            }
            out_fired[j] = key;
        }
    }
    return fired_count;
}

size_t pra_timeline_pending_count(const pra_event_timeline_t *tl) {
    if (!tl) return 0;
    size_t n = 0;
    for (size_t i = 0; i < PRA_SCHED_MAX_EVENTS; ++i) {
        if (tl->slots[i].active && tl->slots[i].generation == tl->current_generation) ++n;
    }
    return n;
}

uint64_t pra_splitmix64_next(uint64_t *state) {
    if (!state) return 0;
    uint64_t z = (*state += 0x9e3779b97f4a7c15ULL);
    z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ULL;
    z = (z ^ (z >> 27)) * 0x94d049bb133111ebULL;
    return z ^ (z >> 31);
}

void pra_xoshiro_seed(pra_xoshiro256ss_t *rng, uint64_t seed) {
    if (!rng) return;
    uint64_t sm = seed ? seed : 0x517cc1b727220a95ULL;
    for (int i = 0; i < 4; ++i) {
        rng->s[i] = pra_splitmix64_next(&sm);
    }
}

uint64_t pra_xoshiro_next_u64(pra_xoshiro256ss_t *rng) {
    if (!rng) return 0;
    uint64_t result = rotl64(rng->s[1] * 5ULL, 7) * 9ULL;
    uint64_t t = rng->s[1] << 17;
    rng->s[2] ^= rng->s[0];
    rng->s[3] ^= rng->s[1];
    rng->s[1] ^= rng->s[2];
    rng->s[0] ^= rng->s[3];
    rng->s[2] ^= t;
    rng->s[3] = rotl64(rng->s[3], 45);
    return result;
}

double pra_xoshiro_next_unit(pra_xoshiro256ss_t *rng) {
    /* 53-bit IEEE-754 uniform double in [0, 1) */
    return (double)(pra_xoshiro_next_u64(rng) >> 11) * (1.0 / 9007199254740992.0);
}

double pra_xoshiro_next_range(pra_xoshiro256ss_t *rng, double lo, double hi) {
    if (lo >= hi) return lo;
    return lo + pra_xoshiro_next_unit(rng) * (hi - lo);
}

double pra_xoshiro_next_gaussian(pra_xoshiro256ss_t *rng, double mean, double stddev) {
    double u1 = pra_xoshiro_next_unit(rng);
    double u2 = pra_xoshiro_next_unit(rng);
    if (u1 < 1e-12) u1 = 1e-12;
    double z0 = sqrt(-2.0 * log(u1)) * cos(2.0 * M_PI * u2);
    return mean + z0 * fabs(stddev);
}

void pra_hw_budget_init(pra_hw_budget_t *b, double target_fps, double heap_limit_mb) {
    if (!b) return;
    memset(b, 0, sizeof(*b));
    double fps = clamp_d(isfinite(target_fps) ? target_fps : 60.0, 24.0, 240.0);
    b->target_frame_ms = 1000.0 / fps;
    b->ewma_frame_ms = b->target_frame_ms;
    b->heap_limit_mb = clamp_d(isfinite(heap_limit_mb) ? heap_limit_mb : 512.0, 128.0, 16384.0);
    b->ram_tier = PRA_RAM_OPTIMAL;
    b->recommended_max_audio_voices = 32;
    b->recommended_particle_cap = 256;
    b->should_trim_caches = 0;
}

void pra_hw_budget_update(pra_hw_budget_t *b, double frame_ms, double heap_used_mb) {
    if (!b) return;
    double fm = clamp_d(isfinite(frame_ms) ? frame_ms : b->target_frame_ms, 0.5, 250.0);
    double hu = clamp_d(isfinite(heap_used_mb) ? heap_used_mb : 0.0, 0.0, b->heap_limit_mb * 2.0);
    b->ewma_frame_ms = 0.90 * b->ewma_frame_ms + 0.10 * fm;
    if (fm > b->peak_frame_ms) b->peak_frame_ms = fm;
    b->heap_used_mb = hu;

    double ratio = hu / b->heap_limit_mb;
    if (ratio >= 0.82 || b->ewma_frame_ms > b->target_frame_ms * 1.85) {
        b->ram_tier = PRA_RAM_CRITICAL_IPADOS;
        b->recommended_max_audio_voices = 12;
        b->recommended_particle_cap = 48;
        b->should_trim_caches = 1;
    } else if (ratio >= 0.65 || b->ewma_frame_ms > b->target_frame_ms * 1.35) {
        b->ram_tier = PRA_RAM_ELEVATED;
        b->recommended_max_audio_voices = 18;
        b->recommended_particle_cap = 112;
        b->should_trim_caches = 1;
    } else if (ratio >= 0.45) {
        b->ram_tier = PRA_RAM_MODERATE;
        b->recommended_max_audio_voices = 24;
        b->recommended_particle_cap = 180;
        b->should_trim_caches = 0;
    } else {
        b->ram_tier = PRA_RAM_OPTIMAL;
        b->recommended_max_audio_voices = 32;
        b->recommended_particle_cap = 256;
        b->should_trim_caches = 0;
    }
}

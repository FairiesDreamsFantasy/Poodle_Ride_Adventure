/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (C11)
 * Implements Welford online frame-time statistics, BIOS/firmware-enabled 1-CPU
 * & Browser-RAM virtualization snapshots, Jetsam headroom classification, and
 * cooperative task-slice admission control.
 */
#include "pra_ai_hw_virtualization.h"
#include <math.h>

void pra_ai_hw_pacing_init(pra_ai_hw_pacing_stats_t *stats, double target_frame_ms) {
    if (!stats) {
        return;
    }
    stats->sample_count = 0ULL;
    stats->mean_ms = 0.0;
    stats->m2 = 0.0;
    stats->min_ms = 1e9;
    stats->max_ms = 0.0;
    stats->stutter_spikes = 0u;
    stats->target_frame_ms = (target_frame_ms > 1.0) ? target_frame_ms : PRA_AI_HW_DEFAULT_FRAME_BUDGET_MS;
}

void pra_ai_hw_pacing_record(pra_ai_hw_pacing_stats_t *stats, double frame_ms) {
    if (!stats || frame_ms <= 0.0) {
        return;
    }
    stats->sample_count += 1ULL;
    double delta = frame_ms - stats->mean_ms;
    stats->mean_ms += delta / (double)stats->sample_count;
    double delta2 = frame_ms - stats->mean_ms;
    stats->m2 += delta * delta2;

    if (frame_ms < stats->min_ms) {
        stats->min_ms = frame_ms;
    }
    if (frame_ms > stats->max_ms) {
        stats->max_ms = frame_ms;
    }
    if (frame_ms > 1.5 * stats->target_frame_ms) {
        stats->stutter_spikes += 1u;
    }
}

double pra_ai_hw_pacing_variance(const pra_ai_hw_pacing_stats_t *stats) {
    if (!stats || stats->sample_count < 2ULL) {
        return 0.0;
    }
    return stats->m2 / (double)(stats->sample_count - 1ULL);
}

double pra_ai_hw_pacing_stddev(const pra_ai_hw_pacing_stats_t *stats) {
    double var = pra_ai_hw_pacing_variance(stats);
    return (var > 0.0) ? sqrt(var) : 0.0;
}

double pra_ai_hw_pacing_stability_score(const pra_ai_hw_pacing_stats_t *stats) {
    if (!stats || stats->sample_count == 0ULL) {
        return 1.0;
    }
    double sd = pra_ai_hw_pacing_stddev(stats);
    double jitter_penalty = sd / stats->target_frame_ms;
    double spike_ratio = (double)stats->stutter_spikes / (double)stats->sample_count;
    double score = 1.0 - 0.65 * jitter_penalty - 1.50 * spike_ratio;
    if (score < 0.0) return 0.0;
    if (score > 1.0) return 1.0;
    return score;
}

pra_ai_hw_mem_tier_t pra_ai_hw_classify_ram_tier(double used_mb, double budget_mb) {
    if (budget_mb <= 1.0) {
        return PRA_AI_HW_MEM_CRITICAL;
    }
    double ratio = (used_mb < 0.0 ? 0.0 : used_mb) / budget_mb;
    if (ratio >= PRA_AI_HW_JETSAM_HARD_RATIO) {
        return PRA_AI_HW_MEM_CRITICAL;
    }
    if (ratio >= PRA_AI_HW_JETSAM_SOFT_RATIO) {
        return PRA_AI_HW_MEM_HIGH;
    }
    if (ratio >= 0.55) {
        return PRA_AI_HW_MEM_ELEVATED;
    }
    return PRA_AI_HW_MEM_NOMINAL;
}

pra_ai_hw_virt_snapshot_t pra_ai_hw_evaluate_virtualization(
    uint8_t  bios_virt_enabled,
    uint32_t logical_cpus,
    double   ram_used_mb,
    double   ram_budget_mb,
    double   elapsed_frame_ms,
    double   target_frame_ms
) {
    pra_ai_hw_virt_snapshot_t snap;
    double safe_budget = (ram_budget_mb > 1.0) ? ram_budget_mb : 256.0;
    double safe_used = (ram_used_mb < 0.0) ? 0.0 : ram_used_mb;
    double safe_target = (target_frame_ms > 1.0) ? target_frame_ms : PRA_AI_HW_DEFAULT_FRAME_BUDGET_MS;
    double safe_elapsed = (elapsed_frame_ms < 0.0) ? 0.0 : elapsed_frame_ms;

    snap.bios_virt_enabled = bios_virt_enabled ? 1u : 0u;
    snap.logical_cpus = (logical_cpus == 0u) ? 1u : logical_cpus;
    snap.ram_used_mb = safe_used;
    snap.ram_budget_mb = safe_budget;
    snap.ram_utilization = safe_used / safe_budget;
    snap.mem_tier = pra_ai_hw_classify_ram_tier(safe_used, safe_budget);
    snap.remaining_frame_ms = (safe_target > safe_elapsed) ? (safe_target - safe_elapsed) : 0.0;
    snap.defer_non_essential = (snap.mem_tier >= PRA_AI_HW_MEM_HIGH || snap.remaining_frame_ms < 2.5) ? 1 : 0;
    snap.trigger_lru_trim = (snap.mem_tier >= PRA_AI_HW_MEM_HIGH) ? 1 : 0;
    return snap;
}

pra_ai_hw_admission_t pra_ai_hw_admit_task_slice(
    const pra_ai_hw_virt_snapshot_t *snap,
    pra_ai_hw_task_class_t           task_class,
    double                           estimated_cost_ms
) {
    pra_ai_hw_admission_t adm;
    adm.admitted = 0;
    adm.allocated_slice_ms = 0.0;
    adm.remaining_after_ms = snap ? snap->remaining_frame_ms : 0.0;

    if (!snap || estimated_cost_ms < 0.0) {
        return adm;
    }

    /* Critical render and audio DSP are always admitted to keep visuals & crafted sound glitch-free */
    if (task_class == PRA_AI_HW_TASK_CRITICAL_RENDER || task_class == PRA_AI_HW_TASK_AUDIO_DSP) {
        adm.admitted = 1;
        adm.allocated_slice_ms = estimated_cost_ms;
        adm.remaining_after_ms = (snap->remaining_frame_ms > estimated_cost_ms)
            ? (snap->remaining_frame_ms - estimated_cost_ms)
            : 0.0;
        return adm;
    }

    /* Under Critical memory pressure, suspend prefetch & background tasks */
    if (snap->mem_tier == PRA_AI_HW_MEM_CRITICAL && task_class >= PRA_AI_HW_TASK_PREFETCH_CHUNK) {
        return adm;
    }

    /* Gameplay AI admitted if >= 1.0 ms remains or if cost fits budget */
    if (task_class == PRA_AI_HW_TASK_GAMEPLAY_AI) {
        if (estimated_cost_ms <= snap->remaining_frame_ms || snap->remaining_frame_ms >= 1.0) {
            double slice = (estimated_cost_ms <= snap->remaining_frame_ms) ? estimated_cost_ms : snap->remaining_frame_ms;
            adm.admitted = 1;
            adm.allocated_slice_ms = slice;
            adm.remaining_after_ms = snap->remaining_frame_ms - slice;
        }
        return adm;
    }

    /* Prefetch & background tasks require healthy frame headroom & non-deferred state */
    double safety_margin = (snap->logical_cpus <= 1u) ? 2.5 : 1.5;
    if (!snap->defer_non_essential && (estimated_cost_ms + safety_margin) <= snap->remaining_frame_ms) {
        adm.admitted = 1;
        adm.allocated_slice_ms = estimated_cost_ms;
        adm.remaining_after_ms = snap->remaining_frame_ms - estimated_cost_ms;
    }
    return adm;
}

double pra_ai_hw_recommended_gc_cooldown_ms(pra_ai_hw_mem_tier_t tier, double stddev_ms) {
    double sd = (stddev_ms < 0.0) ? 0.0 : stddev_ms;
    double base_ms = 5000.0;
    switch (tier) {
        case PRA_AI_HW_MEM_NOMINAL:  base_ms = 8000.0; break;
        case PRA_AI_HW_MEM_ELEVATED: base_ms = 4000.0; break;
        case PRA_AI_HW_MEM_HIGH:     base_ms = 1500.0; break;
        case PRA_AI_HW_MEM_CRITICAL: base_ms =  350.0; break;
        default:                     base_ms = 4000.0; break;
    }
    /* Scale cooldown slightly upward during high frame-time jitter unless Critical */
    if (tier != PRA_AI_HW_MEM_CRITICAL && sd > 3.0) {
        base_ms *= (1.0 + 0.15 * fmin(sd - 3.0, 10.0));
    }
    return base_ms;
}

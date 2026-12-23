/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (C11 Header)
 * Cooperative 1-CPU slice budgeter, Browser-RAM Jetsam headroom classifier,
 * Welford online frame-time jitter detector, and adaptive task admission.
 */
#ifndef PRA_AI_HW_VIRTUALIZATION_H
#define PRA_AI_HW_VIRTUALIZATION_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_HW_DEFAULT_FRAME_BUDGET_MS 16.6666667
#define PRA_AI_HW_JETSAM_SOFT_RATIO       0.72
#define PRA_AI_HW_JETSAM_HARD_RATIO       0.88

typedef enum {
    PRA_AI_HW_MEM_NOMINAL  = 0,
    PRA_AI_HW_MEM_ELEVATED = 1,
    PRA_AI_HW_MEM_HIGH     = 2,
    PRA_AI_HW_MEM_CRITICAL = 3
} pra_ai_hw_mem_tier_t;

typedef enum {
    PRA_AI_HW_TASK_CRITICAL_RENDER = 0,
    PRA_AI_HW_TASK_AUDIO_DSP       = 1,
    PRA_AI_HW_TASK_GAMEPLAY_AI     = 2,
    PRA_AI_HW_TASK_PREFETCH_CHUNK  = 3,
    PRA_AI_HW_TASK_TELEMETRY_GC    = 4
} pra_ai_hw_task_class_t;

typedef struct {
    uint64_t sample_count;
    double   mean_ms;
    double   m2;
    double   min_ms;
    double   max_ms;
    uint32_t stutter_spikes;
    double   target_frame_ms;
} pra_ai_hw_pacing_stats_t;

typedef struct {
    uint8_t              bios_virt_enabled;
    uint32_t             logical_cpus;
    double               ram_used_mb;
    double               ram_budget_mb;
    double               ram_utilization;
    pra_ai_hw_mem_tier_t mem_tier;
    double               remaining_frame_ms;
    int32_t              defer_non_essential;
    int32_t              trigger_lru_trim;
} pra_ai_hw_virt_snapshot_t;

typedef struct {
    int32_t admitted;
    double  allocated_slice_ms;
    double  remaining_after_ms;
} pra_ai_hw_admission_t;

void    pra_ai_hw_pacing_init(pra_ai_hw_pacing_stats_t *stats, double target_frame_ms);
void    pra_ai_hw_pacing_record(pra_ai_hw_pacing_stats_t *stats, double frame_ms);
double  pra_ai_hw_pacing_variance(const pra_ai_hw_pacing_stats_t *stats);
double  pra_ai_hw_pacing_stddev(const pra_ai_hw_pacing_stats_t *stats);
double  pra_ai_hw_pacing_stability_score(const pra_ai_hw_pacing_stats_t *stats);
pra_ai_hw_mem_tier_t pra_ai_hw_classify_ram_tier(double used_mb, double budget_mb);
pra_ai_hw_virt_snapshot_t pra_ai_hw_evaluate_virtualization(
    uint8_t  bios_virt_enabled,
    uint32_t logical_cpus,
    double   ram_used_mb,
    double   ram_budget_mb,
    double   elapsed_frame_ms,
    double   target_frame_ms
);
pra_ai_hw_admission_t pra_ai_hw_admit_task_slice(
    const pra_ai_hw_virt_snapshot_t *snap,
    pra_ai_hw_task_class_t           task_class,
    double                           estimated_cost_ms
);
double  pra_ai_hw_recommended_gc_cooldown_ms(pra_ai_hw_mem_tier_t tier, double stddev_ms);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_HW_VIRTUALIZATION_H */

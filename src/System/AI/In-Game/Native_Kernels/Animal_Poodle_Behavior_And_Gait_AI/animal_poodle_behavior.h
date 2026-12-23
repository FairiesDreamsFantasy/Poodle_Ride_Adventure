/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AI_ANIMAL_POODLE_BEHAVIOR_H
#define PRA_AI_ANIMAL_POODLE_BEHAVIOR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraAiPoodleId {
    PRA_AI_POODLE_ABIGAY = 0,
    PRA_AI_POODLE_ANNINNE_AMELIA = 1,
    PRA_AI_POODLE_DYMOND = 2,
    PRA_AI_POODLE_ABIGAIL = 3,
    PRA_AI_POODLE_CLASSIC_WHITE_A = 4,
    PRA_AI_POODLE_CLASSIC_WHITE_AA = 5,
    PRA_AI_POODLE_OLGA_OLIVIA = 6,
    PRA_AI_POODLE_PRISCILLA = 7
} PraAiPoodleId;

typedef enum PraAiPoodleLineage {
    PRA_AI_LINEAGE_CRAFTED = 0,
    PRA_AI_LINEAGE_CLASSIC = 1,
    PRA_AI_LINEAGE_BABYLONIAN = 2
} PraAiPoodleLineage;

typedef enum PraAiNoseStandard {
    PRA_AI_NOSE_WARM_DRY_STD_A = 0,
    PRA_AI_NOSE_COLD_WET_STD_C = 1
} PraAiNoseStandard;

typedef enum PraAiGaitAction {
    PRA_AI_GAIT_IDLE = 0,
    PRA_AI_GAIT_NYHABINGHI_VERY_SLOW = 1,
    PRA_AI_GAIT_NYHABINGHI_SLOW = 2,
    PRA_AI_GAIT_TROT = 3,
    PRA_AI_GAIT_GALLOP_123 = 4,
    PRA_AI_GAIT_STANDING_JUMP = 5,
    PRA_AI_GAIT_RUNNING_JUMP = 6,
    PRA_AI_GAIT_BABYLONIAN_JERKY = 7
} PraAiGaitAction;

typedef struct PraAiPoodleSpec {
    PraAiPoodleId id;
    PraAiPoodleLineage lineage;
    PraAiNoseStandard nose_standard;
    double bark_base_gain;
    double petting_gain;
    double gallop_period_ms;
    double echo_early_ms;
    double echo_late_ms;
    double tail_angle_deg;
    bool uses_crafted_gallop;
    bool uses_crafted_jump;
    bool defaults_to_bow_bark;
    bool valid;
} PraAiPoodleSpec;

typedef struct PraAiBehaviorInput {
    PraAiPoodleId poodle_id;
    double speed_fps;
    double stamina_0_to_1;
    bool jump_requested;
    bool collar_grasped;
    bool being_petted;
    double base_y_px;
    double poodle_y_offset;
    double rider_y_offset;
    uint32_t tick_index;
} PraAiBehaviorInput;

typedef struct PraAiBehaviorDecision {
    PraAiGaitAction gait;
    double active_period_ms;
    double head_y_px;
    double torso_y_px;
    double tail_angle_deg;
    double petting_audio_gain;
    double chaotic_jitter_px;
    bool allow_crafted_jump_synth;
    bool allow_elegant_gallop_synth;
} PraAiBehaviorDecision;

PraAiPoodleSpec pra_ai_poodle_lookup_spec(PraAiPoodleId id);
bool pra_ai_poodle_is_babylonian(PraAiPoodleId id);
PraAiBehaviorDecision pra_ai_poodle_decide_behavior(const PraAiBehaviorInput *in);
double pra_ai_poodle_head_y_stable(double base_y_px, double poodle_y_offset, double rider_y_offset);
double pra_ai_poodle_gallop_beat_phase(double elapsed_ms, double period_ms, uint32_t *out_beat_1_to_3);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_ANIMAL_POODLE_BEHAVIOR_H */

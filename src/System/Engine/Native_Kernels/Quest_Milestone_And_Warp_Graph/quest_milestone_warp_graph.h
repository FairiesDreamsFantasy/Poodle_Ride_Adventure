/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_H
#define PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_WARP_AREA_COUNT 12u
#define PRA_WARP_POODLE_DYMOND 2u
#define PRA_WARP_MAX_MILESTONES 32u

typedef enum PraWarpAreaId {
    PRA_AREA_RASTA_MANOR_FOYER = 0,
    PRA_AREA_DISHWASHER_ROOM = 1,
    PRA_AREA_TEA_ROOM = 2,
    PRA_AREA_LOBBY_ELEVATOR = 3,
    PRA_AREA_SKY_RAMP = 4,
    PRA_AREA_PORTER_MANOR_FOYER = 5,
    PRA_AREA_RUGGED_PLAY_FIELD = 6,
    PRA_AREA_SIMULATED_GARDEN = 7,
    PRA_AREA_WANDAS_WARP_HOUSE = 8,
    PRA_AREA_STORYBOOK_DECISION_ZONE = 9,
    PRA_AREA_STORYBOOK_COURSE = 10,
    PRA_AREA_UPPER_TAPESTRY_GALLERY = 11
} PraWarpAreaId;

typedef struct PraStorybookRideState {
    uint32_t current_area;
    uint32_t active_poodle_id;
    uint32_t saved_return_poodle_id;
    bool auto_switched_to_dymond;
} PraStorybookRideState;

typedef struct PraWarpPathResult {
    bool reachable;
    uint32_t hop_count;
    uint32_t path[PRA_WARP_AREA_COUNT];
} PraWarpPathResult;

typedef struct PraMilestoneRule {
    uint8_t milestone_bit;
    uint64_t required_mask;
    uint32_t reward_coins;
} PraMilestoneRule;

typedef struct PraMilestoneEvalSummary {
    uint32_t completed_count;
    uint32_t unlockable_count;
    uint64_t unlockable_mask;
    double completion_ratio;
} PraMilestoneEvalSummary;

uint32_t pra_warp_official_start_area(void);
uint16_t pra_warp_adjacency_mask(uint32_t area_id);
bool pra_warp_edge_exists(uint32_t from_area, uint32_t to_area);

PraWarpPathResult pra_warp_shortest_path(
    uint32_t start_area,
    uint32_t goal_area,
    uint64_t unlocked_area_mask
);

PraStorybookRideState pra_warp_apply_transition(
    PraStorybookRideState state,
    uint32_t target_area
);

bool pra_milestone_can_unlock(
    uint64_t completed_mask,
    PraMilestoneRule rule
);

PraMilestoneEvalSummary pra_milestone_evaluate_dag(
    uint64_t completed_mask,
    const PraMilestoneRule *rules,
    size_t rule_count
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "quest_milestone_warp_graph.h"

#include <string.h>

static uint16_t pra_bit16(uint32_t id) {
    return (uint16_t)(1u << id);
}

uint32_t pra_warp_official_start_area(void) {
    return (uint32_t)PRA_AREA_RASTA_MANOR_FOYER;
}

uint16_t pra_warp_adjacency_mask(uint32_t area_id) {
    switch ((PraWarpAreaId)area_id) {
        case PRA_AREA_RASTA_MANOR_FOYER:
            return (uint16_t)(
                pra_bit16(PRA_AREA_DISHWASHER_ROOM) |
                pra_bit16(PRA_AREA_TEA_ROOM) |
                pra_bit16(PRA_AREA_LOBBY_ELEVATOR) |
                pra_bit16(PRA_AREA_SKY_RAMP) |
                pra_bit16(PRA_AREA_PORTER_MANOR_FOYER)
            );
        case PRA_AREA_DISHWASHER_ROOM:
            return pra_bit16(PRA_AREA_RASTA_MANOR_FOYER);
        case PRA_AREA_TEA_ROOM:
            return (uint16_t)(
                pra_bit16(PRA_AREA_RASTA_MANOR_FOYER) |
                pra_bit16(PRA_AREA_SIMULATED_GARDEN)
            );
        case PRA_AREA_LOBBY_ELEVATOR:
            return (uint16_t)(
                pra_bit16(PRA_AREA_RASTA_MANOR_FOYER) |
                pra_bit16(PRA_AREA_UPPER_TAPESTRY_GALLERY)
            );
        case PRA_AREA_SKY_RAMP:
            return (uint16_t)(
                pra_bit16(PRA_AREA_RASTA_MANOR_FOYER) |
                pra_bit16(PRA_AREA_WANDAS_WARP_HOUSE)
            );
        case PRA_AREA_PORTER_MANOR_FOYER:
            return (uint16_t)(
                pra_bit16(PRA_AREA_RASTA_MANOR_FOYER) |
                pra_bit16(PRA_AREA_RUGGED_PLAY_FIELD) |
                pra_bit16(PRA_AREA_SIMULATED_GARDEN)
            );
        case PRA_AREA_RUGGED_PLAY_FIELD:
            return (uint16_t)(
                pra_bit16(PRA_AREA_PORTER_MANOR_FOYER) |
                pra_bit16(PRA_AREA_SIMULATED_GARDEN)
            );
        case PRA_AREA_SIMULATED_GARDEN:
            return (uint16_t)(
                pra_bit16(PRA_AREA_PORTER_MANOR_FOYER) |
                pra_bit16(PRA_AREA_RUGGED_PLAY_FIELD) |
                pra_bit16(PRA_AREA_TEA_ROOM)
            );
        case PRA_AREA_WANDAS_WARP_HOUSE:
            return (uint16_t)(
                pra_bit16(PRA_AREA_SKY_RAMP) |
                pra_bit16(PRA_AREA_STORYBOOK_DECISION_ZONE)
            );
        case PRA_AREA_STORYBOOK_DECISION_ZONE:
            return (uint16_t)(
                pra_bit16(PRA_AREA_WANDAS_WARP_HOUSE) |
                pra_bit16(PRA_AREA_STORYBOOK_COURSE)
            );
        case PRA_AREA_STORYBOOK_COURSE:
            return (uint16_t)(
                pra_bit16(PRA_AREA_STORYBOOK_DECISION_ZONE) |
                pra_bit16(PRA_AREA_WANDAS_WARP_HOUSE)
            );
        case PRA_AREA_UPPER_TAPESTRY_GALLERY:
            return pra_bit16(PRA_AREA_LOBBY_ELEVATOR);
        default:
            return 0u;
    }
}

bool pra_warp_edge_exists(uint32_t from_area, uint32_t to_area) {
    if (from_area >= PRA_WARP_AREA_COUNT || to_area >= PRA_WARP_AREA_COUNT) {
        return false;
    }
    return (pra_warp_adjacency_mask(from_area) & pra_bit16(to_area)) != 0u;
}

PraWarpPathResult pra_warp_shortest_path(
    uint32_t start_area,
    uint32_t goal_area,
    uint64_t unlocked_area_mask
) {
    PraWarpPathResult res;
    memset(&res, 0, sizeof(res));

    if (start_area >= PRA_WARP_AREA_COUNT || goal_area >= PRA_WARP_AREA_COUNT) {
        return res;
    }
    uint64_t effective_mask = unlocked_area_mask | (1ull << PRA_AREA_RASTA_MANOR_FOYER);
    if (((effective_mask >> start_area) & 1ull) == 0ull || ((effective_mask >> goal_area) & 1ull) == 0ull) {
        return res;
    }
    if (start_area == goal_area) {
        res.reachable = true;
        res.hop_count = 0u;
        res.path[0] = start_area;
        return res;
    }

    uint32_t queue[PRA_WARP_AREA_COUNT];
    int32_t parent[PRA_WARP_AREA_COUNT];
    bool visited[PRA_WARP_AREA_COUNT];
    for (uint32_t i = 0; i < PRA_WARP_AREA_COUNT; ++i) {
        parent[i] = -1;
        visited[i] = false;
    }

    uint32_t head = 0u;
    uint32_t tail = 0u;
    queue[tail++] = start_area;
    visited[start_area] = true;

    bool found = false;
    while (head < tail) {
        uint32_t u = queue[head++];
        if (u == goal_area) {
            found = true;
            break;
        }
        uint16_t adj = pra_warp_adjacency_mask(u);
        for (uint32_t v = 0; v < PRA_WARP_AREA_COUNT; ++v) {
            if (((adj >> v) & 1u) != 0u && !visited[v] && (((effective_mask >> v) & 1ull) != 0ull)) {
                visited[v] = true;
                parent[v] = (int32_t)u;
                queue[tail++] = v;
            }
        }
    }

    if (!found) {
        return res;
    }

    uint32_t rev[PRA_WARP_AREA_COUNT];
    uint32_t count = 0u;
    int32_t cur = (int32_t)goal_area;
    while (cur >= 0 && count < PRA_WARP_AREA_COUNT) {
        rev[count++] = (uint32_t)cur;
        cur = parent[cur];
    }
    for (uint32_t i = 0; i < count; ++i) {
        res.path[i] = rev[count - 1u - i];
    }
    res.reachable = true;
    res.hop_count = count > 0u ? (count - 1u) : 0u;
    return res;
}

PraStorybookRideState pra_warp_apply_transition(
    PraStorybookRideState state,
    uint32_t target_area
) {
    uint32_t prev = state.current_area;
    state.current_area = target_area;

    /* Entering Decision Zone preserves currently ridden poodle (no arbitrary switch) */
    if (target_area == (uint32_t)PRA_AREA_STORYBOOK_DECISION_ZONE) {
        return state;
    }

    /* Entering Story Book Course from Decision Zone auto-switches to Dymond (id = 2) */
    if (prev == (uint32_t)PRA_AREA_STORYBOOK_DECISION_ZONE
        && target_area == (uint32_t)PRA_AREA_STORYBOOK_COURSE) {
        if (!state.auto_switched_to_dymond) {
            state.saved_return_poodle_id = state.active_poodle_id;
            state.auto_switched_to_dymond = true;
        }
        state.active_poodle_id = PRA_WARP_POODLE_DYMOND;
        return state;
    }

    /* Returning from Story Book (Course or Decision Zone) to Wanda's Warp House restores prior poodle */
    if ((prev == (uint32_t)PRA_AREA_STORYBOOK_COURSE || prev == (uint32_t)PRA_AREA_STORYBOOK_DECISION_ZONE)
        && target_area == (uint32_t)PRA_AREA_WANDAS_WARP_HOUSE) {
        if (state.auto_switched_to_dymond) {
            state.active_poodle_id = state.saved_return_poodle_id;
            state.auto_switched_to_dymond = false;
        }
        return state;
    }

    return state;
}

bool pra_milestone_can_unlock(uint64_t completed_mask, PraMilestoneRule rule) {
    if (rule.milestone_bit >= 64u) {
        return false;
    }
    uint64_t self_bit = 1ull << rule.milestone_bit;
    if ((completed_mask & self_bit) != 0ull) {
        return false;
    }
    return (completed_mask & rule.required_mask) == rule.required_mask;
}

PraMilestoneEvalSummary pra_milestone_evaluate_dag(
    uint64_t completed_mask,
    const PraMilestoneRule *rules,
    size_t rule_count
) {
    PraMilestoneEvalSummary summary = {0u, 0u, 0ull, 0.0};
    if (rules == NULL || rule_count == 0u) {
        return summary;
    }

    for (size_t i = 0; i < rule_count; ++i) {
        uint8_t bit = rules[i].milestone_bit;
        if (bit >= 64u) {
            continue;
        }
        uint64_t mask_bit = 1ull << bit;
        if ((completed_mask & mask_bit) != 0ull) {
            summary.completed_count += 1u;
        } else if (pra_milestone_can_unlock(completed_mask, rules[i])) {
            summary.unlockable_count += 1u;
            summary.unlockable_mask |= mask_bit;
        }
    }
    summary.completion_ratio = (double)summary.completed_count / (double)rule_count;
    return summary;
}

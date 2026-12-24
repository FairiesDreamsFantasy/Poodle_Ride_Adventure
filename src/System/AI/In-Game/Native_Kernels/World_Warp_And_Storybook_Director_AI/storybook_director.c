/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — World Warp & Storybook Director AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/World_Warp_And_Storybook_Director_AI
 */

#include "storybook_director.h"

#include <math.h>
#include <string.h>

void pra_ai_story_init(pra_ai_story_state_t *st, pra_ai_story_poodle_t initial_poodle) {
    if (st == NULL) {
        return;
    }
    memset(st, 0, sizeof(*st));
    st->current_zone = PRA_STORY_ZONE_RASTA_MANOR_L0;
    st->active_poodle = initial_poodle;
    st->saved_pre_course_poodle = initial_poodle;
    st->has_saved_poodle = 0U;
    st->transition_count = 0U;
    st->level_zero_verified = 1U;
}

int pra_ai_story_verify_level_zero_start(const pra_ai_story_state_t *st) {
    if (st == NULL) {
        return 0;
    }
    if (st->transition_count == 0U) {
        return (st->current_zone == PRA_STORY_ZONE_RASTA_MANOR_L0) ? 1 : 0;
    }
    return (st->level_zero_verified != 0U) ? 1 : 0;
}

int pra_ai_story_validate_sky_ramp(double width_ft) {
    return (fabs(width_ft - PRA_AI_STORY_SKY_RAMP_WIDTH_FT) <= 1e-6) ? 1 : 0;
}

int pra_ai_story_transition(pra_ai_story_state_t *st, pra_ai_story_zone_t target_zone) {
    if (st == NULL) {
        return -1;
    }

    pra_ai_story_zone_t prev = st->current_zone;

    if (target_zone == PRA_STORY_ZONE_DECISION_ZONE) {
        /* Entering PoodleRideStoryBookDecisionZone preserves currently ridden poodle */
        st->current_zone = target_zone;
    } else if (target_zone == PRA_STORY_ZONE_STORYBOOK_COURSE) {
        /* Entering PoodleRideStoryBookCourse triggers automatic switch to Dymond */
        if (st->has_saved_poodle == 0U) {
            st->saved_pre_course_poodle = st->active_poodle;
            st->has_saved_poodle = 1U;
        }
        st->active_poodle = PRA_STORY_POODLE_DYMOND;
        st->current_zone = target_zone;
    } else if (target_zone == PRA_STORY_ZONE_WANDAS_WARP_HOUSE &&
               (prev == PRA_STORY_ZONE_STORYBOOK_COURSE || prev == PRA_STORY_ZONE_DECISION_ZONE)) {
        /* Exiting Story Book area back to WandasWarpHouse restores prior poodle */
        if (st->has_saved_poodle != 0U) {
            st->active_poodle = st->saved_pre_course_poodle;
            st->has_saved_poodle = 0U;
        }
        st->current_zone = target_zone;
    } else {
        st->current_zone = target_zone;
    }

    st->transition_count += 1U;
    return 0;
}

int pra_ai_story_is_night_wellness_hour(uint32_t hour_24) {
    uint32_t h = hour_24 % 24U;
    return (h >= PRA_AI_STORY_NIGHT_START_HOUR || h <= PRA_AI_STORY_NIGHT_END_HOUR) ? 1 : 0;
}

pra_ai_story_theme_t pra_ai_story_resolve_theme(pra_ai_story_theme_t preferred,
                                                uint32_t hour_24,
                                                uint8_t respect_wellness_auto) {
    if (respect_wellness_auto != 0U && pra_ai_story_is_night_wellness_hour(hour_24)) {
        return PRA_STORY_THEME_NIGHT;
    }
    return preferred;
}

void pra_ai_story_graph_init(pra_ai_story_graph_t *g, uint32_t node_count) {
    if (g == NULL) {
        return;
    }
    memset(g, 0, sizeof(*g));
    g->node_count = (node_count <= PRA_AI_STORY_MAX_WARP_NODES)
                        ? node_count
                        : PRA_AI_STORY_MAX_WARP_NODES;
}

int pra_ai_story_graph_add_edge(pra_ai_story_graph_t *g, uint32_t from_node, uint32_t to_node, uint8_t unlocked) {
    if (g == NULL || g->edge_count >= PRA_AI_STORY_MAX_WARP_EDGES) {
        return -1;
    }
    if (from_node >= g->node_count || to_node >= g->node_count) {
        return -2;
    }
    g->edges[g->edge_count].from_node = from_node;
    g->edges[g->edge_count].to_node = to_node;
    g->edges[g->edge_count].unlocked = unlocked;
    g->edge_count += 1U;
    return 0;
}

int pra_ai_story_graph_shortest_hops(const pra_ai_story_graph_t *g, uint32_t src, uint32_t dst) {
    if (g == NULL || src >= g->node_count || dst >= g->node_count) {
        return -1;
    }
    if (src == dst) {
        return 0;
    }

    int dist[PRA_AI_STORY_MAX_WARP_NODES];
    uint32_t queue[PRA_AI_STORY_MAX_WARP_NODES];
    for (uint32_t i = 0U; i < PRA_AI_STORY_MAX_WARP_NODES; ++i) {
        dist[i] = -1;
    }

    size_t head = 0U;
    size_t tail = 0U;
    dist[src] = 0;
    queue[tail++] = src;

    while (head < tail) {
        uint32_t u = queue[head++];
        for (size_t e = 0U; e < g->edge_count; ++e) {
            const pra_ai_story_edge_t *edge = &g->edges[e];
            if (edge->unlocked != 0U && edge->from_node == u && dist[edge->to_node] < 0) {
                dist[edge->to_node] = dist[u] + 1;
                if (edge->to_node == dst) {
                    return dist[edge->to_node];
                }
                queue[tail++] = edge->to_node;
            }
        }
    }
    return -1;
}

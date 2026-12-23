/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — World Warp & Storybook Director AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/World_Warp_And_Storybook_Director_AI
 */

#ifndef PRA_AI_STORY_H
#define PRA_AI_STORY_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_STORY_SKY_RAMP_WIDTH_FT  19.5
#define PRA_AI_STORY_NIGHT_START_HOUR   16U
#define PRA_AI_STORY_NIGHT_END_HOUR     3U
#define PRA_AI_STORY_MAX_WARP_NODES     32U
#define PRA_AI_STORY_MAX_WARP_EDGES     64U

typedef enum pra_ai_story_zone {
    PRA_STORY_ZONE_RASTA_MANOR_L0       = 0,
    PRA_STORY_ZONE_WANDAS_WARP_HOUSE    = 1,
    PRA_STORY_ZONE_DECISION_ZONE        = 2,
    PRA_STORY_ZONE_STORYBOOK_COURSE     = 3,
    PRA_STORY_ZONE_PORTER_MANOR         = 4,
    PRA_STORY_ZONE_SKY_RAMP_FOYER       = 5,
    PRA_STORY_ZONE_DYNAMIC_ARENA        = 6
} pra_ai_story_zone_t;

typedef enum pra_ai_story_poodle {
    PRA_STORY_POODLE_ABIGAY         = 0,
    PRA_STORY_POODLE_ANNINNE_AMELIA = 1,
    PRA_STORY_POODLE_DYMOND         = 2,
    PRA_STORY_POODLE_ABIGAIL        = 3,
    PRA_STORY_POODLE_CLASSIC_A      = 4,
    PRA_STORY_POODLE_CLASSIC_AA     = 5
} pra_ai_story_poodle_t;

typedef enum pra_ai_story_theme {
    PRA_STORY_THEME_WHITE = 0,
    PRA_STORY_THEME_CREAM = 1,
    PRA_STORY_THEME_NIGHT = 2
} pra_ai_story_theme_t;

typedef struct pra_ai_story_state {
    pra_ai_story_zone_t   current_zone;
    pra_ai_story_poodle_t active_poodle;
    pra_ai_story_poodle_t saved_pre_course_poodle;
    uint8_t               has_saved_poodle;
    uint32_t              transition_count;
    uint8_t               level_zero_verified;
} pra_ai_story_state_t;

typedef struct pra_ai_story_edge {
    uint32_t from_node;
    uint32_t to_node;
    uint8_t  unlocked;
} pra_ai_story_edge_t;

typedef struct pra_ai_story_graph {
    pra_ai_story_edge_t edges[PRA_AI_STORY_MAX_WARP_EDGES];
    size_t              edge_count;
    uint32_t            node_count;
} pra_ai_story_graph_t;

void pra_ai_story_init(pra_ai_story_state_t *st, pra_ai_story_poodle_t initial_poodle);
int  pra_ai_story_verify_level_zero_start(const pra_ai_story_state_t *st);
int  pra_ai_story_validate_sky_ramp(double width_ft);

int  pra_ai_story_transition(pra_ai_story_state_t *st, pra_ai_story_zone_t target_zone);

int  pra_ai_story_is_night_wellness_hour(uint32_t hour_24);
pra_ai_story_theme_t pra_ai_story_resolve_theme(pra_ai_story_theme_t preferred,
                                                uint32_t hour_24,
                                                uint8_t respect_wellness_auto);

void pra_ai_story_graph_init(pra_ai_story_graph_t *g, uint32_t node_count);
int  pra_ai_story_graph_add_edge(pra_ai_story_graph_t *g, uint32_t from_node, uint32_t to_node, uint8_t unlocked);
int  pra_ai_story_graph_shortest_hops(const pra_ai_story_graph_t *g, uint32_t src, uint32_t dst);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_STORY_H */

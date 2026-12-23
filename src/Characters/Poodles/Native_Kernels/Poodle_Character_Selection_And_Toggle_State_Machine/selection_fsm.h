/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_SELECTION_TOGGLE_FSM_H
#define PRA_PDL_SELECTION_TOGGLE_FSM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraPdlMountId {
    PRA_PDL_MNT_ABIGAY = 0,
    PRA_PDL_MNT_ANNINNE_AMELIA = 1,
    PRA_PDL_MNT_DYMOND = 2,
    PRA_PDL_MNT_ABIGAIL = 3,
    PRA_PDL_MNT_CLASSIC_WHITE = 4,
    PRA_PDL_MNT_CLASSIC_SMALL = 5,
    PRA_PDL_MNT_CLASSIC_YELLOW = 6,
    PRA_PDL_MNT_OLGA_OLIVIA = 7
} PraPdlMountId;

typedef enum PraPdlBarkSetting {
    PRA_PDL_BARK_BOW = 0,
    PRA_PDL_BARK_CLASSIC_A = 1,
    PRA_PDL_BARK_CLASSIC_AA = 2,
    PRA_PDL_BARK_BABYLON_NOISE = 3
} PraPdlBarkSetting;

typedef enum PraPdlZoneScreen {
    PRA_PDL_ZONE_PLAY_AREA = 0,
    PRA_PDL_ZONE_SELECTION_MENU = 1,
    PRA_PDL_ZONE_STORYBOOK_DECISION = 2,
    PRA_PDL_ZONE_STORYBOOK_COURSE = 3,
    PRA_PDL_ZONE_WANDAS_WARP_HOUSE = 4,
    PRA_PDL_ZONE_INVENTORY = 5
} PraPdlZoneScreen;

typedef struct PraPdlSelectionState {
    PraPdlMountId active_poodle;
    PraPdlMountId saved_prior_poodle;
    bool has_saved_prior;
    PraPdlZoneScreen zone;
    bool user_prefers_classic_bark;
    uint32_t focused_card_index;
    uint32_t card_count;
} PraPdlSelectionState;

typedef struct PraPdlInputDispatch {
    bool move_poodle;
    bool navigate_ui;
    int32_t next_card_delta;
    PraPdlBarkSetting resolved_bark;
} PraPdlInputDispatch;

void pra_pdl_sel_init(PraPdlSelectionState *st, PraPdlMountId initial_poodle);
PraPdlBarkSetting pra_pdl_sel_resolve_bark(const PraPdlSelectionState *st);
void pra_pdl_sel_toggle_bark_preference(PraPdlSelectionState *st);
void pra_pdl_sel_transition_zone(PraPdlSelectionState *st, PraPdlZoneScreen next_zone);
PraPdlInputDispatch pra_pdl_sel_route_arrow_key(PraPdlSelectionState *st, int32_t arrow_delta);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_SELECTION_TOGGLE_FSM_H */

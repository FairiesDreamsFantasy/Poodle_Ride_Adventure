/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "selection_fsm.h"

void pra_pdl_sel_init(PraPdlSelectionState *st, PraPdlMountId initial_poodle) {
    if (!st) return;
    st->active_poodle = initial_poodle;
    st->saved_prior_poodle = initial_poodle;
    st->has_saved_prior = false;
    st->zone = PRA_PDL_ZONE_PLAY_AREA;
    st->user_prefers_classic_bark = false;
    st->focused_card_index = (uint32_t)initial_poodle;
    st->card_count = 8u;
}

PraPdlBarkSetting pra_pdl_sel_resolve_bark(const PraPdlSelectionState *st) {
    if (!st) return PRA_PDL_BARK_BOW;
    switch (st->active_poodle) {
        case PRA_PDL_MNT_OLGA_OLIVIA:
            return PRA_PDL_BARK_BABYLON_NOISE;
        case PRA_PDL_MNT_CLASSIC_WHITE:
        case PRA_PDL_MNT_CLASSIC_SMALL:
            return PRA_PDL_BARK_CLASSIC_A;
        case PRA_PDL_MNT_CLASSIC_YELLOW:
            return PRA_PDL_BARK_CLASSIC_AA;
        case PRA_PDL_MNT_DYMOND:
            return st->user_prefers_classic_bark ? PRA_PDL_BARK_CLASSIC_AA : PRA_PDL_BARK_BOW;
        case PRA_PDL_MNT_ABIGAY:
        case PRA_PDL_MNT_ANNINNE_AMELIA:
        case PRA_PDL_MNT_ABIGAIL:
        default:
            return st->user_prefers_classic_bark ? PRA_PDL_BARK_CLASSIC_A : PRA_PDL_BARK_BOW;
    }
}

void pra_pdl_sel_toggle_bark_preference(PraPdlSelectionState *st) {
    if (!st) return;
    if (st->active_poodle <= PRA_PDL_MNT_ABIGAIL) {
        st->user_prefers_classic_bark = !st->user_prefers_classic_bark;
    }
}

void pra_pdl_sel_transition_zone(PraPdlSelectionState *st, PraPdlZoneScreen next_zone) {
    if (!st) return;
    if (next_zone == PRA_PDL_ZONE_STORYBOOK_DECISION) {
        /* Preserve currently ridden poodle on Decision Zone entry */
        st->zone = next_zone;
        return;
    }
    if (next_zone == PRA_PDL_ZONE_STORYBOOK_COURSE) {
        /* Entering Course auto-switches to Dymond Daisy Qin-Reynolds and stores prior mount */
        if (!st->has_saved_prior) {
            st->saved_prior_poodle = st->active_poodle;
            st->has_saved_prior = true;
        }
        st->active_poodle = PRA_PDL_MNT_DYMOND;
        st->zone = next_zone;
        return;
    }
    if (next_zone == PRA_PDL_ZONE_WANDAS_WARP_HOUSE) {
        /* Exiting Storybook restores prior mount if an auto-switch was recorded */
        if (st->has_saved_prior) {
            st->active_poodle = st->saved_prior_poodle;
            st->has_saved_prior = false;
        }
        st->zone = next_zone;
        return;
    }
    st->zone = next_zone;
}

PraPdlInputDispatch pra_pdl_sel_route_arrow_key(PraPdlSelectionState *st, int32_t arrow_delta) {
    PraPdlInputDispatch d;
    d.move_poodle = false;
    d.navigate_ui = false;
    d.next_card_delta = 0;
    d.resolved_bark = pra_pdl_sel_resolve_bark(st);
    if (!st) return d;

    bool ui_locked = (st->zone == PRA_PDL_ZONE_SELECTION_MENU ||
                      st->zone == PRA_PDL_ZONE_STORYBOOK_DECISION ||
                      st->zone == PRA_PDL_ZONE_INVENTORY);
    if (ui_locked) {
        d.navigate_ui = true;
        d.next_card_delta = arrow_delta;
        if (st->card_count > 0u) {
            int64_t next = (int64_t)st->focused_card_index + (int64_t)arrow_delta;
            int64_t n = (int64_t)st->card_count;
            next = ((next % n) + n) % n;
            st->focused_card_index = (uint32_t)next;
        }
    } else {
        d.move_poodle = true;
    }
    return d;
}

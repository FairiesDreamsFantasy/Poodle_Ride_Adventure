/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "save_slot_migration.h"

#include <math.h>
#include <string.h>

static double pra_wrap_degrees_360(double deg) {
    if (!isfinite(deg)) {
        return 0.0;
    }
    double r = fmod(deg, 360.0);
    if (r < 0.0) {
        r += 360.0;
    }
    return r;
}

uint32_t pra_save_crc32c(const uint8_t *data, size_t len) {
    uint32_t crc = 0xFFFFFFFFu;
    if (data == NULL) {
        return 0u;
    }
    for (size_t i = 0; i < len; ++i) {
        crc ^= (uint32_t)data[i];
        for (int b = 0; b < 8; ++b) {
            uint32_t mask = (uint32_t)(-(int32_t)(crc & 1u));
            crc = (crc >> 1u) ^ (0x82F63B78u & mask);
        }
    }
    return ~crc;
}

bool pra_save_is_valid_poodle_id(uint32_t poodle_id) {
    return poodle_id <= (uint32_t)PRA_SAVE_POODLE_OLGA_OLIVIA;
}

PraSaveBarkRoute pra_save_resolve_bark_route(uint32_t poodle_id, bool prefer_classic_bark) {
    switch ((PraSavePoodleId)poodle_id) {
        case PRA_SAVE_POODLE_ABIGAY:
        case PRA_SAVE_POODLE_ANNINNE_AMELIA:
        case PRA_SAVE_POODLE_DYMOND:
        case PRA_SAVE_POODLE_ABIGAIL:
            return prefer_classic_bark ? PRA_BARK_ROUTE_CLASSIC_A : PRA_BARK_ROUTE_BOW_CRAFTED;
        case PRA_SAVE_POODLE_CLASSIC_WHITE_A:
            return PRA_BARK_ROUTE_CLASSIC_A;
        case PRA_SAVE_POODLE_CLASSIC_WHITE_AA:
            return PRA_BARK_ROUTE_CLASSIC_AA;
        case PRA_SAVE_POODLE_OLGA_OLIVIA:
            return PRA_BARK_ROUTE_BABYLONIAN_ISOLATED;
        default:
            return PRA_BARK_ROUTE_CLASSIC_A;
    }
}

uint32_t pra_save_compute_v1_crc(const PraSavePayloadV1 *src) {
    if (src == NULL) {
        return 0u;
    }
    return pra_save_crc32c((const uint8_t *)src, offsetof(PraSavePayloadV1, crc32c));
}

uint32_t pra_save_compute_v2_crc(const PraSavePayloadV2 *src) {
    if (src == NULL) {
        return 0u;
    }
    return pra_save_crc32c((const uint8_t *)src, offsetof(PraSavePayloadV2, crc32c));
}

uint32_t pra_save_compute_v3_crc(const PraSavePayloadV3 *src) {
    if (src == NULL) {
        return 0u;
    }
    return pra_save_crc32c((const uint8_t *)src, offsetof(PraSavePayloadV3, crc32c));
}

PraSaveMigrationStatus pra_save_migrate_v1_to_v2(
    const PraSavePayloadV1 *src,
    PraSavePayloadV2 *dst
) {
    if (src == NULL || dst == NULL) {
        return PRA_SAVE_ERR_NULL_PTR;
    }
    if (src->magic != PRA_SAVE_MAGIC_U32) {
        return PRA_SAVE_ERR_BAD_MAGIC;
    }
    if (src->version != PRA_SAVE_SCHEMA_V1) {
        return PRA_SAVE_ERR_UNSUPPORTED_VERSION;
    }
    if (pra_save_compute_v1_crc(src) != src->crc32c) {
        return PRA_SAVE_ERR_CRC_MISMATCH;
    }
    if (!pra_save_is_valid_poodle_id(src->poodle_id)) {
        return PRA_SAVE_ERR_INVALID_POODLE;
    }

    memset(dst, 0, sizeof(*dst));
    dst->magic = PRA_SAVE_MAGIC_U32;
    dst->version = PRA_SAVE_SCHEMA_V2;
    dst->revision = src->revision;
    dst->rider_id = src->rider_id;
    dst->poodle_id = src->poodle_id;
    dst->area_id = src->area_id;
    dst->coins = src->coins < 0 ? 0 : src->coins;
    dst->pos_x = isfinite(src->pos_x) ? src->pos_x : 0.0;
    dst->pos_y = isfinite(src->pos_y) ? src->pos_y : 0.0;
    dst->facing_deg = pra_wrap_degrees_360(src->facing_deg);
    dst->prefer_classic_bark = src->prefer_classic_bark ? 1u : 0u;
    dst->storybook_theme = (uint8_t)PRA_THEME_CREAM;
    dst->auto_night_wellness = 1u;
    dst->touch_deck_expanded = 0u;
    dst->unlocked_areas_mask = PRA_SAVE_AREA_BIT_LEVEL0;
    if (src->area_id < 64u) {
        dst->unlocked_areas_mask |= (1ull << src->area_id);
    }
    dst->crc32c = pra_save_compute_v2_crc(dst);
    return PRA_SAVE_OK;
}

PraSaveMigrationStatus pra_save_migrate_v2_to_v3(
    const PraSavePayloadV2 *src,
    PraSavePayloadV3 *dst
) {
    if (src == NULL || dst == NULL) {
        return PRA_SAVE_ERR_NULL_PTR;
    }
    if (src->magic != PRA_SAVE_MAGIC_U32) {
        return PRA_SAVE_ERR_BAD_MAGIC;
    }
    if (src->version != PRA_SAVE_SCHEMA_V2) {
        return PRA_SAVE_ERR_UNSUPPORTED_VERSION;
    }
    if (pra_save_compute_v2_crc(src) != src->crc32c) {
        return PRA_SAVE_ERR_CRC_MISMATCH;
    }
    if (!pra_save_is_valid_poodle_id(src->poodle_id)) {
        return PRA_SAVE_ERR_INVALID_POODLE;
    }

    memset(dst, 0, sizeof(*dst));
    dst->magic = PRA_SAVE_MAGIC_U32;
    dst->version = PRA_SAVE_SCHEMA_V3;
    dst->revision = src->revision;
    dst->rider_id = src->rider_id;
    dst->poodle_id = src->poodle_id;
    dst->pre_storybook_poodle_id = src->poodle_id;
    dst->area_id = src->area_id;
    dst->coins = src->coins < 0 ? 0 : src->coins;
    dst->pos_x = isfinite(src->pos_x) ? src->pos_x : 0.0;
    dst->pos_y = isfinite(src->pos_y) ? src->pos_y : 0.0;
    dst->facing_deg = pra_wrap_degrees_360(src->facing_deg);
    dst->prefer_classic_bark = src->prefer_classic_bark ? 1u : 0u;
    dst->bark_route = (uint8_t)pra_save_resolve_bark_route(src->poodle_id, src->prefer_classic_bark != 0u);
    dst->storybook_theme = src->storybook_theme <= (uint8_t)PRA_THEME_NIGHT
        ? src->storybook_theme
        : (uint8_t)PRA_THEME_CREAM;
    dst->auto_night_wellness = src->auto_night_wellness ? 1u : 0u;
    dst->touch_deck_expanded = src->touch_deck_expanded ? 1u : 0u;
    dst->has_saved_return_poodle = 0u;
    dst->unlocked_areas_mask = src->unlocked_areas_mask | PRA_SAVE_AREA_BIT_LEVEL0;
    if (src->area_id < 64u) {
        dst->unlocked_areas_mask |= (1ull << src->area_id);
    }
    dst->crc32c = pra_save_compute_v3_crc(dst);
    return PRA_SAVE_OK;
}

PraSaveMigrationStatus pra_save_migrate_v1_to_v3(
    const PraSavePayloadV1 *src,
    PraSavePayloadV3 *dst
) {
    PraSavePayloadV2 mid = {0};
    PraSaveMigrationStatus s1 = pra_save_migrate_v1_to_v2(src, &mid);
    if (s1 != PRA_SAVE_OK) {
        return s1;
    }
    return pra_save_migrate_v2_to_v3(&mid, dst);
}

PraSaveMigrationStatus pra_save_verify_and_sanitize_v3(
    PraSavePayloadV3 *payload,
    bool verify_crc
) {
    if (payload == NULL) {
        return PRA_SAVE_ERR_NULL_PTR;
    }
    if (payload->magic != PRA_SAVE_MAGIC_U32) {
        return PRA_SAVE_ERR_BAD_MAGIC;
    }
    if (payload->version != PRA_SAVE_SCHEMA_V3) {
        return PRA_SAVE_ERR_UNSUPPORTED_VERSION;
    }
    if (verify_crc && pra_save_compute_v3_crc(payload) != payload->crc32c) {
        return PRA_SAVE_ERR_CRC_MISMATCH;
    }
    if (!pra_save_is_valid_poodle_id(payload->poodle_id)) {
        return PRA_SAVE_ERR_INVALID_POODLE;
    }
    if (!pra_save_is_valid_poodle_id(payload->pre_storybook_poodle_id)) {
        payload->pre_storybook_poodle_id = payload->poodle_id;
        payload->has_saved_return_poodle = 0u;
    }
    if (payload->coins < 0) {
        payload->coins = 0;
    }
    if (!isfinite(payload->pos_x) || !isfinite(payload->pos_y)) {
        payload->area_id = PRA_SAVE_LEVEL0_AREA_ID;
        payload->pos_x = 0.0;
        payload->pos_y = 0.0;
    }
    payload->facing_deg = pra_wrap_degrees_360(payload->facing_deg);
    payload->bark_route = (uint8_t)pra_save_resolve_bark_route(
        payload->poodle_id,
        payload->prefer_classic_bark != 0u
    );
    if (payload->storybook_theme > (uint8_t)PRA_THEME_NIGHT) {
        payload->storybook_theme = (uint8_t)PRA_THEME_CREAM;
    }
    payload->unlocked_areas_mask |= PRA_SAVE_AREA_BIT_LEVEL0;
    payload->crc32c = pra_save_compute_v3_crc(payload);
    return PRA_SAVE_OK;
}

static bool pra_save_is_slot_valid_v3(const PraSavePayloadV3 *slot) {
    if (slot == NULL) {
        return false;
    }
    if (slot->magic != PRA_SAVE_MAGIC_U32 || slot->version != PRA_SAVE_SCHEMA_V3) {
        return false;
    }
    if (!pra_save_is_valid_poodle_id(slot->poodle_id)) {
        return false;
    }
    return pra_save_compute_v3_crc(slot) == slot->crc32c;
}

PraPingPongChoice pra_save_select_ping_pong_slot(
    const PraSavePayloadV3 *slot_a,
    const PraSavePayloadV3 *slot_b
) {
    PraPingPongChoice out = {-1, 0, 0u, false, false};
    out.slot_a_valid = pra_save_is_slot_valid_v3(slot_a);
    out.slot_b_valid = pra_save_is_slot_valid_v3(slot_b);

    if (out.slot_a_valid && out.slot_b_valid) {
        if (slot_b->revision > slot_a->revision) {
            out.active_slot = 1;
            out.next_write_slot = 0;
            out.chosen_revision = slot_b->revision;
        } else {
            out.active_slot = 0;
            out.next_write_slot = 1;
            out.chosen_revision = slot_a->revision;
        }
    } else if (out.slot_a_valid) {
        out.active_slot = 0;
        out.next_write_slot = 1;
        out.chosen_revision = slot_a->revision;
    } else if (out.slot_b_valid) {
        out.active_slot = 1;
        out.next_write_slot = 0;
        out.chosen_revision = slot_b->revision;
    }
    return out;
}

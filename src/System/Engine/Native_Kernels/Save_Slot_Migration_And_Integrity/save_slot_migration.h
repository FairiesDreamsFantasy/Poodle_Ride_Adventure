/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ENGINE_SAVE_SLOT_MIGRATION_H
#define PRA_ENGINE_SAVE_SLOT_MIGRATION_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SAVE_MAGIC_U32 0x53415250u /* "PRAS" little-endian */
#define PRA_SAVE_SCHEMA_V1 1u
#define PRA_SAVE_SCHEMA_V2 2u
#define PRA_SAVE_SCHEMA_V3 3u
#define PRA_SAVE_LEVEL0_AREA_ID 0u
#define PRA_SAVE_AREA_BIT_LEVEL0 1ull

typedef enum PraSavePoodleId {
    PRA_SAVE_POODLE_ABIGAY = 0,
    PRA_SAVE_POODLE_ANNINNE_AMELIA = 1,
    PRA_SAVE_POODLE_DYMOND = 2,
    PRA_SAVE_POODLE_ABIGAIL = 3,
    PRA_SAVE_POODLE_CLASSIC_WHITE_A = 4,
    PRA_SAVE_POODLE_CLASSIC_WHITE_AA = 5,
    PRA_SAVE_POODLE_OLGA_OLIVIA = 6
} PraSavePoodleId;

typedef enum PraSaveBarkRoute {
    PRA_BARK_ROUTE_BOW_CRAFTED = 0,
    PRA_BARK_ROUTE_CLASSIC_A = 1,
    PRA_BARK_ROUTE_CLASSIC_AA = 2,
    PRA_BARK_ROUTE_BABYLONIAN_ISOLATED = 3
} PraSaveBarkRoute;

typedef enum PraSaveStorybookTheme {
    PRA_THEME_WHITE = 0,
    PRA_THEME_CREAM = 1,
    PRA_THEME_NIGHT = 2
} PraSaveStorybookTheme;

typedef enum PraSaveMigrationStatus {
    PRA_SAVE_OK = 0,
    PRA_SAVE_ERR_NULL_PTR = 1,
    PRA_SAVE_ERR_BAD_MAGIC = 2,
    PRA_SAVE_ERR_UNSUPPORTED_VERSION = 3,
    PRA_SAVE_ERR_CRC_MISMATCH = 4,
    PRA_SAVE_ERR_INVALID_POODLE = 5
} PraSaveMigrationStatus;

typedef struct PraSavePayloadV1 {
    uint32_t magic;
    uint32_t version;
    uint32_t revision;
    uint32_t rider_id;
    uint32_t poodle_id;
    uint32_t area_id;
    int32_t coins;
    double pos_x;
    double pos_y;
    double facing_deg;
    uint8_t prefer_classic_bark;
    uint8_t reserved[3];
    uint32_t crc32c;
} PraSavePayloadV1;

typedef struct PraSavePayloadV2 {
    uint32_t magic;
    uint32_t version;
    uint32_t revision;
    uint32_t rider_id;
    uint32_t poodle_id;
    uint32_t area_id;
    int32_t coins;
    double pos_x;
    double pos_y;
    double facing_deg;
    uint8_t prefer_classic_bark;
    uint8_t storybook_theme;
    uint8_t auto_night_wellness;
    uint8_t touch_deck_expanded;
    uint64_t unlocked_areas_mask;
    uint32_t crc32c;
} PraSavePayloadV2;

typedef struct PraSavePayloadV3 {
    uint32_t magic;
    uint32_t version;
    uint32_t revision;
    uint32_t rider_id;
    uint32_t poodle_id;
    uint32_t pre_storybook_poodle_id;
    uint32_t area_id;
    int32_t coins;
    double pos_x;
    double pos_y;
    double facing_deg;
    uint8_t bark_route;
    uint8_t prefer_classic_bark;
    uint8_t storybook_theme;
    uint8_t auto_night_wellness;
    uint8_t touch_deck_expanded;
    uint8_t has_saved_return_poodle;
    uint8_t reserved[2];
    uint64_t unlocked_areas_mask;
    uint32_t crc32c;
} PraSavePayloadV3;

typedef struct PraPingPongChoice {
    int32_t active_slot;   /* 0 = Slot A, 1 = Slot B, -1 = neither valid */
    int32_t next_write_slot;
    uint32_t chosen_revision;
    bool slot_a_valid;
    bool slot_b_valid;
} PraPingPongChoice;

uint32_t pra_save_crc32c(const uint8_t *data, size_t len);
bool pra_save_is_valid_poodle_id(uint32_t poodle_id);
PraSaveBarkRoute pra_save_resolve_bark_route(uint32_t poodle_id, bool prefer_classic_bark);

uint32_t pra_save_compute_v1_crc(const PraSavePayloadV1 *src);
uint32_t pra_save_compute_v2_crc(const PraSavePayloadV2 *src);
uint32_t pra_save_compute_v3_crc(const PraSavePayloadV3 *src);

PraSaveMigrationStatus pra_save_migrate_v1_to_v2(
    const PraSavePayloadV1 *src,
    PraSavePayloadV2 *dst
);

PraSaveMigrationStatus pra_save_migrate_v2_to_v3(
    const PraSavePayloadV2 *src,
    PraSavePayloadV3 *dst
);

PraSaveMigrationStatus pra_save_migrate_v1_to_v3(
    const PraSavePayloadV1 *src,
    PraSavePayloadV3 *dst
);

PraSaveMigrationStatus pra_save_verify_and_sanitize_v3(
    PraSavePayloadV3 *payload,
    bool verify_crc
);

PraPingPongChoice pra_save_select_ping_pong_slot(
    const PraSavePayloadV3 *slot_a,
    const PraSavePayloadV3 *slot_b
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_SAVE_SLOT_MIGRATION_H */

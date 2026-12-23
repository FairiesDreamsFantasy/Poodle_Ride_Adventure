/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_STATE_CODEC_AND_CHECKSUMS_H
#define PRA_ENGINE_STATE_CODEC_AND_CHECKSUMS_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STATE_MAGIC 0x32415250u /* 'PRA2' LE */
#define PRA_STATE_SCHEMA_VERSION 2u
#define PRA_ROLLBACK_CAPACITY 64
#define PRA_STATE_FRAME_BYTES 64

typedef struct pra_state_snapshot {
    uint64_t tick;
    int32_t area_id;
    int32_t poodle_id;
    int32_t rider_id;
    int32_t gait_mode;
    double x_ft;
    double y_ft;
    double z_ft;
    double heading_rad;
    uint32_t flags;
    uint32_t checksum_crc32c;
} pra_state_snapshot_t;

typedef struct pra_rollback_ring {
    pra_state_snapshot_t frames[PRA_ROLLBACK_CAPACITY];
    uint8_t occupied[PRA_ROLLBACK_CAPACITY];
    size_t count;
    uint64_t latest_tick;
} pra_rollback_ring_t;

uint32_t pra_crc32c(const uint8_t *data, size_t len);
uint64_t pra_fnv1a_64(const uint8_t *data, size_t len);

size_t pra_uleb128_encode(uint64_t value, uint8_t *out_buf, size_t max_len);
size_t pra_uleb128_decode(const uint8_t *buf, size_t len, uint64_t *out_value);
uint64_t pra_zigzag_encode(int64_t v);
int64_t pra_zigzag_decode(uint64_t u);

int pra_snapshot_encode(const pra_state_snapshot_t *snap, uint8_t *out_buf, size_t buf_len);
int pra_snapshot_decode(const uint8_t *buf, size_t buf_len, pra_state_snapshot_t *out_snap);

void pra_rollback_init(pra_rollback_ring_t *ring);
void pra_rollback_push(pra_rollback_ring_t *ring, const pra_state_snapshot_t *snap);
int pra_rollback_find(const pra_rollback_ring_t *ring, uint64_t tick, pra_state_snapshot_t *out_snap);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_STATE_CODEC_AND_CHECKSUMS_H */

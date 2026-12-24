/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (C11)
 */
#include "state_codec.h"
#include <string.h>

static void write_u32_le(uint8_t *p, uint32_t v) {
    p[0] = (uint8_t)(v & 0xFFu);
    p[1] = (uint8_t)((v >> 8) & 0xFFu);
    p[2] = (uint8_t)((v >> 16) & 0xFFu);
    p[3] = (uint8_t)((v >> 24) & 0xFFu);
}

static uint32_t read_u32_le(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static void write_u64_le(uint8_t *p, uint64_t v) {
    write_u32_le(p, (uint32_t)(v & 0xFFFFFFFFu));
    write_u32_le(p + 4, (uint32_t)(v >> 32));
}

static uint64_t read_u64_le(const uint8_t *p) {
    return (uint64_t)read_u32_le(p) | ((uint64_t)read_u32_le(p + 4) << 32);
}

static void write_f64_le(uint8_t *p, double v) {
    uint64_t bits = 0;
    memcpy(&bits, &v, sizeof(bits));
    write_u64_le(p, bits);
}

static double read_f64_le(const uint8_t *p) {
    uint64_t bits = read_u64_le(p);
    double v = 0.0;
    memcpy(&v, &bits, sizeof(v));
    return v;
}

uint32_t pra_crc32c(const uint8_t *data, size_t len) {
    uint32_t crc = 0xFFFFFFFFu;
    if (!data) return 0u;
    for (size_t i = 0; i < len; ++i) {
        crc ^= (uint32_t)data[i];
        for (int b = 0; b < 8; ++b) {
            uint32_t mask = -(crc & 1u);
            crc = (crc >> 1) ^ (0x82F63B78u & mask);
        }
    }
    return ~crc;
}

uint64_t pra_fnv1a_64(const uint8_t *data, size_t len) {
    uint64_t h = 14695981039346656037ULL;
    if (!data) return h;
    for (size_t i = 0; i < len; ++i) {
        h ^= (uint64_t)data[i];
        h *= 1099511628211ULL;
    }
    return h;
}

size_t pra_uleb128_encode(uint64_t value, uint8_t *out_buf, size_t max_len) {
    if (!out_buf || max_len == 0) return 0;
    size_t pos = 0;
    do {
        if (pos >= max_len) return 0;
        uint8_t byte = (uint8_t)(value & 0x7Fu);
        value >>= 7;
        if (value != 0) byte |= 0x80u;
        out_buf[pos++] = byte;
    } while (value != 0);
    return pos;
}

size_t pra_uleb128_decode(const uint8_t *buf, size_t len, uint64_t *out_value) {
    if (!buf || !out_value) return 0;
    uint64_t result = 0;
    unsigned shift = 0;
    for (size_t i = 0; i < len && i < 10; ++i) {
        uint8_t b = buf[i];
        result |= (uint64_t)(b & 0x7Fu) << shift;
        if ((b & 0x80u) == 0) {
            *out_value = result;
            return i + 1;
        }
        shift += 7;
    }
    return 0;
}

uint64_t pra_zigzag_encode(int64_t v) {
    return ((uint64_t)v << 1) ^ (uint64_t)(v >> 63);
}

int64_t pra_zigzag_decode(uint64_t u) {
    return (int64_t)((u >> 1) ^ -(int64_t)(u & 1u));
}

int pra_snapshot_encode(const pra_state_snapshot_t *snap, uint8_t *out_buf, size_t buf_len) {
    if (!snap || !out_buf || buf_len < PRA_STATE_FRAME_BYTES) return -1;
    memset(out_buf, 0, PRA_STATE_FRAME_BYTES);
    write_u32_le(out_buf + 0, PRA_STATE_MAGIC);
    write_u32_le(out_buf + 4, PRA_STATE_SCHEMA_VERSION);
    write_u64_le(out_buf + 8, snap->tick);
    write_u32_le(out_buf + 16, (uint32_t)snap->area_id);
    write_u32_le(out_buf + 20, (uint32_t)snap->poodle_id);
    write_u32_le(out_buf + 24, (uint32_t)snap->rider_id);
    write_u32_le(out_buf + 28, (uint32_t)snap->gait_mode);
    write_f64_le(out_buf + 32, snap->x_ft);
    write_f64_le(out_buf + 40, snap->y_ft);
    write_f64_le(out_buf + 48, snap->z_ft);
    write_u32_le(out_buf + 56, snap->flags);
    uint32_t crc = pra_crc32c(out_buf, 60);
    write_u32_le(out_buf + 60, crc);
    return PRA_STATE_FRAME_BYTES;
}

int pra_snapshot_decode(const uint8_t *buf, size_t buf_len, pra_state_snapshot_t *out_snap) {
    if (!buf || !out_snap || buf_len < PRA_STATE_FRAME_BYTES) return -1;
    if (read_u32_le(buf + 0) != PRA_STATE_MAGIC) return -2;
    if (read_u32_le(buf + 4) != PRA_STATE_SCHEMA_VERSION) return -3;
    uint32_t stored_crc = read_u32_le(buf + 60);
    uint32_t calc_crc = pra_crc32c(buf, 60);
    if (stored_crc != calc_crc) return -4;

    memset(out_snap, 0, sizeof(*out_snap));
    out_snap->tick = read_u64_le(buf + 8);
    out_snap->area_id = (int32_t)read_u32_le(buf + 16);
    out_snap->poodle_id = (int32_t)read_u32_le(buf + 20);
    out_snap->rider_id = (int32_t)read_u32_le(buf + 24);
    out_snap->gait_mode = (int32_t)read_u32_le(buf + 28);
    out_snap->x_ft = read_f64_le(buf + 32);
    out_snap->y_ft = read_f64_le(buf + 40);
    out_snap->z_ft = read_f64_le(buf + 48);
    out_snap->flags = read_u32_le(buf + 56);
    out_snap->checksum_crc32c = stored_crc;
    return 0;
}

void pra_rollback_init(pra_rollback_ring_t *ring) {
    if (!ring) return;
    memset(ring, 0, sizeof(*ring));
}

void pra_rollback_push(pra_rollback_ring_t *ring, const pra_state_snapshot_t *snap) {
    if (!ring || !snap) return;
    size_t slot = (size_t)(snap->tick % PRA_ROLLBACK_CAPACITY);
    ring->frames[slot] = *snap;
    if (!ring->occupied[slot]) {
        ring->occupied[slot] = 1;
        ring->count++;
    }
    if (snap->tick > ring->latest_tick) ring->latest_tick = snap->tick;
}

int pra_rollback_find(const pra_rollback_ring_t *ring, uint64_t tick, pra_state_snapshot_t *out_snap) {
    if (!ring || !out_snap) return -1;
    size_t slot = (size_t)(tick % PRA_ROLLBACK_CAPACITY);
    if (!ring->occupied[slot] || ring->frames[slot].tick != tick) return -2;
    *out_snap = ring->frames[slot];
    return 0;
}

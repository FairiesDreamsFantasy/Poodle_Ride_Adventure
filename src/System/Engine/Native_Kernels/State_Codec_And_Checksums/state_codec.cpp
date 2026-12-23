/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (C++20)
 */
#include "state_codec.hpp"
#include <bit>

namespace pra::engine::codec {

namespace {
void writeU32(std::uint8_t* p, std::uint32_t v) noexcept {
    p[0] = static_cast<std::uint8_t>(v & 0xFFu);
    p[1] = static_cast<std::uint8_t>((v >> 8) & 0xFFu);
    p[2] = static_cast<std::uint8_t>((v >> 16) & 0xFFu);
    p[3] = static_cast<std::uint8_t>((v >> 24) & 0xFFu);
}
std::uint32_t readU32(const std::uint8_t* p) noexcept {
    return static_cast<std::uint32_t>(p[0]) | (static_cast<std::uint32_t>(p[1]) << 8) |
           (static_cast<std::uint32_t>(p[2]) << 16) | (static_cast<std::uint32_t>(p[3]) << 24);
}
void writeU64(std::uint8_t* p, std::uint64_t v) noexcept {
    writeU32(p, static_cast<std::uint32_t>(v & 0xFFFFFFFFu));
    writeU32(p + 4, static_cast<std::uint32_t>(v >> 32));
}
std::uint64_t readU64(const std::uint8_t* p) noexcept {
    return static_cast<std::uint64_t>(readU32(p)) | (static_cast<std::uint64_t>(readU32(p + 4)) << 32);
}
} // namespace

std::uint32_t crc32c(std::span<const std::uint8_t> data) noexcept {
    std::uint32_t crc = 0xFFFFFFFFu;
    for (std::uint8_t b : data) {
        crc ^= static_cast<std::uint32_t>(b);
        for (int i = 0; i < 8; ++i) {
            const std::uint32_t mask = static_cast<std::uint32_t>(-static_cast<std::int32_t>(crc & 1u));
            crc = (crc >> 1) ^ (0x82F63B78u & mask);
        }
    }
    return ~crc;
}

std::uint64_t fnv1a64(std::span<const std::uint8_t> data) noexcept {
    std::uint64_t h = 14695981039346656037ULL;
    for (std::uint8_t b : data) { h ^= b; h *= 1099511628211ULL; }
    return h;
}

std::vector<std::uint8_t> encodeUleb128(std::uint64_t value) {
    std::vector<std::uint8_t> out;
    do {
        auto b = static_cast<std::uint8_t>(value & 0x7Fu);
        value >>= 7;
        if (value != 0) b |= 0x80u;
        out.push_back(b);
    } while (value != 0);
    return out;
}

std::optional<std::pair<std::uint64_t, std::size_t>> decodeUleb128(std::span<const std::uint8_t> buf) noexcept {
    std::uint64_t res = 0;
    unsigned shift = 0;
    for (std::size_t i = 0; i < buf.size() && i < 10; ++i) {
        res |= static_cast<std::uint64_t>(buf[i] & 0x7Fu) << shift;
        if ((buf[i] & 0x80u) == 0) return std::make_pair(res, i + 1);
        shift += 7;
    }
    return std::nullopt;
}

std::uint64_t zigzagEncode(std::int64_t v) noexcept {
    return (static_cast<std::uint64_t>(v) << 1) ^ static_cast<std::uint64_t>(v >> 63);
}

std::int64_t zigzagDecode(std::uint64_t u) noexcept {
    return static_cast<std::int64_t>((u >> 1) ^ static_cast<std::uint64_t>(-static_cast<std::int64_t>(u & 1u)));
}

std::array<std::uint8_t, kStateFrameBytes> encodeSnapshot(const StateSnapshot& snap) noexcept {
    std::array<std::uint8_t, kStateFrameBytes> out{};
    writeU32(out.data() + 0, kStateMagic);
    writeU32(out.data() + 4, kSchemaVersion);
    writeU64(out.data() + 8, snap.tick);
    writeU32(out.data() + 16, static_cast<std::uint32_t>(snap.areaId));
    writeU32(out.data() + 20, static_cast<std::uint32_t>(snap.poodleId));
    writeU32(out.data() + 24, static_cast<std::uint32_t>(snap.riderId));
    writeU32(out.data() + 28, static_cast<std::uint32_t>(snap.gaitMode));
    writeU64(out.data() + 32, std::bit_cast<std::uint64_t>(snap.xFt));
    writeU64(out.data() + 40, std::bit_cast<std::uint64_t>(snap.yFt));
    writeU64(out.data() + 48, std::bit_cast<std::uint64_t>(snap.zFt));
    writeU32(out.data() + 56, snap.flags);
    writeU32(out.data() + 60, crc32c(std::span<const std::uint8_t>(out.data(), 60)));
    return out;
}

std::optional<StateSnapshot> decodeSnapshot(std::span<const std::uint8_t> buf) noexcept {
    if (buf.size() < kStateFrameBytes) return std::nullopt;
    if (readU32(buf.data() + 0) != kStateMagic || readU32(buf.data() + 4) != kSchemaVersion) return std::nullopt;
    const std::uint32_t storedCrc = readU32(buf.data() + 60);
    if (storedCrc != crc32c(buf.subspan(0, 60))) return std::nullopt;
    return StateSnapshot{
        .tick = readU64(buf.data() + 8),
        .areaId = static_cast<std::int32_t>(readU32(buf.data() + 16)),
        .poodleId = static_cast<std::int32_t>(readU32(buf.data() + 20)),
        .riderId = static_cast<std::int32_t>(readU32(buf.data() + 24)),
        .gaitMode = static_cast<std::int32_t>(readU32(buf.data() + 28)),
        .xFt = std::bit_cast<double>(readU64(buf.data() + 32)),
        .yFt = std::bit_cast<double>(readU64(buf.data() + 40)),
        .zFt = std::bit_cast<double>(readU64(buf.data() + 48)),
        .flags = readU32(buf.data() + 56),
        .checksumCrc32c = storedCrc
    };
}

void RollbackRing::push(const StateSnapshot& snap) noexcept {
    const std::size_t slot = static_cast<std::size_t>(snap.tick % kRollbackCapacity);
    frames_[slot] = snap;
    if (!occupied_[slot]) { occupied_[slot] = true; ++count_; }
}

std::optional<StateSnapshot> RollbackRing::find(std::uint64_t tick) const noexcept {
    const std::size_t slot = static_cast<std::size_t>(tick % kRollbackCapacity);
    if (!occupied_[slot] || frames_[slot].tick != tick) return std::nullopt;
    return frames_[slot];
}

} // namespace pra::engine::codec

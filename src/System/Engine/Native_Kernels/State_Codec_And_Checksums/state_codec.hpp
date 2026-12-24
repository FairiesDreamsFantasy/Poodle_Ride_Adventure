/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (C++20 Header)
 */
#pragma once

#include <array>
#include <cstdint>
#include <optional>
#include <span>
#include <vector>

namespace pra::engine::codec {

inline constexpr std::uint32_t kStateMagic = 0x32415250u;
inline constexpr std::uint32_t kSchemaVersion = 2u;
inline constexpr std::size_t kRollbackCapacity = 64;
inline constexpr std::size_t kStateFrameBytes = 64;

struct StateSnapshot {
    std::uint64_t tick = 0;
    std::int32_t areaId = 0;
    std::int32_t poodleId = 0;
    std::int32_t riderId = 0;
    std::int32_t gaitMode = 0;
    double xFt = 0.0, yFt = 0.0, zFt = 0.0;
    std::uint32_t flags = 0;
    std::uint32_t checksumCrc32c = 0;
};

[[nodiscard]] std::uint32_t crc32c(std::span<const std::uint8_t> data) noexcept;
[[nodiscard]] std::uint64_t fnv1a64(std::span<const std::uint8_t> data) noexcept;
[[nodiscard]] std::vector<std::uint8_t> encodeUleb128(std::uint64_t value);
[[nodiscard]] std::optional<std::pair<std::uint64_t, std::size_t>> decodeUleb128(std::span<const std::uint8_t> buf) noexcept;
[[nodiscard]] std::uint64_t zigzagEncode(std::int64_t v) noexcept;
[[nodiscard]] std::int64_t zigzagDecode(std::uint64_t u) noexcept;

[[nodiscard]] std::array<std::uint8_t, kStateFrameBytes> encodeSnapshot(const StateSnapshot& snap) noexcept;
[[nodiscard]] std::optional<StateSnapshot> decodeSnapshot(std::span<const std::uint8_t> buf) noexcept;

class RollbackRing {
public:
    void push(const StateSnapshot& snap) noexcept;
    [[nodiscard]] std::optional<StateSnapshot> find(std::uint64_t tick) const noexcept;
    [[nodiscard]] std::size_t count() const noexcept { return count_; }

private:
    std::array<StateSnapshot, kRollbackCapacity> frames_{};
    std::array<bool, kRollbackCapacity> occupied_{};
    std::size_t count_ = 0;
};

} // namespace pra::engine::codec

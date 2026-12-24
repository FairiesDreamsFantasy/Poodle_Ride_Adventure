// SPDX-License-Identifier: GPL-3.0-or-later
#include "save_slot_migration.hpp"

#include <array>
#include <bit>
#include <cmath>
#include <cstring>

namespace pra::engine::save_migration {

namespace {

[[nodiscard]] double normalize_degrees(double deg) noexcept {
    if (!std::isfinite(deg)) {
        return 0.0;
    }
    double r = std::fmod(deg, 360.0);
    if (r < 0.0) {
        r += 360.0;
    }
    return r;
}

template <typename T>
void append_le(std::array<std::uint8_t, 128>& buf, std::size_t& offset, T value) noexcept {
    static_assert(std::is_trivially_copyable_v<T>);
    std::memcpy(buf.data() + offset, &value, sizeof(T));
    offset += sizeof(T);
}

} // namespace

std::uint32_t crc32c(std::span<const std::uint8_t> bytes) noexcept {
    std::uint32_t crc = 0xFFFFFFFFu;
    for (std::uint8_t byte : bytes) {
        crc ^= static_cast<std::uint32_t>(byte);
        for (int i = 0; i < 8; ++i) {
            const std::uint32_t mask = static_cast<std::uint32_t>(-static_cast<std::int32_t>(crc & 1u));
            crc = (crc >> 1u) ^ (0x82F63B78u & mask);
        }
    }
    return ~crc;
}

bool is_valid_poodle_id(std::uint32_t id) noexcept {
    return id <= static_cast<std::uint32_t>(PoodleId::OlgaOlivia);
}

BarkRoute resolve_bark_route(std::uint32_t poodle_id, bool prefer_classic_bark) noexcept {
    switch (static_cast<PoodleId>(poodle_id)) {
        case PoodleId::Abigay:
        case PoodleId::AnninneAmelia:
        case PoodleId::Dymond:
        case PoodleId::Abigail:
            return prefer_classic_bark ? BarkRoute::ClassicA : BarkRoute::BowCrafted;
        case PoodleId::ClassicWhiteA:
            return BarkRoute::ClassicA;
        case PoodleId::ClassicWhiteAA:
            return BarkRoute::ClassicAA;
        case PoodleId::OlgaOlivia:
            return BarkRoute::BabylonianIsolated;
        default:
            return BarkRoute::ClassicA;
    }
}

std::uint32_t hash_envelope_v1(const EnvelopeV1& env) noexcept {
    std::array<std::uint8_t, 128> buf{};
    std::size_t offset = 0;
    append_le(buf, offset, env.magic);
    append_le(buf, offset, env.version);
    append_le(buf, offset, env.revision);
    append_le(buf, offset, env.rider_id);
    append_le(buf, offset, env.poodle_id);
    append_le(buf, offset, env.area_id);
    append_le(buf, offset, env.coins);
    append_le(buf, offset, env.pos_x);
    append_le(buf, offset, env.pos_y);
    append_le(buf, offset, env.facing_deg);
    append_le(buf, offset, static_cast<std::uint8_t>(env.prefer_classic_bark ? 1u : 0u));
    return crc32c(std::span<const std::uint8_t>(buf.data(), offset));
}

std::uint32_t hash_envelope_v3(const EnvelopeV3& env) noexcept {
    std::array<std::uint8_t, 128> buf{};
    std::size_t offset = 0;
    append_le(buf, offset, env.magic);
    append_le(buf, offset, env.version);
    append_le(buf, offset, env.revision);
    append_le(buf, offset, env.rider_id);
    append_le(buf, offset, env.poodle_id);
    append_le(buf, offset, env.pre_storybook_poodle_id);
    append_le(buf, offset, env.area_id);
    append_le(buf, offset, env.coins);
    append_le(buf, offset, env.pos_x);
    append_le(buf, offset, env.pos_y);
    append_le(buf, offset, env.facing_deg);
    append_le(buf, offset, static_cast<std::uint8_t>(env.bark_route));
    append_le(buf, offset, static_cast<std::uint8_t>(env.prefer_classic_bark ? 1u : 0u));
    append_le(buf, offset, static_cast<std::uint8_t>(env.storybook_theme));
    append_le(buf, offset, static_cast<std::uint8_t>(env.auto_night_wellness ? 1u : 0u));
    append_le(buf, offset, static_cast<std::uint8_t>(env.touch_deck_expanded ? 1u : 0u));
    append_le(buf, offset, static_cast<std::uint8_t>(env.has_saved_return_poodle ? 1u : 0u));
    append_le(buf, offset, env.unlocked_areas_mask);
    return crc32c(std::span<const std::uint8_t>(buf.data(), offset));
}

std::optional<EnvelopeV3> migrate_v1_to_v3(const EnvelopeV1& src) noexcept {
    if (src.magic != kSaveMagic || src.version != kSchemaV1) {
        return std::nullopt;
    }
    if (hash_envelope_v1(src) != src.crc32c || !is_valid_poodle_id(src.poodle_id)) {
        return std::nullopt;
    }

    EnvelopeV3 out{};
    out.magic = kSaveMagic;
    out.version = kSchemaV3;
    out.revision = src.revision;
    out.rider_id = src.rider_id;
    out.poodle_id = src.poodle_id;
    out.pre_storybook_poodle_id = src.poodle_id;
    out.area_id = src.area_id;
    out.coins = src.coins < 0 ? 0 : src.coins;
    out.pos_x = std::isfinite(src.pos_x) ? src.pos_x : 0.0;
    out.pos_y = std::isfinite(src.pos_y) ? src.pos_y : 0.0;
    out.facing_deg = normalize_degrees(src.facing_deg);
    out.prefer_classic_bark = src.prefer_classic_bark;
    out.bark_route = resolve_bark_route(src.poodle_id, src.prefer_classic_bark);
    out.storybook_theme = StorybookTheme::Cream;
    out.auto_night_wellness = true;
    out.touch_deck_expanded = false;
    out.has_saved_return_poodle = false;
    out.unlocked_areas_mask = kLevel0UnlockBit | (src.area_id < 64u ? (1ull << src.area_id) : 0ull);
    out.crc32c = hash_envelope_v3(out);
    return out;
}

JournalResolution resolve_ping_pong(const EnvelopeV3& slot_a, const EnvelopeV3& slot_b) noexcept {
    JournalResolution res{};
    res.slot_a_valid = (slot_a.magic == kSaveMagic && slot_a.version == kSchemaV3
        && is_valid_poodle_id(slot_a.poodle_id) && hash_envelope_v3(slot_a) == slot_a.crc32c);
    res.slot_b_valid = (slot_b.magic == kSaveMagic && slot_b.version == kSchemaV3
        && is_valid_poodle_id(slot_b.poodle_id) && hash_envelope_v3(slot_b) == slot_b.crc32c);

    if (res.slot_a_valid && res.slot_b_valid) {
        if (slot_b.revision > slot_a.revision) {
            res.active_slot = 1;
            res.next_write_slot = 0;
            res.active_revision = slot_b.revision;
        } else {
            res.active_slot = 0;
            res.next_write_slot = 1;
            res.active_revision = slot_a.revision;
        }
    } else if (res.slot_a_valid) {
        res.active_slot = 0;
        res.next_write_slot = 1;
        res.active_revision = slot_a.revision;
    } else if (res.slot_b_valid) {
        res.active_slot = 1;
        res.next_write_slot = 0;
        res.active_revision = slot_b.revision;
    }
    return res;
}

} // namespace pra::engine::save_migration

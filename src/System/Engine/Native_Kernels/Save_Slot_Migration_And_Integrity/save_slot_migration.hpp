// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_ENGINE_SAVE_SLOT_MIGRATION_HPP
#define PRA_ENGINE_SAVE_SLOT_MIGRATION_HPP

#include <cstddef>
#include <cstdint>
#include <optional>
#include <span>

namespace pra::engine::save_migration {

inline constexpr std::uint32_t kSaveMagic = 0x53415250u;
inline constexpr std::uint32_t kSchemaV1 = 1u;
inline constexpr std::uint32_t kSchemaV2 = 2u;
inline constexpr std::uint32_t kSchemaV3 = 3u;
inline constexpr std::uint64_t kLevel0UnlockBit = 1ull;

enum class PoodleId : std::uint32_t {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicWhiteA = 4,
    ClassicWhiteAA = 5,
    OlgaOlivia = 6
};

enum class BarkRoute : std::uint8_t {
    BowCrafted = 0,
    ClassicA = 1,
    ClassicAA = 2,
    BabylonianIsolated = 3
};

enum class StorybookTheme : std::uint8_t {
    White = 0,
    Cream = 1,
    Night = 2
};

struct EnvelopeV1 {
    std::uint32_t magic{kSaveMagic};
    std::uint32_t version{kSchemaV1};
    std::uint32_t revision{0};
    std::uint32_t rider_id{0};
    std::uint32_t poodle_id{0};
    std::uint32_t area_id{0};
    std::int32_t coins{0};
    double pos_x{0.0};
    double pos_y{0.0};
    double facing_deg{0.0};
    bool prefer_classic_bark{false};
    std::uint32_t crc32c{0};
};

struct EnvelopeV3 {
    std::uint32_t magic{kSaveMagic};
    std::uint32_t version{kSchemaV3};
    std::uint32_t revision{0};
    std::uint32_t rider_id{0};
    std::uint32_t poodle_id{0};
    std::uint32_t pre_storybook_poodle_id{0};
    std::uint32_t area_id{0};
    std::int32_t coins{0};
    double pos_x{0.0};
    double pos_y{0.0};
    double facing_deg{0.0};
    BarkRoute bark_route{BarkRoute::BowCrafted};
    bool prefer_classic_bark{false};
    StorybookTheme storybook_theme{StorybookTheme::Cream};
    bool auto_night_wellness{true};
    bool touch_deck_expanded{false};
    bool has_saved_return_poodle{false};
    std::uint64_t unlocked_areas_mask{kLevel0UnlockBit};
    std::uint32_t crc32c{0};
};

struct JournalResolution {
    int active_slot{-1};
    int next_write_slot{0};
    std::uint32_t active_revision{0};
    bool slot_a_valid{false};
    bool slot_b_valid{false};
};

[[nodiscard]] std::uint32_t crc32c(std::span<const std::uint8_t> bytes) noexcept;
[[nodiscard]] bool is_valid_poodle_id(std::uint32_t id) noexcept;
[[nodiscard]] BarkRoute resolve_bark_route(std::uint32_t poodle_id, bool prefer_classic_bark) noexcept;
[[nodiscard]] std::uint32_t hash_envelope_v1(const EnvelopeV1& env) noexcept;
[[nodiscard]] std::uint32_t hash_envelope_v3(const EnvelopeV3& env) noexcept;
[[nodiscard]] std::optional<EnvelopeV3> migrate_v1_to_v3(const EnvelopeV1& src) noexcept;
[[nodiscard]] JournalResolution resolve_ping_pong(
    const EnvelopeV3& slot_a,
    const EnvelopeV3& slot_b
) noexcept;

} // namespace pra::engine::save_migration

#endif // PRA_ENGINE_SAVE_SLOT_MIGRATION_HPP

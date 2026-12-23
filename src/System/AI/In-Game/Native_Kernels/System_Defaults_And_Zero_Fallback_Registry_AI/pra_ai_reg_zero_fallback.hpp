/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (C++20 Header)
 */
#ifndef PRA_AI_REG_ZERO_FALLBACK_HPP
#define PRA_AI_REG_ZERO_FALLBACK_HPP

#include <cstdint>
#include <optional>

namespace pra::ai::registry {

enum class CharacterId : std::uint8_t {
    None = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
    ClassicWhiteA = 5,
    ClassicWhiteAA = 6,
    OlgaOlivia = 7,
    Priscilla = 8
};

enum class Lineage : std::uint8_t {
    CraftedPrimary = 1,
    CraftedAlly = 2,
    ClassicWhite = 3,
    Babylonian = 4
};

enum class BarkPreference : std::uint8_t {
    DefaultBow = 0,
    Classic = 1
};

enum class BarkRoute : std::uint8_t {
    Invalid = 0,
    Bow = 1,
    ClassicA = 2,
    ClassicAA = 3,
    Babylonian = 4
};

enum class NoseStandard : std::uint8_t {
    WarmDry = 1,
    ColdWet = 2,
    None = 3
};

struct CharacterProfile {
    CharacterId char_id{CharacterId::None};
    Lineage lineage{Lineage::CraftedPrimary};
    NoseStandard nose_standard{NoseStandard::WarmDry};
    double main_yip_gain{0.0};
    double petting_gain{0.0};
    double gallop_step_ms{0.0};
    double echo_delay_1_ms{0.0};
    double echo_delay_2_ms{0.0};
    double bow_pitch_scale{0.0};
    double tail_angle_deg{0.0};
    bool head_locked_to_poodle{false};
    bool uses_crafted_jump{false};
    bool uses_elegant_gallop{false};
    bool uses_16_unit_step{false};
    bool is_babylonian{false};
    bool allows_bow_bark{false};
    BarkRoute classic_bark_route{BarkRoute::Invalid};
};

struct BarkResolution {
    bool ok{false};
    BarkRoute route{BarkRoute::Invalid};
    double pitch_scale{0.0};
    double echo_delay_1_ms{0.0};
    double echo_delay_2_ms{0.0};
    bool babylonian_isolated{false};
};

struct RegistryAuditReport {
    bool all_invariants_valid{false};
    int crafted_count{0};
    int classic_count{0};
    int babylonian_count{0};
    std::uint64_t scientific_checksum{0u};
};

class ZeroFallbackRegistry {
public:
    [[nodiscard]] static std::optional<CharacterProfile> lookup(CharacterId id) noexcept;
    [[nodiscard]] static BarkResolution resolve_bark(CharacterId id, BarkPreference pref) noexcept;
    [[nodiscard]] static bool can_use_crafted_jump(CharacterId id) noexcept;
    [[nodiscard]] static bool can_use_elegant_gallop(CharacterId id) noexcept;
    [[nodiscard]] static bool validate_sky_ramp_width(double width_feet) noexcept;
    [[nodiscard]] static bool validate_abigay_yip_gain(double gain) noexcept;
    [[nodiscard]] static bool validate_petting_gain(CharacterId id, double gain) noexcept;
    [[nodiscard]] static std::uint64_t checksum(const CharacterProfile& profile) noexcept;
    [[nodiscard]] static RegistryAuditReport audit_all() noexcept;
};

}  // namespace pra::ai::registry

#endif  // PRA_AI_REG_ZERO_FALLBACK_HPP

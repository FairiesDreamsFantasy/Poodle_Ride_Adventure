// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (C++20 Header)

#ifndef PRA_AI_ADS_HPP
#define PRA_AI_ADS_HPP

#include <cstdint>
#include <utility>

namespace pra::ai::ads {

enum class AdSessionState : std::uint8_t {
    Idle = 0,
    LockedPlay = 1,
    Skippable = 2,
    Completed = 3
};

enum class AdTriggerKind : std::uint8_t {
    None = 0,
    InitialRide = 1,
    Level8Step = 2,
    ReviveZone13 = 3
};

struct Rgb8 {
    std::uint8_t r{0};
    std::uint8_t g{0};
    std::uint8_t b{0};
};

class AdsCadenceController {
public:
    static constexpr std::uint32_t kLevelInterval = 8U;
    static constexpr double kSkipUnlockSec = 30.0;
    static constexpr double kAutoContinueSec = 120.0;
    static constexpr std::uint32_t kReviveZoneId = 13U;
    static constexpr double kWcagAaRatio = 4.5;

    [[nodiscard]] static bool should_trigger_level_break(std::uint32_t from_level, std::uint32_t to_level) noexcept;
    [[nodiscard]] bool can_revive_zone13(std::uint32_t zone_id, std::uint32_t max_revives = 1U) const noexcept;

    bool begin(AdTriggerKind trigger) noexcept;
    bool tick(double dt_sec) noexcept;
    bool request_skip() noexcept;

    [[nodiscard]] double seconds_until_skip() const noexcept;
    [[nodiscard]] double seconds_until_auto() const noexcept;

    [[nodiscard]] static double relative_luminance(Rgb8 c) noexcept;
    [[nodiscard]] static double contrast_ratio(Rgb8 a, Rgb8 b) noexcept;
    [[nodiscard]] static std::pair<Rgb8, double> choose_accessible_ink(Rgb8 bg) noexcept;

    [[nodiscard]] AdSessionState state() const noexcept { return state_; }
    [[nodiscard]] bool gameplay_audio_muted() const noexcept { return gameplay_audio_muted_; }
    [[nodiscard]] std::uint32_t completed_count() const noexcept { return completed_count_; }
    [[nodiscard]] std::uint32_t skipped_count() const noexcept { return skipped_count_; }

private:
    AdSessionState state_{AdSessionState::Idle};
    AdTriggerKind trigger_{AdTriggerKind::None};
    double elapsed_sec_{0.0};
    bool skip_unlocked_{false};
    bool gameplay_audio_muted_{false};
    std::uint32_t completed_count_{0};
    std::uint32_t skipped_count_{0};
    std::uint32_t revive_z13_uses_{0};
};

} // namespace pra::ai::ads

#endif // PRA_AI_ADS_HPP

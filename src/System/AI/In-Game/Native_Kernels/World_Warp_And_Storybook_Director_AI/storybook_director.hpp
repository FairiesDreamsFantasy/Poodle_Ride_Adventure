// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (C++20 Header)

#ifndef PRA_AI_STORY_HPP
#define PRA_AI_STORY_HPP

#include <cstdint>
#include <optional>
#include <vector>

namespace pra::ai::storybook {

enum class WorldZone : std::uint8_t {
    RastaManorL0 = 0,
    WandasWarpHouse = 1,
    StoryBookDecisionZone = 2,
    StoryBookCourse = 3,
    PorterManor = 4,
    SkyRampFoyer = 5,
    DynamicArena = 6
};

enum class PoodleId : std::uint8_t {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicA = 4,
    ClassicAA = 5
};

enum class StorybookTheme : std::uint8_t {
    White = 0,
    Cream = 1,
    Night = 2
};

struct WarpEdge {
    std::uint32_t from_node{0};
    std::uint32_t to_node{0};
    bool unlocked{true};
};

class StorybookDirector {
public:
    static constexpr double kSkyRampWidthFt = 19.5;
    static constexpr std::uint32_t kNightStartHour = 16U;
    static constexpr std::uint32_t kNightEndHour = 3U;

    explicit StorybookDirector(PoodleId initial_poodle = PoodleId::Abigay) noexcept;

    [[nodiscard]] bool verify_level_zero_start() const noexcept;
    [[nodiscard]] static bool validate_sky_ramp_width(double width_ft) noexcept;

    void transition_to(WorldZone target_zone) noexcept;

    [[nodiscard]] static bool is_night_wellness_hour(std::uint32_t hour_24) noexcept;
    [[nodiscard]] static StorybookTheme resolve_theme(StorybookTheme preferred,
                                                      std::uint32_t hour_24,
                                                      bool respect_wellness_auto = true) noexcept;

    [[nodiscard]] WorldZone current_zone() const noexcept { return current_zone_; }
    [[nodiscard]] PoodleId active_poodle() const noexcept { return active_poodle_; }
    [[nodiscard]] bool has_saved_poodle() const noexcept { return saved_pre_course_.has_value(); }
    [[nodiscard]] std::uint32_t transition_count() const noexcept { return transition_count_; }

private:
    WorldZone current_zone_{WorldZone::RastaManorL0};
    PoodleId active_poodle_;
    std::optional<PoodleId> saved_pre_course_{};
    std::uint32_t transition_count_{0};
    bool level_zero_verified_{true};
};

class WarpReachabilityGraph {
public:
    explicit WarpReachabilityGraph(std::uint32_t node_count) noexcept;
    bool add_edge(std::uint32_t from_node, std::uint32_t to_node, bool unlocked = true);
    [[nodiscard]] int shortest_hops(std::uint32_t src, std::uint32_t dst) const;

private:
    std::uint32_t node_count_;
    std::vector<WarpEdge> edges_;
};

} // namespace pra::ai::storybook

#endif // PRA_AI_STORY_HPP

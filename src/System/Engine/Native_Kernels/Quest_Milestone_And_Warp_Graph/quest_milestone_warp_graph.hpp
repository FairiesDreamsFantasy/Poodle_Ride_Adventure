// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_HPP
#define PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <span>

namespace pra::engine::warp_graph {

inline constexpr std::uint32_t kAreaCount = 12u;
inline constexpr std::uint32_t kDymondPoodleId = 2u;

enum class AreaId : std::uint32_t {
    RastaManorFoyer = 0,
    DishwasherRoom = 1,
    TeaRoom = 2,
    LobbyElevator = 3,
    SkyRamp = 4,
    PorterManorFoyer = 5,
    RuggedPlayField = 6,
    SimulatedGarden = 7,
    WandasWarpHouse = 8,
    StoryBookDecisionZone = 9,
    StoryBookCourse = 10,
    UpperTapestryGallery = 11
};

struct StorybookRideState {
    AreaId current_area{AreaId::RastaManorFoyer};
    std::uint32_t active_poodle_id{0u};
    std::uint32_t saved_return_poodle_id{0u};
    bool auto_switched_to_dymond{false};
};

struct WarpPath {
    bool reachable{false};
    std::uint32_t hop_count{0u};
    std::array<std::uint32_t, kAreaCount> nodes{};
};

struct MilestoneRule {
    std::uint8_t bit{0u};
    std::uint64_t required_mask{0ull};
    std::uint32_t reward_coins{0u};
};

struct MilestoneSummary {
    std::uint32_t completed_count{0u};
    std::uint32_t unlockable_count{0u};
    std::uint64_t unlockable_mask{0ull};
    double completion_ratio{0.0};
};

[[nodiscard]] constexpr AreaId official_start_area() noexcept {
    return AreaId::RastaManorFoyer;
}

[[nodiscard]] std::uint16_t adjacency_mask(AreaId area) noexcept;
[[nodiscard]] bool has_edge(AreaId from, AreaId to) noexcept;
[[nodiscard]] WarpPath shortest_path(
    AreaId start,
    AreaId goal,
    std::uint64_t unlocked_mask
) noexcept;
[[nodiscard]] StorybookRideState apply_transition(
    StorybookRideState state,
    AreaId target_area
) noexcept;
[[nodiscard]] MilestoneSummary evaluate_milestones(
    std::uint64_t completed_mask,
    std::span<const MilestoneRule> rules
) noexcept;

} // namespace pra::engine::warp_graph

#endif // PRA_ENGINE_QUEST_MILESTONE_WARP_GRAPH_HPP

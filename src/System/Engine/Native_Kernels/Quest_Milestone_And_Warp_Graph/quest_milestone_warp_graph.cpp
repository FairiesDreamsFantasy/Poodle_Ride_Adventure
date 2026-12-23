// SPDX-License-Identifier: GPL-3.0-or-later
#include "quest_milestone_warp_graph.hpp"

namespace pra::engine::warp_graph {

namespace {
[[nodiscard]] constexpr std::uint16_t area_bit(AreaId id) noexcept {
    return static_cast<std::uint16_t>(1u << static_cast<std::uint32_t>(id));
}
} // namespace

std::uint16_t adjacency_mask(AreaId area) noexcept {
    switch (area) {
        case AreaId::RastaManorFoyer:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::DishwasherRoom) |
                area_bit(AreaId::TeaRoom) |
                area_bit(AreaId::LobbyElevator) |
                area_bit(AreaId::SkyRamp) |
                area_bit(AreaId::PorterManorFoyer)
            );
        case AreaId::DishwasherRoom:
            return area_bit(AreaId::RastaManorFoyer);
        case AreaId::TeaRoom:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::RastaManorFoyer) |
                area_bit(AreaId::SimulatedGarden)
            );
        case AreaId::LobbyElevator:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::RastaManorFoyer) |
                area_bit(AreaId::UpperTapestryGallery)
            );
        case AreaId::SkyRamp:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::RastaManorFoyer) |
                area_bit(AreaId::WandasWarpHouse)
            );
        case AreaId::PorterManorFoyer:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::RastaManorFoyer) |
                area_bit(AreaId::RuggedPlayField) |
                area_bit(AreaId::SimulatedGarden)
            );
        case AreaId::RuggedPlayField:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::PorterManorFoyer) |
                area_bit(AreaId::SimulatedGarden)
            );
        case AreaId::SimulatedGarden:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::PorterManorFoyer) |
                area_bit(AreaId::RuggedPlayField) |
                area_bit(AreaId::TeaRoom)
            );
        case AreaId::WandasWarpHouse:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::SkyRamp) |
                area_bit(AreaId::StoryBookDecisionZone)
            );
        case AreaId::StoryBookDecisionZone:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::WandasWarpHouse) |
                area_bit(AreaId::StoryBookCourse)
            );
        case AreaId::StoryBookCourse:
            return static_cast<std::uint16_t>(
                area_bit(AreaId::StoryBookDecisionZone) |
                area_bit(AreaId::WandasWarpHouse)
            );
        case AreaId::UpperTapestryGallery:
            return area_bit(AreaId::LobbyElevator);
        default:
            return 0u;
    }
}

bool has_edge(AreaId from, AreaId to) noexcept {
    const auto f = static_cast<std::uint32_t>(from);
    const auto t = static_cast<std::uint32_t>(to);
    if (f >= kAreaCount || t >= kAreaCount) {
        return false;
    }
    return (adjacency_mask(from) & area_bit(to)) != 0u;
}

WarpPath shortest_path(AreaId start, AreaId goal, std::uint64_t unlocked_mask) noexcept {
    WarpPath out{};
    const auto s = static_cast<std::uint32_t>(start);
    const auto g = static_cast<std::uint32_t>(goal);
    if (s >= kAreaCount || g >= kAreaCount) {
        return out;
    }

    const std::uint64_t mask = unlocked_mask | 1ull;
    if (((mask >> s) & 1ull) == 0ull || ((mask >> g) & 1ull) == 0ull) {
        return out;
    }
    if (s == g) {
        out.reachable = true;
        out.hop_count = 0u;
        out.nodes[0] = s;
        return out;
    }

    std::array<std::uint32_t, kAreaCount> queue{};
    std::array<int, kAreaCount> parent{};
    parent.fill(-1);
    std::array<bool, kAreaCount> visited{};

    std::uint32_t head = 0u;
    std::uint32_t tail = 0u;
    queue[tail++] = s;
    visited[s] = true;

    bool found = false;
    while (head < tail) {
        const std::uint32_t u = queue[head++];
        if (u == g) {
            found = true;
            break;
        }
        const std::uint16_t adj = adjacency_mask(static_cast<AreaId>(u));
        for (std::uint32_t v = 0; v < kAreaCount; ++v) {
            if (((adj >> v) & 1u) != 0u && !visited[v] && (((mask >> v) & 1ull) != 0ull)) {
                visited[v] = true;
                parent[v] = static_cast<int>(u);
                queue[tail++] = v;
            }
        }
    }

    if (!found) {
        return out;
    }

    std::array<std::uint32_t, kAreaCount> rev{};
    std::uint32_t count = 0u;
    int cur = static_cast<int>(g);
    while (cur >= 0 && count < kAreaCount) {
        rev[count++] = static_cast<std::uint32_t>(cur);
        cur = parent[static_cast<std::size_t>(cur)];
    }
    for (std::uint32_t i = 0; i < count; ++i) {
        out.nodes[i] = rev[count - 1u - i];
    }
    out.reachable = true;
    out.hop_count = count > 0u ? (count - 1u) : 0u;
    return out;
}

StorybookRideState apply_transition(StorybookRideState state, AreaId target_area) noexcept {
    const AreaId prev = state.current_area;
    state.current_area = target_area;

    if (target_area == AreaId::StoryBookDecisionZone) {
        return state;
    }

    if (prev == AreaId::StoryBookDecisionZone && target_area == AreaId::StoryBookCourse) {
        if (!state.auto_switched_to_dymond) {
            state.saved_return_poodle_id = state.active_poodle_id;
            state.auto_switched_to_dymond = true;
        }
        state.active_poodle_id = kDymondPoodleId;
        return state;
    }

    if ((prev == AreaId::StoryBookCourse || prev == AreaId::StoryBookDecisionZone)
        && target_area == AreaId::WandasWarpHouse) {
        if (state.auto_switched_to_dymond) {
            state.active_poodle_id = state.saved_return_poodle_id;
            state.auto_switched_to_dymond = false;
        }
        return state;
    }

    return state;
}

MilestoneSummary evaluate_milestones(
    std::uint64_t completed_mask,
    std::span<const MilestoneRule> rules
) noexcept {
    MilestoneSummary sum{};
    if (rules.empty()) {
        return sum;
    }
    for (const MilestoneRule& r : rules) {
        if (r.bit >= 64u) {
            continue;
        }
        const std::uint64_t bit_mask = 1ull << r.bit;
        if ((completed_mask & bit_mask) != 0ull) {
            sum.completed_count += 1u;
        } else if ((completed_mask & r.required_mask) == r.required_mask) {
            sum.unlockable_count += 1u;
            sum.unlockable_mask |= bit_mask;
        }
    }
    sum.completion_ratio = static_cast<double>(sum.completed_count) / static_cast<double>(rules.size());
    return sum;
}

} // namespace pra::engine::warp_graph

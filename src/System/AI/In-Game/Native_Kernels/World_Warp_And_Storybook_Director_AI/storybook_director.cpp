// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (C++20 Implementation)

#include "storybook_director.hpp"

#include <cmath>
#include <queue>

namespace pra::ai::storybook {

StorybookDirector::StorybookDirector(PoodleId initial_poodle) noexcept
    : current_zone_(WorldZone::RastaManorL0),
      active_poodle_(initial_poodle),
      saved_pre_course_(std::nullopt),
      transition_count_(0),
      level_zero_verified_(true) {}

bool StorybookDirector::verify_level_zero_start() const noexcept {
    if (transition_count_ == 0U) {
        return current_zone_ == WorldZone::RastaManorL0;
    }
    return level_zero_verified_;
}

bool StorybookDirector::validate_sky_ramp_width(double width_ft) noexcept {
    return std::fabs(width_ft - kSkyRampWidthFt) <= 1e-6;
}

void StorybookDirector::transition_to(WorldZone target_zone) noexcept {
    const WorldZone prev = current_zone_;

    if (target_zone == WorldZone::StoryBookDecisionZone) {
        current_zone_ = target_zone;
    } else if (target_zone == WorldZone::StoryBookCourse) {
        if (!saved_pre_course_.has_value()) {
            saved_pre_course_ = active_poodle_;
        }
        active_poodle_ = PoodleId::Dymond;
        current_zone_ = target_zone;
    } else if (target_zone == WorldZone::WandasWarpHouse &&
               (prev == WorldZone::StoryBookCourse || prev == WorldZone::StoryBookDecisionZone)) {
        if (saved_pre_course_.has_value()) {
            active_poodle_ = *saved_pre_course_;
            saved_pre_course_.reset();
        }
        current_zone_ = target_zone;
    } else {
        current_zone_ = target_zone;
    }

    transition_count_ += 1U;
}

bool StorybookDirector::is_night_wellness_hour(std::uint32_t hour_24) noexcept {
    const std::uint32_t h = hour_24 % 24U;
    return (h >= kNightStartHour) || (h <= kNightEndHour);
}

StorybookTheme StorybookDirector::resolve_theme(StorybookTheme preferred,
                                                std::uint32_t hour_24,
                                                bool respect_wellness_auto) noexcept {
    if (respect_wellness_auto && is_night_wellness_hour(hour_24)) {
        return StorybookTheme::Night;
    }
    return preferred;
}

WarpReachabilityGraph::WarpReachabilityGraph(std::uint32_t node_count) noexcept
    : node_count_(node_count) {}

bool WarpReachabilityGraph::add_edge(std::uint32_t from_node, std::uint32_t to_node, bool unlocked) {
    if (from_node >= node_count_ || to_node >= node_count_) {
        return false;
    }
    edges_.push_back(WarpEdge{from_node, to_node, unlocked});
    return true;
}

int WarpReachabilityGraph::shortest_hops(std::uint32_t src, std::uint32_t dst) const {
    if (src >= node_count_ || dst >= node_count_) {
        return -1;
    }
    if (src == dst) {
        return 0;
    }

    std::vector<int> dist(node_count_, -1);
    std::queue<std::uint32_t> q;
    dist[src] = 0;
    q.push(src);

    while (!q.empty()) {
        const std::uint32_t u = q.front();
        q.pop();
        for (const auto& e : edges_) {
            if (e.unlocked && e.from_node == u && dist[e.to_node] < 0) {
                dist[e.to_node] = dist[u] + 1;
                if (e.to_node == dst) {
                    return dist[e.to_node];
                }
                q.push(e.to_node);
            }
        }
    }
    return -1;
}

} // namespace pra::ai::storybook

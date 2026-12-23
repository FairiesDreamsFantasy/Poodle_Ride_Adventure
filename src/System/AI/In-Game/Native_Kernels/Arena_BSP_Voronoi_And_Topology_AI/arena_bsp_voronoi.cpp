// SPDX-License-Identifier: GPL-3.0-or-later
#include "arena_bsp_voronoi.hpp"

#include <algorithm>
#include <array>
#include <cctype>
#include <cmath>

namespace pra::ai::arena_topology {

namespace {

[[nodiscard]] double rand_unit(std::uint64_t& rng) noexcept {
    return static_cast<double>(xorshift64(rng) >> 11) / 9007199254740992.0;
}

void split_recursive(
    Rect2D rect,
    double min_room_ft,
    std::uint32_t depth,
    std::uint64_t& rng,
    BspPlan& plan
) {
    if (plan.rooms.size() >= kMaxRooms) return;
    const bool can_x = rect.w >= min_room_ft * 2.2;
    const bool can_y = rect.h >= min_room_ft * 2.2;

    if (depth == 0 || (!can_x && !can_y) || plan.rooms.size() + 1 >= kMaxRooms) {
        const double pad = min_room_ft * 0.08;
        Rect2D room{rect.x + pad, rect.y + pad, rect.w - pad * 2.0, rect.h - pad * 2.0};
        if (room.w > 2.0 && room.h > 2.0) {
            plan.rooms.push_back(room);
            plan.total_room_area_ft2 += room.w * room.h;
        }
        return;
    }

    const bool split_v = (can_x && can_y)
        ? (rect.w > rect.h * 1.15 ? true : (rect.h > rect.w * 1.15 ? false : (rand_unit(rng) < 0.5)))
        : can_x;

    const double frac = 0.35 + rand_unit(rng) * 0.30;
    if (split_v) {
        const double cut = std::clamp(rect.w * frac, min_room_ft, rect.w - min_room_ft);
        split_recursive(Rect2D{rect.x, rect.y, cut, rect.h}, min_room_ft, depth - 1, rng, plan);
        split_recursive(Rect2D{rect.x + cut, rect.y, rect.w - cut, rect.h}, min_room_ft, depth - 1, rng, plan);
    } else {
        const double cut = std::clamp(rect.h * frac, min_room_ft, rect.h - min_room_ft);
        split_recursive(Rect2D{rect.x, rect.y, rect.w, cut}, min_room_ft, depth - 1, rng, plan);
        split_recursive(Rect2D{rect.x, rect.y + cut, rect.w, rect.h - cut}, min_room_ft, depth - 1, rng, plan);
    }
}

[[nodiscard]] bool contains_ci(std::string_view hay, std::string_view needle) noexcept {
    if (needle.empty() || needle.size() > hay.size()) return false;
    for (std::size_t i = 0; i + needle.size() <= hay.size(); ++i) {
        bool ok = true;
        for (std::size_t j = 0; j < needle.size(); ++j) {
            if (std::tolower(static_cast<unsigned char>(hay[i + j])) !=
                std::tolower(static_cast<unsigned char>(needle[j]))) {
                ok = false;
                break;
            }
        }
        if (ok) return true;
    }
    return false;
}

} // namespace

std::uint64_t xorshift64(std::uint64_t& state) noexcept {
    std::uint64_t x = state != 0ull ? state : 0x2545F4914F6CDD1Dull;
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    state = x;
    return x * 2685821657736338717ull;
}

BspPlan generate_bsp(
    double arena_w_ft,
    double arena_h_ft,
    double min_room_ft,
    std::uint32_t max_depth,
    std::uint64_t seed
) {
    BspPlan plan{};
    if (!std::isfinite(arena_w_ft) || !std::isfinite(arena_h_ft) || arena_w_ft <= 0.0 || arena_h_ft <= 0.0) {
        return plan;
    }
    const double min_r = (std::isfinite(min_room_ft) && min_room_ft >= 8.0) ? min_room_ft : 24.0;
    std::uint64_t rng = seed != 0ull ? seed : 0x517CC1B727220A95ull;
    split_recursive(Rect2D{0.0, 0.0, arena_w_ft, arena_h_ft}, min_r, std::min(max_depth, 5u), rng, plan);
    plan.coverage_ratio = plan.total_room_area_ft2 / (arena_w_ft * arena_h_ft);
    return plan;
}

std::uint32_t lloyd_voronoi(
    std::span<Point2D> seeds,
    double arena_w_ft,
    double arena_h_ft,
    std::uint32_t grid_res,
    std::uint32_t iterations
) noexcept {
    if (seeds.empty() || seeds.size() > kMaxSeeds) return 0;
    if (!std::isfinite(arena_w_ft) || !std::isfinite(arena_h_ft) || arena_w_ft <= 0.0 || arena_h_ft <= 0.0) return 0;

    const std::uint32_t res = std::clamp(grid_res, 8u, 48u);
    const std::uint32_t iters = std::min(iterations, 16u);
    std::array<double, kMaxSeeds> sx{};
    std::array<double, kMaxSeeds> sy{};
    std::array<std::uint32_t, kMaxSeeds> cnt{};

    for (std::uint32_t it = 0; it < iters; ++it) {
        sx.fill(0.0);
        sy.fill(0.0);
        cnt.fill(0u);
        for (std::uint32_t gy = 0; gy < res; ++gy) {
            const double py = (static_cast<double>(gy) + 0.5) * arena_h_ft / static_cast<double>(res);
            for (std::uint32_t gx = 0; gx < res; ++gx) {
                const double px = (static_cast<double>(gx) + 0.5) * arena_w_ft / static_cast<double>(res);
                std::size_t best = 0;
                double best_d2 = 1e300;
                for (std::size_t s = 0; s < seeds.size(); ++s) {
                    const double dx = px - seeds[s].x;
                    const double dy = py - seeds[s].y;
                    const double d2 = dx * dx + dy * dy;
                    if (d2 < best_d2) {
                        best_d2 = d2;
                        best = s;
                    }
                }
                sx[best] += px;
                sy[best] += py;
                ++cnt[best];
            }
        }
        for (std::size_t s = 0; s < seeds.size(); ++s) {
            if (cnt[s] > 0) {
                seeds[s].x = sx[s] / static_cast<double>(cnt[s]);
                seeds[s].y = sy[s] / static_cast<double>(cnt[s]);
            }
        }
    }
    return iters;
}

TopologyAudit audit_topology(
    TopologyMode mode,
    double corridor_width_ft,
    double ceiling_height_ft,
    double river_start_y_ft,
    double river_end_y_ft,
    double bridge_start_y_ft,
    double bridge_end_y_ft
) noexcept {
    TopologyAudit a{};
    a.path_width_ok = std::isfinite(corridor_width_ft) && corridor_width_ft >= kMinPathWidthFt;
    if (mode == TopologyMode::TunnelPath) {
        a.arch_clearance_ok = std::isfinite(ceiling_height_ft) && ceiling_height_ft >= kMinArchClearanceFt;
    }
    if (mode == TopologyMode::BridgeConnector || mode == TopologyMode::DualHybrid) {
        if (std::isfinite(river_start_y_ft) && std::isfinite(river_end_y_ft)
            && std::isfinite(bridge_start_y_ft) && std::isfinite(bridge_end_y_ft)
            && river_end_y_ft > river_start_y_ft) {
            a.bridge_length_ft = bridge_end_y_ft - bridge_start_y_ft;
            a.bridge_span_ok = bridge_start_y_ft <= river_start_y_ft
                && bridge_end_y_ft >= river_end_y_ft
                && a.bridge_length_ft > 0.0;
        } else {
            a.bridge_span_ok = false;
        }
    }
    a.valid = a.path_width_ok && a.bridge_span_ok && a.arch_clearance_ok;
    return a;
}

bool inspiration_country_allowed(std::string_view country_name) noexcept {
    if (country_name.empty()) return false;
    constexpr std::array<std::string_view, 6> kBlocked{
        "iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia"
    };
    for (std::string_view b : kBlocked) {
        if (contains_ci(country_name, b)) return false;
    }
    return true;
}

} // namespace pra::ai::arena_topology

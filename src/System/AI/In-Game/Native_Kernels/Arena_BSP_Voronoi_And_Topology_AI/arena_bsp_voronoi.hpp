// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_AI_ARENA_BSP_VORONOI_HPP
#define PRA_AI_ARENA_BSP_VORONOI_HPP

#include <cstddef>
#include <cstdint>
#include <span>
#include <string_view>
#include <vector>

namespace pra::ai::arena_topology {

inline constexpr std::size_t kMaxRooms = 32;
inline constexpr std::size_t kMaxSeeds = 24;
inline constexpr double kMinPathWidthFt = 12.0;
inline constexpr double kMinArchClearanceFt = 14.0;

enum class TopologyMode : std::uint8_t {
    Path = 0,
    Exploratory = 1,
    DualHybrid = 2,
    TunnelPath = 3,
    BridgeConnector = 4,
    TerracedSanctuary = 5
};

struct Rect2D {
    double x{0.0};
    double y{0.0};
    double w{0.0};
    double h{0.0};
};

struct Point2D {
    double x{0.0};
    double y{0.0};
};

struct BspPlan {
    std::vector<Rect2D> rooms{};
    double total_room_area_ft2{0.0};
    double coverage_ratio{0.0};
};

struct TopologyAudit {
    bool valid{false};
    bool path_width_ok{false};
    bool bridge_span_ok{true};
    bool arch_clearance_ok{true};
    double bridge_length_ft{0.0};
};

[[nodiscard]] std::uint64_t xorshift64(std::uint64_t& state) noexcept;
[[nodiscard]] BspPlan generate_bsp(
    double arena_w_ft,
    double arena_h_ft,
    double min_room_ft,
    std::uint32_t max_depth,
    std::uint64_t seed
);
std::uint32_t lloyd_voronoi(
    std::span<Point2D> seeds,
    double arena_w_ft,
    double arena_h_ft,
    std::uint32_t grid_res,
    std::uint32_t iterations
) noexcept;
[[nodiscard]] TopologyAudit audit_topology(
    TopologyMode mode,
    double corridor_width_ft,
    double ceiling_height_ft,
    double river_start_y_ft,
    double river_end_y_ft,
    double bridge_start_y_ft,
    double bridge_end_y_ft
) noexcept;
[[nodiscard]] bool inspiration_country_allowed(std::string_view country_name) noexcept;

} // namespace pra::ai::arena_topology

#endif // PRA_AI_ARENA_BSP_VORONOI_HPP

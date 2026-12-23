/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file navigation_pathfinding.hpp
 * @brief C++20 typed navigation mesh, A* solver, and steering controller.
 */

#ifndef PRA_ENGINE_NAVIGATION_PATHFINDING_HPP
#define PRA_ENGINE_NAVIGATION_PATHFINDING_HPP

#include <cstdint>
#include <vector>
#include "navigation_pathfinding.h"

namespace pra::engine::nav {

enum class CellType : std::uint8_t {
    Walkable = PRA_NAV_CELL_WALKABLE,
    Blocked  = PRA_NAV_CELL_BLOCKED,
    SlowMud  = PRA_NAV_CELL_SLOW_MUD,
    Doorway  = PRA_NAV_CELL_DOORWAY
};

struct Waypoint {
    double x_ft{0.0};
    double y_ft{0.0};
    std::int32_t cell_x{0};
    std::int32_t cell_y{0};
};

struct SearchMetrics {
    bool found{false};
    std::int32_t nodes_expanded{0};
    double total_cost{0.0};
    double world_length_ft{0.0};
};

class NavMesh2D {
public:
    NavMesh2D(std::int32_t width,
              std::int32_t height,
              double cell_size_ft = 4.0,
              double origin_x_ft = 0.0,
              double origin_y_ft = 0.0);

    bool set_cell(std::int32_t x, std::int32_t y, CellType type) noexcept;
    CellType get_cell(std::int32_t x, std::int32_t y) const noexcept;
    void mark_obstacle_rect(std::int32_t x0, std::int32_t y0,
                            std::int32_t x1, std::int32_t y1,
                            CellType type = CellType::Blocked) noexcept;

    bool has_line_of_sight(std::int32_t x0, std::int32_t y0,
                           std::int32_t x1, std::int32_t y1) const noexcept;

    std::vector<Waypoint> find_path(double start_x_ft, double start_y_ft,
                                    double goal_x_ft, double goal_y_ft,
                                    bool smooth = true,
                                    double heuristic_weight = 1.0,
                                    SearchMetrics *out_metrics = nullptr);

    const PraNavGrid &raw_grid() const noexcept { return grid_; }

private:
    PraNavGrid grid_{};
    PraNavWorkspace workspace_{};
};

class SteeringAgent2D {
public:
    explicit SteeringAgent2D(const PraNavAgent &initial) noexcept;

    PraNavSteeringOutput compute_arrive(double target_x, double target_y) const noexcept;
    PraNavSteeringOutput compute_seek(double target_x, double target_y) const noexcept;
    PraNavSteeringOutput compute_flee(double threat_x, double threat_y, double panic_radius_ft) const noexcept;
    PraNavSteeringOutput compute_avoid(double obs_x, double obs_y, double obs_radius_ft, double lookahead_ft) const noexcept;

    void step(double ax, double ay, double dt_sec) noexcept;
    const PraNavAgent &state() const noexcept { return agent_; }

private:
    PraNavAgent agent_{};
};

} // namespace pra::engine::nav

#endif /* PRA_ENGINE_NAVIGATION_PATHFINDING_HPP */

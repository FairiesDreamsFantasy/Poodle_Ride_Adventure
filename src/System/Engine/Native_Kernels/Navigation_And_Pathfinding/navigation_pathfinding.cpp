/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file navigation_pathfinding.cpp
 * @brief C++20 implementation wrapping the deterministic C11 A* & steering engine.
 */

#include "navigation_pathfinding.hpp"
#include <algorithm>
#include <cmath>

namespace pra::engine::nav {

NavMesh2D::NavMesh2D(std::int32_t width,
                     std::int32_t height,
                     double cell_size_ft,
                     double origin_x_ft,
                     double origin_y_ft) {
    std::int32_t clamped_w = std::clamp(width, 1, PRA_NAV_MAX_WIDTH);
    std::int32_t clamped_h = std::clamp(height, 1, PRA_NAV_MAX_HEIGHT);
    double safe_cell = (cell_size_ft > 1.0e-6) ? cell_size_ft : 1.0;
    pra_nav_grid_init(&grid_, clamped_w, clamped_h, safe_cell, origin_x_ft, origin_y_ft);
}

bool NavMesh2D::set_cell(std::int32_t x, std::int32_t y, CellType type) noexcept {
    return pra_nav_grid_set_cell(&grid_, x, y, static_cast<std::uint8_t>(type)) == PRA_NAV_ERR_OK;
}

CellType NavMesh2D::get_cell(std::int32_t x, std::int32_t y) const noexcept {
    return static_cast<CellType>(pra_nav_grid_get_cell(&grid_, x, y));
}

void NavMesh2D::mark_obstacle_rect(std::int32_t x0, std::int32_t y0,
                                   std::int32_t x1, std::int32_t y1,
                                   CellType type) noexcept {
    pra_nav_grid_set_rect(&grid_, x0, y0, x1, y1, static_cast<std::uint8_t>(type));
}

bool NavMesh2D::has_line_of_sight(std::int32_t x0, std::int32_t y0,
                                  std::int32_t x1, std::int32_t y1) const noexcept {
    return pra_nav_has_line_of_sight(&grid_, x0, y0, x1, y1) != 0;
}

std::vector<Waypoint> NavMesh2D::find_path(double start_x_ft, double start_y_ft,
                                           double goal_x_ft, double goal_y_ft,
                                           bool smooth,
                                           double heuristic_weight,
                                           SearchMetrics *out_metrics) {
    std::vector<Waypoint> result;
    PraNavCoord s_coord{};
    PraNavCoord g_coord{};
    if (pra_nav_world_to_cell(&grid_, start_x_ft, start_y_ft, &s_coord) != PRA_NAV_ERR_OK ||
        pra_nav_world_to_cell(&grid_, goal_x_ft, goal_y_ft, &g_coord) != PRA_NAV_ERR_OK) {
        if (out_metrics) {
            *out_metrics = SearchMetrics{};
        }
        return result;
    }

    PraNavPathResult raw{};
    int32_t rc = pra_nav_astar_find(&grid_, &workspace_, s_coord, g_coord, heuristic_weight, &raw);
    if (rc != PRA_NAV_ERR_OK) {
        if (out_metrics) {
            out_metrics->found = false;
            out_metrics->nodes_expanded = raw.nodes_expanded;
            out_metrics->total_cost = 0.0;
            out_metrics->world_length_ft = 0.0;
        }
        return result;
    }

    PraNavPathResult final_path = raw;
    if (smooth) {
        PraNavPathResult smoothed{};
        if (pra_nav_smooth_path(&grid_, &raw, &smoothed) == PRA_NAV_ERR_OK) {
            final_path = smoothed;
        }
    }

    result.reserve(static_cast<std::size_t>(final_path.length));
    for (std::int32_t i = 0; i < final_path.length; ++i) {
        PraNavPoint2D wp{};
        pra_nav_cell_to_world(&grid_, final_path.coords[i].x, final_path.coords[i].y, &wp);
        result.push_back(Waypoint{wp.x, wp.y, final_path.coords[i].x, final_path.coords[i].y});
    }

    if (out_metrics) {
        out_metrics->found = true;
        out_metrics->nodes_expanded = final_path.nodes_expanded;
        out_metrics->total_cost = final_path.total_cost;
        out_metrics->world_length_ft = pra_nav_path_length_ft(&grid_, &final_path);
    }
    return result;
}

SteeringAgent2D::SteeringAgent2D(const PraNavAgent &initial) noexcept
    : agent_(initial) {}

PraNavSteeringOutput SteeringAgent2D::compute_arrive(double target_x, double target_y) const noexcept {
    PraNavSteeringOutput out{};
    pra_nav_steer_arrive(&agent_, target_x, target_y, &out);
    return out;
}

PraNavSteeringOutput SteeringAgent2D::compute_seek(double target_x, double target_y) const noexcept {
    PraNavSteeringOutput out{};
    pra_nav_steer_seek(&agent_, target_x, target_y, &out);
    return out;
}

PraNavSteeringOutput SteeringAgent2D::compute_flee(double threat_x, double threat_y, double panic_radius_ft) const noexcept {
    PraNavSteeringOutput out{};
    pra_nav_steer_flee(&agent_, threat_x, threat_y, panic_radius_ft, &out);
    return out;
}

PraNavSteeringOutput SteeringAgent2D::compute_avoid(double obs_x, double obs_y, double obs_radius_ft, double lookahead_ft) const noexcept {
    PraNavSteeringOutput out{};
    pra_nav_steer_avoid_circle(&agent_, obs_x, obs_y, obs_radius_ft, lookahead_ft, &out);
    return out;
}

void SteeringAgent2D::step(double ax, double ay, double dt_sec) noexcept {
    pra_nav_agent_integrate(&agent_, ax, ay, dt_sec);
}

} // namespace pra::engine::nav

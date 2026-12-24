/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (C++20)
 */
#include "pra_ai_nav_astar.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <limits>
#include <queue>

namespace pra::ai::nav {

namespace {
constexpr double kSqrt2 = 1.41421356237309504880;
constexpr double kPi = 3.14159265358979323846;

struct OpenEntry {
    int idx;
    double f_score;
    bool operator>(const OpenEntry& other) const noexcept {
        return f_score > other.f_score;
    }
};
}  // namespace

NavGridPlanner::NavGridPlanner(int width, int height)
    : width_(std::max(1, width)),
      height_(std::max(1, height)),
      blocked_(static_cast<std::size_t>(width_ * height_), 0u) {}

void NavGridPlanner::set_blocked(int x, int y, bool blocked) {
    if (x < 0 || y < 0 || x >= width_ || y >= height_) return;
    blocked_[static_cast<std::size_t>(y * width_ + x)] = blocked ? 1u : 0u;
}

bool NavGridPlanner::is_walkable(int x, int y) const noexcept {
    if (x < 0 || y < 0 || x >= width_ || y >= height_) return false;
    return blocked_[static_cast<std::size_t>(y * width_ + x)] == 0u;
}

double NavGridPlanner::octile_heuristic(GridPoint a, GridPoint b) noexcept {
    const double dx = std::abs(static_cast<double>(b.x - a.x));
    const double dy = std::abs(static_cast<double>(b.y - a.y));
    return std::max(dx, dy) + (kSqrt2 - 1.0) * std::min(dx, dy);
}

bool NavGridPlanner::has_line_of_sight(GridPoint a, GridPoint b) const noexcept {
    int x0 = a.x, y0 = a.y;
    const int dx = std::abs(b.x - a.x);
    const int dy = std::abs(b.y - a.y);
    const int sx = (a.x < b.x) ? 1 : -1;
    const int sy = (a.y < b.y) ? 1 : -1;
    int err = dx - dy;

    while (true) {
        if (!is_walkable(x0, y0)) return false;
        if (x0 == b.x && y0 == b.y) return true;
        const int e2 = 2 * err;
        const bool step_x = e2 > -dy;
        const bool step_y = e2 < dx;
        if (step_x && step_y) {
            if (!is_walkable(x0 + sx, y0) || !is_walkable(x0, y0 + sy)) return false;
        }
        if (step_x) { err -= dy; x0 += sx; }
        if (step_y) { err += dx; y0 += sy; }
    }
}

PathResult NavGridPlanner::find_path(GridPoint start, GridPoint goal) const {
    PathResult res{};
    if (!is_walkable(start.x, start.y) || !is_walkable(goal.x, goal.y)) {
        return res;
    }
    const int total = width_ * height_;
    const int start_idx = start.y * width_ + start.x;
    const int goal_idx = goal.y * width_ + goal.x;

    std::vector<double> g_score(static_cast<std::size_t>(total), std::numeric_limits<double>::max());
    std::vector<int> came_from(static_cast<std::size_t>(total), -1);
    std::vector<std::uint8_t> closed(static_cast<std::size_t>(total), 0u);
    std::priority_queue<OpenEntry, std::vector<OpenEntry>, std::greater<OpenEntry>> open;

    g_score[static_cast<std::size_t>(start_idx)] = 0.0;
    open.push(OpenEntry{start_idx, octile_heuristic(start, goal)});

    static constexpr std::array<std::array<int, 2>, 8> kDirs{{
        {1, 0}, {-1, 0}, {0, 1}, {0, -1},
        {1, 1}, {1, -1}, {-1, 1}, {-1, -1}
    }};

    while (!open.empty()) {
        const auto cur = open.top();
        open.pop();
        if (closed[static_cast<std::size_t>(cur.idx)]) continue;
        closed[static_cast<std::size_t>(cur.idx)] = 1u;
        ++res.expanded_nodes;

        if (cur.idx == goal_idx) {
            res.found = true;
            res.total_cost = g_score[static_cast<std::size_t>(goal_idx)];
            int node = goal_idx;
            while (node >= 0) {
                res.path.push_back(GridPoint{node % width_, node / width_});
                if (node == start_idx) break;
                node = came_from[static_cast<std::size_t>(node)];
            }
            std::reverse(res.path.begin(), res.path.end());
            return res;
        }

        const int cx = cur.idx % width_;
        const int cy = cur.idx / width_;
        for (const auto& d : kDirs) {
            const int nx = cx + d[0];
            const int ny = cy + d[1];
            if (!is_walkable(nx, ny)) continue;
            if (d[0] != 0 && d[1] != 0) {
                if (!is_walkable(cx + d[0], cy) || !is_walkable(cx, cy + d[1])) continue;
            }
            const int n_idx = ny * width_ + nx;
            if (closed[static_cast<std::size_t>(n_idx)]) continue;
            const double step_cost = (d[0] != 0 && d[1] != 0) ? kSqrt2 : 1.0;
            const double tentative = g_score[static_cast<std::size_t>(cur.idx)] + step_cost;
            if (tentative < g_score[static_cast<std::size_t>(n_idx)]) {
                came_from[static_cast<std::size_t>(n_idx)] = cur.idx;
                g_score[static_cast<std::size_t>(n_idx)] = tentative;
                open.push(OpenEntry{n_idx, tentative + octile_heuristic(GridPoint{nx, ny}, goal)});
            }
        }
    }
    return res;
}

double NavGridPlanner::normalize_deg(double deg) noexcept {
    double r = std::fmod(deg, 360.0);
    if (r < 0.0) r += 360.0;
    return r;
}

int NavGridPlanner::heading_sector(double deg) noexcept {
    const double norm = normalize_deg(deg);
    return static_cast<int>(std::floor((norm + 22.5) / kSectorStepDeg)) % 8;
}

SteeringState NavGridPlanner::step_cedella_joystick(
    double current_heading_deg,
    int rotate_dir,
    double forward_input,
    double speed_ft_s,
    double dt_sec
) noexcept {
    const double prev = normalize_deg(current_heading_deg);
    const int prev_sec = heading_sector(prev);
    const int dir = (rotate_dir > 0) ? 1 : ((rotate_dir < 0) ? -1 : 0);
    const double dt = std::max(0.0, dt_sec);
    const double next = normalize_deg(prev + static_cast<double>(dir) * kCedellaDegPerSec * dt);
    const int next_sec = heading_sector(next);
    const double rad = next * (kPi / 180.0);
    const double fwd = std::clamp(forward_input, -1.0, 1.0);
    return SteeringState{next, next_sec, next_sec != prev_sec, std::sin(rad) * fwd * speed_ft_s, -std::cos(rad) * fwd * speed_ft_s};
}

SteeringState NavGridPlanner::step_discrete_arrow(
    double current_heading_deg,
    int turn_steps,
    double step_units
) noexcept {
    const int prev_sec = heading_sector(current_heading_deg);
    const double snapped = normalize_deg(static_cast<double>(prev_sec + turn_steps) * kSectorStepDeg);
    const int next_sec = heading_sector(snapped);
    const double rad = snapped * (kPi / 180.0);
    return SteeringState{snapped, next_sec, next_sec != prev_sec, std::sin(rad) * step_units, -std::cos(rad) * step_units};
}

bool NavGridPlanner::verify_tea_room_clearance(
    const std::vector<ObstacleCircle>& tables,
    double doorway_threshold_ft,
    double corridor_y
) noexcept {
    if (doorway_threshold_ft < 30.0 || doorway_threshold_ft > 40.0) return false;
    for (const auto& t : tables) {
        if (std::abs(t.center_y - corridor_y) < t.radius_ft + 4.0) return false;
    }
    return true;
}

bool NavGridPlanner::point_on_sky_ramp(double rel_x_ft, double ramp_width_ft) noexcept {
    return std::abs(ramp_width_ft - kSkyRampWidthFt) <= 1e-6 && std::abs(rel_x_ft) <= 0.5 * ramp_width_ft;
}

}  // namespace pra::ai::nav

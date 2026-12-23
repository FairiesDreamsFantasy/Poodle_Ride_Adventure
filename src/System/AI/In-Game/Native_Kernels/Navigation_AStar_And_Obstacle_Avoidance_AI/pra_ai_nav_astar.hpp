/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (C++20 Header)
 */
#ifndef PRA_AI_NAV_ASTAR_HPP
#define PRA_AI_NAV_ASTAR_HPP

#include <cstdint>
#include <vector>

namespace pra::ai::nav {

struct GridPoint {
    int x{0};
    int y{0};
    bool operator==(const GridPoint&) const = default;
};

struct PathResult {
    bool found{false};
    std::uint32_t expanded_nodes{0u};
    double total_cost{0.0};
    std::vector<GridPoint> path;
};

struct SteeringState {
    double heading_deg{0.0};
    int sector_index{0};
    bool announce_sector_change{false};
    double vel_x{0.0};
    double vel_y{0.0};
};

struct ObstacleCircle {
    double center_x{0.0};
    double center_y{0.0};
    double radius_ft{0.0};
};

class NavGridPlanner {
public:
    static constexpr double kCedellaDegPerSec = 180.0;
    static constexpr double kSectorStepDeg = 45.0;
    static constexpr double kSkyRampWidthFt = 19.5;

    NavGridPlanner(int width, int height);

    void set_blocked(int x, int y, bool blocked);
    [[nodiscard]] bool is_walkable(int x, int y) const noexcept;
    [[nodiscard]] static double octile_heuristic(GridPoint a, GridPoint b) noexcept;
    [[nodiscard]] bool has_line_of_sight(GridPoint a, GridPoint b) const noexcept;
    [[nodiscard]] PathResult find_path(GridPoint start, GridPoint goal) const;

    [[nodiscard]] static double normalize_deg(double deg) noexcept;
    [[nodiscard]] static int heading_sector(double deg) noexcept;
    [[nodiscard]] static SteeringState step_cedella_joystick(
        double current_heading_deg,
        int rotate_dir,
        double forward_input,
        double speed_ft_s,
        double dt_sec
    ) noexcept;
    [[nodiscard]] static SteeringState step_discrete_arrow(
        double current_heading_deg,
        int turn_steps,
        double step_units
    ) noexcept;
    [[nodiscard]] static bool verify_tea_room_clearance(
        const std::vector<ObstacleCircle>& tables,
        double doorway_threshold_ft,
        double corridor_y = 200.0
    ) noexcept;
    [[nodiscard]] static bool point_on_sky_ramp(double rel_x_ft, double ramp_width_ft) noexcept;

private:
    int width_;
    int height_;
    std::vector<std::uint8_t> blocked_;
};

}  // namespace pra::ai::nav

#endif  // PRA_AI_NAV_ASTAR_HPP

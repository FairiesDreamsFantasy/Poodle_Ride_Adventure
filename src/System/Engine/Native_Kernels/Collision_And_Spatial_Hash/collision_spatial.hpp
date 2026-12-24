/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (C++20 Header)
 */
#pragma once

#include <cstdint>
#include <span>
#include <unordered_map>
#include <utility>
#include <vector>

namespace pra::engine::collision {

inline constexpr double kDefaultCellSizeFt = 16.0;
inline constexpr double kTearoomDoorMinFt = 30.0;
inline constexpr double kTearoomDoorMaxFt = 40.0;
inline constexpr double kTearoomCorridorYFt = 200.0;

struct Vec2 {
    double x = 0.0;
    double y = 0.0;
};

struct Aabb {
    double minX = 0.0;
    double minY = 0.0;
    double maxX = 0.0;
    double maxY = 0.0;
    std::uint32_t id = 0;
    std::uint32_t flags = 0;
};

struct Obb {
    double cx = 0.0;
    double cy = 0.0;
    double halfW = 0.0;
    double halfH = 0.0;
    double angleRad = 0.0;
};

struct Contact {
    bool hit = false;
    double penetration = 0.0;
    double nx = 0.0;
    double ny = 0.0;
    double mtvX = 0.0;
    double mtvY = 0.0;
    double toi = 1.0;
};

struct TeaRoomAudit {
    bool eastDoorValid = false;
    bool southDoorValid = false;
    bool y200PathClear = true;
    int blockingObstacleId = -1;
};

[[nodiscard]] Contact circleVsAabb(double cx, double cy, double radius, const Aabb& box) noexcept;
[[nodiscard]] Contact circleVsObb(double cx, double cy, double radius, const Obb& obb) noexcept;
[[nodiscard]] Contact sweptCircleVsSegment(double cx, double cy, double vx, double vy, double radius,
                                           double ax, double ay, double bx, double by) noexcept;
[[nodiscard]] TeaRoomAudit auditTeaRoomClearance(std::span<const Aabb> tables,
                                                 double eastDoorWidthFt, double southDoorWidthFt,
                                                 double riderRadiusFt = 2.5) noexcept;

class SpatialHashGrid {
public:
    explicit SpatialHashGrid(double cellSizeFt = kDefaultCellSizeFt) noexcept;

    std::size_t insert(const Aabb& box);
    [[nodiscard]] std::vector<std::size_t> query(double minX, double minY, double maxX, double maxY) const;
    [[nodiscard]] Vec2 resolveWallSlide(double startX, double startY, double deltaX, double deltaY,
                                        double radius, int maxIters = 4) const;
    [[nodiscard]] const Aabb& obstacle(std::size_t idx) const noexcept { return obstacles_[idx]; }

private:
    static std::uint64_t packKey(std::int32_t gx, std::int32_t gy) noexcept;
    double cellSizeFt_;
    std::vector<Aabb> obstacles_;
    std::unordered_map<std::uint64_t, std::vector<std::size_t>> cells_;
};

} // namespace pra::engine::collision

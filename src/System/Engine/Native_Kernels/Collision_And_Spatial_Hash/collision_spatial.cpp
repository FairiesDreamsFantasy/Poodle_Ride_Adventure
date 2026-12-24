/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (C++20)
 */
#include "collision_spatial.hpp"

#include <algorithm>
#include <cmath>
#include <unordered_set>

namespace pra::engine::collision {

namespace {
bool rayCircleToi(double px, double py, double vx, double vy,
                  double qx, double qy, double r, double& outT) noexcept {
    const double ox = px - qx;
    const double oy = py - qy;
    const double a = vx * vx + vy * vy;
    const double b = 2.0 * (ox * vx + oy * vy);
    const double c = ox * ox + oy * oy - r * r;
    if (c <= 0.0) { outT = 0.0; return true; }
    if (a < 1e-12) return false;
    const double disc = b * b - 4.0 * a * c;
    if (disc < 0.0) return false;
    const double t = (-b - std::sqrt(disc)) / (2.0 * a);
    if (t >= 0.0 && t <= 1.0) { outT = t; return true; }
    return false;
}
} // namespace

Contact circleVsAabb(double cx, double cy, double radius, const Aabb& box) noexcept {
    Contact c{};
    if (radius <= 0.0 || !std::isfinite(cx) || !std::isfinite(cy)) return c;
    const double closestX = std::clamp(cx, box.minX, box.maxX);
    const double closestY = std::clamp(cy, box.minY, box.maxY);
    const double dx = cx - closestX;
    const double dy = cy - closestY;
    const double distSq = dx * dx + dy * dy;
    if (distSq >= radius * radius) return c;

    c.hit = true;
    c.toi = 0.0;
    if (distSq > 1e-12) {
        const double dist = std::sqrt(distSq);
        c.nx = dx / dist;
        c.ny = dy / dist;
        c.penetration = radius - dist;
    } else {
        const double dL = std::fabs(cx - box.minX);
        const double dR = std::fabs(box.maxX - cx);
        const double dB = std::fabs(cy - box.minY);
        const double dT = std::fabs(box.maxY - cy);
        double minD = dL;
        c.nx = -1.0; c.ny = 0.0;
        if (dR < minD) { minD = dR; c.nx = 1.0; c.ny = 0.0; }
        if (dB < minD) { minD = dB; c.nx = 0.0; c.ny = -1.0; }
        if (dT < minD) { minD = dT; c.nx = 0.0; c.ny = 1.0; }
        c.penetration = radius + minD;
    }
    c.mtvX = c.nx * c.penetration;
    c.mtvY = c.ny * c.penetration;
    return c;
}

Contact circleVsObb(double cx, double cy, double radius, const Obb& obb) noexcept {
    if (radius <= 0.0) return Contact{};
    const double cosA = std::cos(-obb.angleRad);
    const double sinA = std::sin(-obb.angleRad);
    const double rx = cx - obb.cx;
    const double ry = cy - obb.cy;
    const double lx = rx * cosA - ry * sinA;
    const double ly = rx * sinA + ry * cosA;

    const Contact lc = circleVsAabb(lx, ly, radius, Aabb{-obb.halfW, -obb.halfH, obb.halfW, obb.halfH, 0, 0});
    if (!lc.hit) return Contact{};

    const double wcos = std::cos(obb.angleRad);
    const double wsin = std::sin(obb.angleRad);
    Contact c{};
    c.hit = true;
    c.toi = 0.0;
    c.penetration = lc.penetration;
    c.nx = lc.nx * wcos - lc.ny * wsin;
    c.ny = lc.nx * wsin + lc.ny * wcos;
    c.mtvX = c.nx * c.penetration;
    c.mtvY = c.ny * c.penetration;
    return c;
}

Contact sweptCircleVsSegment(double cx, double cy, double vx, double vy, double radius,
                             double ax, double ay, double bx, double by) noexcept {
    Contact res{};
    if (radius <= 0.0) return res;
    const double sx = bx - ax;
    const double sy = by - ay;
    const double segLenSq = sx * sx + sy * sy;
    if (segLenSq < 1e-12) {
        double t = 1.0;
        if (rayCircleToi(cx, cy, vx, vy, ax, ay, radius, t)) {
            res.hit = true; res.toi = t;
            const double hx = cx + vx * t - ax, hy = cy + vy * t - ay;
            const double d = std::hypot(hx, hy);
            if (d > 1e-9) { res.nx = hx / d; res.ny = hy / d; }
        }
        return res;
    }

    const double segLen = std::sqrt(segLenSq);
    double nx = -sy / segLen, ny = sx / segLen;
    double d0 = (cx - ax) * nx + (cy - ay) * ny;
    if (d0 < 0.0) { nx = -nx; ny = -ny; d0 = -d0; }
    const double vn = vx * nx + vy * ny;

    double bestT = 2.0, bestNx = nx, bestNy = ny;
    if (d0 <= radius) {
        const double proj = ((cx - ax) * sx + (cy - ay) * sy) / segLenSq;
        if (proj >= 0.0 && proj <= 1.0) { bestT = 0.0; res.penetration = radius - d0; }
    } else if (vn < -1e-12) {
        const double t = (radius - d0) / vn;
        if (t >= 0.0 && t <= 1.0) {
            const double proj = ((cx + vx * t - ax) * sx + (cy + vy * t - ay) * sy) / segLenSq;
            if (proj >= 0.0 && proj <= 1.0) bestT = t;
        }
    }

    double te = 1.0;
    if (rayCircleToi(cx, cy, vx, vy, ax, ay, radius, te) && te < bestT) {
        bestT = te;
        const double hx = cx + vx * te - ax, hy = cy + vy * te - ay;
        if (const double d = std::hypot(hx, hy); d > 1e-9) { bestNx = hx / d; bestNy = hy / d; }
    }
    if (rayCircleToi(cx, cy, vx, vy, bx, by, radius, te) && te < bestT) {
        bestT = te;
        const double hx = cx + vx * te - bx, hy = cy + vy * te - by;
        if (const double d = std::hypot(hx, hy); d > 1e-9) { bestNx = hx / d; bestNy = hy / d; }
    }

    if (bestT <= 1.0) {
        res.hit = true; res.toi = bestT; res.nx = bestNx; res.ny = bestNy;
        res.mtvX = bestNx * res.penetration; res.mtvY = bestNy * res.penetration;
    }
    return res;
}

TeaRoomAudit auditTeaRoomClearance(std::span<const Aabb> tables,
                                   double eastDoorWidthFt, double southDoorWidthFt,
                                   double riderRadiusFt) noexcept {
    TeaRoomAudit audit{};
    audit.eastDoorValid = (eastDoorWidthFt >= kTearoomDoorMinFt && eastDoorWidthFt <= kTearoomDoorMaxFt);
    audit.southDoorValid = (southDoorWidthFt >= kTearoomDoorMinFt && southDoorWidthFt <= kTearoomDoorMaxFt);
    const double halfBand = std::max(0.5, riderRadiusFt);
    const double minY = kTearoomCorridorYFt - halfBand;
    const double maxY = kTearoomCorridorYFt + halfBand;
    for (const auto& t : tables) {
        if (t.maxY > minY && t.minY < maxY) {
            audit.y200PathClear = false;
            audit.blockingObstacleId = static_cast<int>(t.id);
            break;
        }
    }
    return audit;
}

SpatialHashGrid::SpatialHashGrid(double cellSizeFt) noexcept
    : cellSizeFt_((std::isfinite(cellSizeFt) && cellSizeFt >= 2.0) ? cellSizeFt : kDefaultCellSizeFt) {}

std::uint64_t SpatialHashGrid::packKey(std::int32_t gx, std::int32_t gy) noexcept {
    return (static_cast<std::uint64_t>(static_cast<std::uint32_t>(gx)) << 32) |
           static_cast<std::uint64_t>(static_cast<std::uint32_t>(gy));
}

std::size_t SpatialHashGrid::insert(const Aabb& box) {
    const std::size_t idx = obstacles_.size();
    obstacles_.push_back(box);
    const auto x0 = static_cast<std::int32_t>(std::floor(box.minX / cellSizeFt_));
    const auto y0 = static_cast<std::int32_t>(std::floor(box.minY / cellSizeFt_));
    const auto x1 = static_cast<std::int32_t>(std::floor(box.maxX / cellSizeFt_));
    const auto y1 = static_cast<std::int32_t>(std::floor(box.maxY / cellSizeFt_));
    for (std::int32_t gy = y0; gy <= y1; ++gy) {
        for (std::int32_t gx = x0; gx <= x1; ++gx) {
            cells_[packKey(gx, gy)].push_back(idx);
        }
    }
    return idx;
}

std::vector<std::size_t> SpatialHashGrid::query(double minX, double minY, double maxX, double maxY) const {
    std::unordered_set<std::size_t> seen;
    std::vector<std::size_t> out;
    const auto x0 = static_cast<std::int32_t>(std::floor(minX / cellSizeFt_));
    const auto y0 = static_cast<std::int32_t>(std::floor(minY / cellSizeFt_));
    const auto x1 = static_cast<std::int32_t>(std::floor(maxX / cellSizeFt_));
    const auto y1 = static_cast<std::int32_t>(std::floor(maxY / cellSizeFt_));
    for (std::int32_t gy = y0; gy <= y1; ++gy) {
        for (std::int32_t gx = x0; gx <= x1; ++gx) {
            if (auto it = cells_.find(packKey(gx, gy)); it != cells_.end()) {
                for (std::size_t idx : it->second) {
                    if (seen.insert(idx).second) {
                        const auto& o = obstacles_[idx];
                        if (o.maxX >= minX && o.minX <= maxX && o.maxY >= minY && o.minY <= maxY) {
                            out.push_back(idx);
                        }
                    }
                }
            }
        }
    }
    return out;
}

Vec2 SpatialHashGrid::resolveWallSlide(double startX, double startY, double deltaX, double deltaY,
                                       double radius, int maxIters) const {
    Vec2 pos{startX + deltaX, startY + deltaY};
    if (radius <= 0.0) return pos;
    const int iters = std::clamp(maxIters, 1, 8);
    for (int it = 0; it < iters; ++it) {
        const auto candidates = query(pos.x - radius - 1.0, pos.y - radius - 1.0,
                                      pos.x + radius + 1.0, pos.y + radius + 1.0);
        bool anyHit = false;
        for (std::size_t idx : candidates) {
            const Contact c = circleVsAabb(pos.x, pos.y, radius, obstacles_[idx]);
            if (c.hit) {
                pos.x += c.mtvX;
                pos.y += c.mtvY;
                anyHit = true;
            }
        }
        if (!anyHit) break;
    }
    return pos;
}

} // namespace pra::engine::collision

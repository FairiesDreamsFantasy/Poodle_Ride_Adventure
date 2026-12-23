/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Engine (C++20 Implementation)
 */

#include "camera_tiled_culling_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::visuals::camera {

bool WorldAabb::intersects(const WorldAabb& other) const noexcept {
    return minX <= other.maxX && maxX >= other.minX &&
           minY <= other.maxY && maxY >= other.minY;
}

bool WorldAabb::intersectsCircle(double cx, double cy, double radius) const noexcept {
    const double r = std::max(0.0, radius);
    const double px = std::clamp(cx, minX, maxX);
    const double py = std::clamp(cy, minY, maxY);
    const double dx = cx - px;
    const double dy = cy - py;
    return (dx * dx + dy * dy) <= (r * r);
}

CriticallyDampedCamera::CriticallyDampedCamera(
    double startX,
    double startY,
    double zoomPxPerFt
) noexcept
    : posX_(startX),
      posY_(startY),
      zoom_(std::max(1.0, zoomPxPerFt)) {}

void CriticallyDampedCamera::stepAxis(
    double& pos,
    double& vel,
    double target,
    double omega,
    double dt
) noexcept {
    const double x0 = pos - target;
    const double v0 = vel;
    const double decay = std::exp(-omega * dt);
    const double c1 = x0;
    const double c2 = v0 + omega * x0;
    pos = target + (c1 + c2 * dt) * decay;
    vel = (c2 - omega * (c1 + c2 * dt)) * decay;
}

void CriticallyDampedCamera::step(double targetX, double targetY, double dtSec) noexcept {
    const double dt = std::clamp(dtSec, 0.0, 0.25);
    stepAxis(posX_, velX_, targetX, omega_, dt);
    stepAxis(posY_, velY_, targetY, omega_, dt);
}

void CriticallyDampedCamera::setOmega(double omegaRadS) noexcept {
    omega_ = std::clamp(omegaRadS, 0.5, 40.0);
}

void CriticallyDampedCamera::setZoom(double zoomPxPerFt) noexcept {
    zoom_ = std::clamp(zoomPxPerFt, 1.0, 128.0);
}

double CriticallyDampedCamera::x() const noexcept { return posX_; }
double CriticallyDampedCamera::y() const noexcept { return posY_; }
double CriticallyDampedCamera::zoom() const noexcept { return zoom_; }

WorldAabb CriticallyDampedCamera::viewBounds(
    double viewportWPx,
    double viewportHPx,
    double padFt
) const noexcept {
    const double pad = std::max(0.0, padFt);
    const double halfW = (viewportWPx * 0.5) / zoom_ + pad;
    const double halfH = (viewportHPx * 0.5) / zoom_ + pad;
    return WorldAabb{posX_ - halfW, posY_ - halfH, posX_ + halfW, posY_ + halfH};
}

TileWindow CriticallyDampedCamera::visibleTileWindow(
    const WorldAabb& view,
    double tileSizeFt,
    std::int32_t minX,
    std::int32_t maxX,
    std::int32_t minY,
    std::int32_t maxY
) noexcept {
    const double tile = std::max(0.5, tileSizeFt);
    const auto tx0 = std::max(minX, static_cast<std::int32_t>(std::floor(view.minX / tile)));
    const auto tx1 = std::min(maxX, static_cast<std::int32_t>(std::floor(view.maxX / tile)));
    const auto ty0 = std::max(minY, static_cast<std::int32_t>(std::floor(view.minY / tile)));
    const auto ty1 = std::min(maxY, static_cast<std::int32_t>(std::floor(view.maxY / tile)));

    std::uint32_t count = 0u;
    if (tx1 >= tx0 && ty1 >= ty0) {
        const auto nx = static_cast<std::uint64_t>(static_cast<std::int64_t>(tx1) - tx0 + 1);
        const auto ny = static_cast<std::uint64_t>(static_cast<std::int64_t>(ty1) - ty0 + 1);
        count = static_cast<std::uint32_t>(std::min<std::uint64_t>(nx * ny, 0xFFFFFFFFull));
    }
    return TileWindow{tx0, tx1, ty0, ty1, count};
}

double CriticallyDampedCamera::portraitZoom(
    double baseLandscapeZoom,
    double viewportWPx,
    double viewportHPx,
    bool retroUpperMode
) noexcept {
    const double base = std::max(1.0, baseLandscapeZoom);
    const double minDim = std::min(std::max(64.0, viewportWPx), std::max(64.0, viewportHPx));
    const double factor = retroUpperMode ? 0.92 : 1.05;
    return std::clamp(base * (minDim / 720.0) * factor, 6.0, 48.0);
}

std::vector<std::uint32_t> CriticallyDampedCamera::cullBatch(
    const WorldAabb& view,
    const std::vector<WorldAabb>& items
) {
    std::vector<std::uint32_t> visible;
    visible.reserve(items.size() / 4 + 8);
    for (std::size_t i = 0; i < items.size(); ++i) {
        if (view.intersects(items[i])) {
            visible.push_back(static_cast<std::uint32_t>(i));
        }
    }
    return visible;
}

} // namespace pra::visuals::camera

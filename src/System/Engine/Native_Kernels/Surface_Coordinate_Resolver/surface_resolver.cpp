/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (C++20)
 */
#include "surface_resolver.hpp"

#include <algorithm>
#include <cmath>
#include <limits>

namespace pra::engine::surfaces {

namespace {
constexpr std::array<double, 32> kFrictionMu = {
    0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
    0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
    0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
    0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82
};

constexpr std::array<double, 32> kRestitution = {
    0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
    0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
    0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
    0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36
};
} // namespace

double frictionMu(SurfaceMaterial mat) noexcept {
    const int idx = static_cast<int>(mat);
    return (idx >= 0 && idx < 32) ? kFrictionMu[static_cast<std::size_t>(idx)] : 0.65;
}

double restitutionE(SurfaceMaterial mat) noexcept {
    const int idx = static_cast<int>(mat);
    return (idx >= 0 && idx < 32) ? kRestitution[static_cast<std::size_t>(idx)] : 0.30;
}

bool isWetSurface(SurfaceMaterial mat) noexcept {
    return mat == SurfaceMaterial::WetTile || mat == SurfaceMaterial::WetMud ||
           mat == SurfaceMaterial::ShallowWater || mat == SurfaceMaterial::Puddle ||
           mat == SurfaceMaterial::Ice;
}

SurfaceBlueprintMap::SurfaceBlueprintMap() {
    areaDefaults_.fill(SurfaceMaterial::Hardwood);
    areaIndoors_.fill(true);
    areaDefaults_[0] = SurfaceMaterial::PolishedMarble;
    areaDefaults_[1] = SurfaceMaterial::Hardwood;
    areaDefaults_[2] = SurfaceMaterial::Hardwood;
    areaDefaults_[3] = SurfaceMaterial::PorcelainTile;
    areaDefaults_[4] = SurfaceMaterial::PackedDirt;   areaIndoors_[4] = false;
    areaDefaults_[5] = SurfaceMaterial::ShortGrass;   areaIndoors_[5] = false;
    areaDefaults_[6] = SurfaceMaterial::Limestone;
    areaDefaults_[7] = SurfaceMaterial::PlushCarpet;
    areaDefaults_[8] = SurfaceMaterial::ShortGrass;   areaIndoors_[8] = false;
    areaDefaults_[9] = SurfaceMaterial::Cobblestone;  areaIndoors_[9] = false;
}

void SurfaceBlueprintMap::setAreaDefault(int areaId, SurfaceMaterial mat, bool indoor) {
    if (areaId < 0 || areaId >= 16) return;
    areaDefaults_[static_cast<std::size_t>(areaId)] = mat;
    areaIndoors_[static_cast<std::size_t>(areaId)] = indoor;
}

std::size_t SurfaceBlueprintMap::addRect(int areaId, int priority, SurfaceMaterial mat, bool indoor,
                                         double minX, double minY, double maxX, double maxY) {
    zones_.push_back(SurfaceZone{
        areaId, priority, ZoneShape::Rect, mat, indoor,
        std::min(minX, maxX), std::min(minY, maxY), std::max(minX, maxX), std::max(minY, maxY)
    });
    return zones_.size() - 1;
}

std::size_t SurfaceBlueprintMap::addCircle(int areaId, int priority, SurfaceMaterial mat, bool indoor,
                                           double cx, double cy, double radius) {
    zones_.push_back(SurfaceZone{
        areaId, priority, ZoneShape::Circle, mat, indoor, cx, cy, std::max(0.01, radius), 0.0
    });
    return zones_.size() - 1;
}

SurfaceQueryResult SurfaceBlueprintMap::resolve(int areaId, double xFt, double yFt) const noexcept {
    const std::size_t safeArea = (areaId >= 0 && areaId < 16) ? static_cast<std::size_t>(areaId) : 0;
    SurfaceQueryResult res{areaDefaults_[safeArea], areaIndoors_[safeArea], -1, 1000.0, 0.0, 0.0};

    if (std::isfinite(xFt) && std::isfinite(yFt)) {
        int bestPrio = std::numeric_limits<int>::min();
        for (std::size_t i = 0; i < zones_.size(); ++i) {
            const auto& z = zones_[i];
            if (z.areaId != areaId || z.priority < bestPrio) continue;
            if (z.shape == ZoneShape::Rect) {
                if (xFt >= z.x0 && xFt <= z.x1 && yFt >= z.y0 && yFt <= z.y1) {
                    bestPrio = z.priority;
                    res.material = z.material;
                    res.indoor = z.indoor;
                    res.matchedZoneIndex = static_cast<int>(i);
                    res.edgeDistanceFt = std::min({xFt - z.x0, z.x1 - xFt, yFt - z.y0, z.y1 - yFt});
                }
            } else {
                const double dist = std::hypot(xFt - z.x0, yFt - z.y0);
                if (dist <= z.x1) {
                    bestPrio = z.priority;
                    res.material = z.material;
                    res.indoor = z.indoor;
                    res.matchedZoneIndex = static_cast<int>(i);
                    res.edgeDistanceFt = z.x1 - dist;
                }
            }
        }
    }
    res.frictionMu = frictionMu(res.material);
    res.restitutionE = restitutionE(res.material);
    return res;
}

} // namespace pra::engine::surfaces

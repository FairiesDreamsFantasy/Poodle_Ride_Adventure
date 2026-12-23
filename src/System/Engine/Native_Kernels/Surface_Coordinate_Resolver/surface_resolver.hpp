/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (C++20 Header)
 */
#pragma once

#include <array>
#include <cstdint>
#include <vector>

namespace pra::engine::surfaces {

enum class SurfaceMaterial : int {
    Hardwood = 0, PolishedMarble = 1, PorcelainTile = 2, PlushCarpet = 3,
    AreaRug = 4, Limestone = 5, WetTile = 6, SteelGrate = 7,
    Concrete = 8, DampEarth = 9, ShortGrass = 10, TallMeadow = 11,
    Gravel = 12, WetMud = 13, PackedDirt = 14, FineSand = 15,
    Cobblestone = 16, Asphalt = 17, TimberDeck = 18, WoodenBridge = 19,
    BrickPaver = 20, Slate = 21, Snow = 22, Ice = 23,
    ShallowWater = 24, Puddle = 25, StoneSteps = 26, RubberMat = 27,
    Moss = 28, Straw = 29, Clay = 30, SyntheticTurf = 31
};

enum class ZoneShape : int { Rect = 0, Circle = 1 };

struct SurfaceZone {
    int areaId = 0;
    int priority = 0;
    ZoneShape shape = ZoneShape::Rect;
    SurfaceMaterial material = SurfaceMaterial::Hardwood;
    bool indoor = true;
    double x0 = 0.0, y0 = 0.0, x1 = 0.0, y1 = 0.0;
};

struct SurfaceQueryResult {
    SurfaceMaterial material = SurfaceMaterial::Hardwood;
    bool indoor = true;
    int matchedZoneIndex = -1;
    double edgeDistanceFt = 1000.0;
    double frictionMu = 0.58;
    double restitutionE = 0.42;
};

[[nodiscard]] double frictionMu(SurfaceMaterial mat) noexcept;
[[nodiscard]] double restitutionE(SurfaceMaterial mat) noexcept;
[[nodiscard]] bool isWetSurface(SurfaceMaterial mat) noexcept;

class SurfaceBlueprintMap {
public:
    SurfaceBlueprintMap();

    void setAreaDefault(int areaId, SurfaceMaterial mat, bool indoor);
    std::size_t addRect(int areaId, int priority, SurfaceMaterial mat, bool indoor,
                        double minX, double minY, double maxX, double maxY);
    std::size_t addCircle(int areaId, int priority, SurfaceMaterial mat, bool indoor,
                          double cx, double cy, double radius);
    [[nodiscard]] SurfaceQueryResult resolve(int areaId, double xFt, double yFt) const noexcept;

private:
    std::array<SurfaceMaterial, 16> areaDefaults_{};
    std::array<bool, 16> areaIndoors_{};
    std::vector<SurfaceZone> zones_;
};

} // namespace pra::engine::surfaces

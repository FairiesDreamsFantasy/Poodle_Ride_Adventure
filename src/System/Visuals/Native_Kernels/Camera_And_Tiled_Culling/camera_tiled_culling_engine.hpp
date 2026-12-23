/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Engine (C++20 Header)
 */

#ifndef PRA_CAMERA_TILED_CULLING_ENGINE_HPP
#define PRA_CAMERA_TILED_CULLING_ENGINE_HPP

#include <cstddef>
#include <cstdint>
#include <vector>

namespace pra::visuals::camera {

constexpr double kArchTileSizeFt = 16.0;
constexpr double kDefaultSpringOmega = 8.5;

struct WorldAabb {
    double minX{0.0};
    double minY{0.0};
    double maxX{0.0};
    double maxY{0.0};

    [[nodiscard]] bool intersects(const WorldAabb& other) const noexcept;
    [[nodiscard]] bool intersectsCircle(double cx, double cy, double radius) const noexcept;
};

struct TileWindow {
    std::int32_t minTileX{0};
    std::int32_t maxTileX{0};
    std::int32_t minTileY{0};
    std::int32_t maxTileY{0};
    std::uint32_t visibleCount{0};
};

class CriticallyDampedCamera {
public:
    CriticallyDampedCamera(double startX, double startY, double zoomPxPerFt = 18.0) noexcept;

    void step(double targetX, double targetY, double dtSec) noexcept;
    void setOmega(double omegaRadS) noexcept;
    void setZoom(double zoomPxPerFt) noexcept;

    [[nodiscard]] double x() const noexcept;
    [[nodiscard]] double y() const noexcept;
    [[nodiscard]] double zoom() const noexcept;

    [[nodiscard]] WorldAabb viewBounds(double viewportWPx, double viewportHPx, double padFt) const noexcept;

    static TileWindow visibleTileWindow(
        const WorldAabb& view,
        double tileSizeFt,
        std::int32_t minX,
        std::int32_t maxX,
        std::int32_t minY,
        std::int32_t maxY
    ) noexcept;

    static double portraitZoom(
        double baseLandscapeZoom,
        double viewportWPx,
        double viewportHPx,
        bool retroUpperMode
    ) noexcept;

    static std::vector<std::uint32_t> cullBatch(
        const WorldAabb& view,
        const std::vector<WorldAabb>& items
    );

private:
    static void stepAxis(double& pos, double& vel, double target, double omega, double dt) noexcept;

    double posX_{0.0};
    double posY_{0.0};
    double velX_{0.0};
    double velY_{0.0};
    double zoom_{18.0};
    double omega_{kDefaultSpringOmega};
};

} // namespace pra::visuals::camera

#endif // PRA_CAMERA_TILED_CULLING_ENGINE_HPP

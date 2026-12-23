// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>
#include <vector>

namespace pra::poodles::poly2d {

struct Point2D {
    double x{};
    double y{};
};

struct TriangleIdx {
    std::uint32_t i0{};
    std::uint32_t i1{};
    std::uint32_t i2{};
};

class PolygonAndPixelationSolver {
public:
    [[nodiscard]] static Point2D cubicBezier(Point2D p0, Point2D p1, Point2D p2, Point2D p3, double t) noexcept;
    [[nodiscard]] static double bezierArcLength(Point2D p0, Point2D p1, Point2D p2, Point2D p3, std::size_t steps = 24u) noexcept;
    [[nodiscard]] static double signedArea(const std::vector<Point2D>& verts) noexcept;
    [[nodiscard]] static std::vector<TriangleIdx> triangulateEarClip(const std::vector<Point2D>& verts);
    [[nodiscard]] static double sdfRoundedBox(double px, double py, double hw, double hh, double r) noexcept;
    [[nodiscard]] static double bayer4x4Threshold(std::uint32_t xPx, std::uint32_t yPx) noexcept;
};

} // namespace pra::poodles::poly2d

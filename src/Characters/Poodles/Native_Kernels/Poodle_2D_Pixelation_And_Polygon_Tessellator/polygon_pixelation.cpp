// SPDX-License-Identifier: GPL-3.0-or-later
#include "polygon_pixelation.hpp"

#include <algorithm>
#include <array>
#include <cmath>

namespace pra::poodles::poly2d {

namespace {

double cross2d(Point2D a, Point2D b, Point2D c) noexcept {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

bool pointInTriangle(Point2D p, Point2D a, Point2D b, Point2D c) noexcept {
    const double c1 = cross2d(a, b, p);
    const double c2 = cross2d(b, c, p);
    const double c3 = cross2d(c, a, p);
    const bool neg = (c1 < -1e-12) || (c2 < -1e-12) || (c3 < -1e-12);
    const bool pos = (c1 > 1e-12) || (c2 > 1e-12) || (c3 > 1e-12);
    return !(neg && pos);
}

} // namespace

Point2D PolygonAndPixelationSolver::cubicBezier(Point2D p0, Point2D p1, Point2D p2, Point2D p3, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    const double om = 1.0 - u;
    const double w0 = om * om * om;
    const double w1 = 3.0 * om * om * u;
    const double w2 = 3.0 * om * u * u;
    const double w3 = u * u * u;
    return Point2D{
        w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
        w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y
    };
}

double PolygonAndPixelationSolver::bezierArcLength(Point2D p0, Point2D p1, Point2D p2, Point2D p3, std::size_t steps) noexcept {
    const std::size_t n = std::max<std::size_t>(steps, 1u);
    Point2D prev = p0;
    double len = 0.0;
    for (std::size_t i = 1u; i <= n; ++i) {
        const Point2D cur = cubicBezier(p0, p1, p2, p3, static_cast<double>(i) / static_cast<double>(n));
        len += std::hypot(cur.x - prev.x, cur.y - prev.y);
        prev = cur;
    }
    return len;
}

double PolygonAndPixelationSolver::signedArea(const std::vector<Point2D>& verts) noexcept {
    if (verts.size() < 3u) return 0.0;
    double sum = 0.0;
    for (std::size_t i = 0u; i < verts.size(); ++i) {
        const std::size_t j = (i + 1u) % verts.size();
        sum += verts[i].x * verts[j].y - verts[j].x * verts[i].y;
    }
    return 0.5 * sum;
}

std::vector<TriangleIdx> PolygonAndPixelationSolver::triangulateEarClip(const std::vector<Point2D>& verts) {
    std::vector<TriangleIdx> tris;
    if (verts.size() < 3u) return tris;
    std::vector<std::uint32_t> idx(verts.size());
    for (std::size_t i = 0u; i < verts.size(); ++i) idx[i] = static_cast<std::uint32_t>(i);
    const double ccwSign = signedArea(verts) >= 0.0 ? 1.0 : -1.0;

    std::size_t guard = 0u;
    const std::size_t maxGuard = verts.size() * verts.size();
    while (idx.size() > 3u && guard++ < maxGuard) {
        bool clipped = false;
        const std::size_t rem = idx.size();
        for (std::size_t k = 0u; k < rem; ++k) {
            const std::size_t pk = (k == 0u) ? rem - 1u : k - 1u;
            const std::size_t nk = (k + 1u) % rem;
            const auto ia = idx[pk], ib = idx[k], ic = idx[nk];
            if (cross2d(verts[ia], verts[ib], verts[ic]) * ccwSign <= 1e-10) continue;

            bool inside = false;
            for (std::size_t m = 0u; m < rem; ++m) {
                if (m == pk || m == k || m == nk) continue;
                if (pointInTriangle(verts[idx[m]], verts[ia], verts[ib], verts[ic])) {
                    inside = true;
                    break;
                }
            }
            if (inside) continue;

            tris.push_back(TriangleIdx{ia, ib, ic});
            idx.erase(idx.begin() + static_cast<std::ptrdiff_t>(k));
            clipped = true;
            break;
        }
        if (!clipped) break;
    }
    if (idx.size() == 3u) tris.push_back(TriangleIdx{idx[0], idx[1], idx[2]});
    return tris;
}

double PolygonAndPixelationSolver::sdfRoundedBox(double px, double py, double hw, double hh, double r) noexcept {
    const double qx = std::abs(px) - (hw - r);
    const double qy = std::abs(py) - (hh - r);
    return std::hypot(std::max(qx, 0.0), std::max(qy, 0.0)) + std::min(std::max(qx, qy), 0.0) - r;
}

double PolygonAndPixelationSolver::bayer4x4Threshold(std::uint32_t xPx, std::uint32_t yPx) noexcept {
    static constexpr std::array<std::array<std::uint8_t, 4>, 4> kBayer{{
        {{0u, 8u, 2u, 10u}},
        {{12u, 4u, 14u, 6u}},
        {{3u, 11u, 1u, 9u}},
        {{15u, 7u, 13u, 5u}}
    }};
    return (static_cast<double>(kBayer[yPx & 3u][xPx & 3u]) + 0.5) / 16.0;
}

} // namespace pra::poodles::poly2d

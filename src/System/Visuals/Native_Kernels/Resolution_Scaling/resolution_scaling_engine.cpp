/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Resolution Scaling Engine (C++20 Implementation)
 */

#include "resolution_scaling_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::visuals::resolution {

namespace {
constexpr double kPi = 3.14159265358979323846;
}

std::pair<std::uint32_t, std::uint32_t> ResolutionScalingEngine::tierDimensions(
    ResolutionTier tier
) noexcept {
    switch (tier) {
        case ResolutionTier::Sd480p:   return {854u, 480u};
        case ResolutionTier::Hd720p:   return {1280u, 720u};
        case ResolutionTier::Fhd1080p: return {1920u, 1080u};
        case ResolutionTier::Qhd1440p: return {2560u, 1440u};
        case ResolutionTier::Uhd4k:    return {3840u, 2160u};
        case ResolutionTier::Uhd8k:    return {7680u, 4320u};
    }
    return {1280u, 720u};
}

BackingSurfacePlan ResolutionScalingEngine::solveBackingSurface(
    const DisplaySurfaceRequest& req
) noexcept {
    BackingSurfacePlan plan{};
    const std::uint32_t availW = std::max(320u, req.cssWidth);
    const std::uint32_t hudH = req.hudReservedHeightPx;
    const std::uint32_t availH = (req.cssHeight > hudH + 120u) ? (req.cssHeight - hudH) : 240u;

    plan.canvasCssX = 0u;
    plan.canvasCssY = hudH;

    const auto [tierW, tierH] = tierDimensions(req.tier);

    if (req.portraitMode == PortraitViewportMode::RetroUpperLandscape) {
        const auto targetH = static_cast<std::uint32_t>(std::floor(static_cast<double>(availW) * 0.625));
        const auto maxH = static_cast<std::uint32_t>(std::floor(static_cast<double>(availH) * 0.54));
        plan.canvasCssWidth = availW;
        plan.canvasCssHeight = std::max(160u, std::min(targetH, maxH));
    } else if (req.portraitMode == PortraitViewportMode::FullVertical) {
        plan.canvasCssWidth = availW;
        plan.canvasCssHeight = availH;
    } else {
        const double aspect = static_cast<double>(tierW) / static_cast<double>(tierH);
        std::uint32_t fitW = availW;
        auto fitH = static_cast<std::uint32_t>(std::floor(static_cast<double>(fitW) / aspect));
        if (fitH > availH) {
            fitH = availH;
            fitW = static_cast<std::uint32_t>(std::floor(static_cast<double>(fitH) * aspect));
        }
        plan.canvasCssWidth = std::max(64u, fitW);
        plan.canvasCssHeight = std::max(64u, fitH);
        plan.canvasCssX = (availW > plan.canvasCssWidth) ? (availW - plan.canvasCssWidth) / 2u : 0u;
    }

    const double rawDpr = std::max(0.25, req.devicePixelRatio);
    const double effDpr = req.isIpadOrIos ? kIpadSafeDpr : std::min(rawDpr, kMaxDesktopDpr);

    double bw = static_cast<double>(plan.canvasCssWidth) * effDpr;
    double bh = static_cast<double>(plan.canvasCssHeight) * effDpr;

    if (bw > static_cast<double>(tierW) || bh > static_cast<double>(tierH)) {
        const double s = std::min(static_cast<double>(tierW) / bw, static_cast<double>(tierH) / bh);
        bw *= s;
        bh *= s;
    }

    if (req.isIpadOrIos &&
        (bw > static_cast<double>(kIpadMaxBackingWidth) || bh > static_cast<double>(kIpadMaxBackingHeight))) {
        const double s = std::min(
            static_cast<double>(kIpadMaxBackingWidth) / bw,
            static_cast<double>(kIpadMaxBackingHeight) / bh
        );
        bw *= s;
        bh *= s;
        plan.vramClamped = true;
    }

    plan.backingWidth = std::max(64u, static_cast<std::uint32_t>(std::llround(bw)));
    plan.backingHeight = std::max(64u, static_cast<std::uint32_t>(std::llround(bh)));
    plan.effectiveDpr = effDpr;
    plan.vramRgba8Bytes =
        static_cast<std::uint64_t>(plan.backingWidth) *
        static_cast<std::uint64_t>(plan.backingHeight) * 4ull;
    return plan;
}

double ResolutionScalingEngine::lanczos3Weight(double x) noexcept {
    const double ax = std::fabs(x);
    if (ax < 1e-8) {
        return 1.0;
    }
    if (ax >= 3.0) {
        return 0.0;
    }
    const double pix = kPi * ax;
    const double pix3 = pix / 3.0;
    return (std::sin(pix) / pix) * (std::sin(pix3) / pix3);
}

std::array<double, 6> ResolutionScalingEngine::lanczos3Taps(double fracOffset) noexcept {
    const double f = fracOffset - std::floor(fracOffset);
    std::array<double, 6> weights{};
    double sum = 0.0;
    for (int i = 0; i < 6; ++i) {
        const double w = lanczos3Weight(static_cast<double>(i - 2) - f);
        weights[static_cast<std::size_t>(i)] = w;
        sum += w;
    }
    if (std::fabs(sum) > 1e-9) {
        for (double& w : weights) {
            w /= sum;
        }
    }
    return weights;
}

} // namespace pra::visuals::resolution

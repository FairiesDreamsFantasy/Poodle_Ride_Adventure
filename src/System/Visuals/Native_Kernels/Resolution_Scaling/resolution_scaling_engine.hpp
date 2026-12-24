/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Resolution Scaling Engine (C++20 Header)
 */

#ifndef PRA_RESOLUTION_SCALING_ENGINE_HPP
#define PRA_RESOLUTION_SCALING_ENGINE_HPP

#include <array>
#include <cstdint>
#include <utility>

namespace pra::visuals::resolution {

constexpr std::uint32_t kIpadMaxBackingWidth = 1200u;
constexpr std::uint32_t kIpadMaxBackingHeight = 800u;
constexpr double kIpadSafeDpr = 1.0;
constexpr double kMaxDesktopDpr = 2.0;

enum class ResolutionTier : std::uint8_t {
    Sd480p = 0,
    Hd720p = 1,
    Fhd1080p = 2,
    Qhd1440p = 3,
    Uhd4k = 4,
    Uhd8k = 5
};

enum class PortraitViewportMode : std::uint8_t {
    Off = 0,
    RetroUpperLandscape = 1,
    FullVertical = 2
};

struct DisplaySurfaceRequest {
    std::uint32_t cssWidth{1280};
    std::uint32_t cssHeight{720};
    double devicePixelRatio{1.0};
    ResolutionTier tier{ResolutionTier::Hd720p};
    PortraitViewportMode portraitMode{PortraitViewportMode::Off};
    bool isIpadOrIos{false};
    std::uint32_t hudReservedHeightPx{56};
};

struct BackingSurfacePlan {
    std::uint32_t backingWidth{0};
    std::uint32_t backingHeight{0};
    std::uint32_t canvasCssX{0};
    std::uint32_t canvasCssY{0};
    std::uint32_t canvasCssWidth{0};
    std::uint32_t canvasCssHeight{0};
    double effectiveDpr{1.0};
    std::uint64_t vramRgba8Bytes{0};
    bool vramClamped{false};
};

class ResolutionScalingEngine {
public:
    static std::pair<std::uint32_t, std::uint32_t> tierDimensions(ResolutionTier tier) noexcept;
    static BackingSurfacePlan solveBackingSurface(const DisplaySurfaceRequest& req) noexcept;
    static double lanczos3Weight(double x) noexcept;
    static std::array<double, 6> lanczos3Taps(double fracOffset) noexcept;
};

} // namespace pra::visuals::resolution

#endif // PRA_RESOLUTION_SCALING_ENGINE_HPP

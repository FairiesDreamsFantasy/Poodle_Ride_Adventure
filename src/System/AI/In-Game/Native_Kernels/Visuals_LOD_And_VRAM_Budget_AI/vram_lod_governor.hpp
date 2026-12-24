// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (C++20 Header)

#ifndef PRA_AI_VRAM_HPP
#define PRA_AI_VRAM_HPP

#include <cstdint>

namespace pra::ai::vram {

enum class LodTier : std::uint8_t {
    Ultra = 0,
    High = 1,
    Medium = 2,
    Eco = 3
};

struct CanvasClampResult {
    std::uint32_t backing_w{0};
    std::uint32_t backing_h{0};
    double effective_dpr{1.0};
    std::uint64_t rgba8_bytes{0};
};

class VramLodGovernor {
public:
    static constexpr std::uint32_t kIPadMaxW = 1200U;
    static constexpr std::uint32_t kIPadMaxH = 800U;
    static constexpr double kIPadMaxDpr = 1.0;
    static constexpr double kDefaultTargetMs = 16.6666667;
    static constexpr std::uint64_t kDefaultCapBytes = 48ULL * 1024ULL * 1024ULL;

    explicit VramLodGovernor(std::uint64_t vram_cap_bytes = kDefaultCapBytes,
                             double target_frame_ms = kDefaultTargetMs) noexcept;

    [[nodiscard]] static std::uint64_t estimate_surface_bytes(std::uint32_t w, std::uint32_t h, bool with_mipmaps = false) noexcept;
    [[nodiscard]] static CanvasClampResult clamp_canvas(std::uint32_t css_w, std::uint32_t css_h, double device_dpr, bool is_ipados_safari) noexcept;
    [[nodiscard]] static double particle_budget_scale(LodTier tier) noexcept;

    bool allocate_surface(std::uint64_t bytes) noexcept;
    void release_surface(std::uint64_t bytes) noexcept;
    double step_frame(double frame_ms) noexcept;

    [[nodiscard]] LodTier tier() const noexcept { return tier_; }
    [[nodiscard]] double quality_scale() const noexcept { return quality_scale_; }
    [[nodiscard]] std::uint64_t used_bytes() const noexcept { return vram_used_bytes_; }
    [[nodiscard]] std::uint64_t cap_bytes() const noexcept { return vram_cap_bytes_; }

private:
    LodTier tier_{LodTier::High};
    double target_frame_ms_;
    double kp_{0.035};
    double ki_{0.008};
    double kd_{0.015};
    double integral_err_{0.0};
    double prev_err_{0.0};
    double quality_scale_{1.0};
    std::uint32_t downgrade_streak_{0};
    std::uint32_t upgrade_streak_{0};
    std::uint64_t vram_cap_bytes_;
    std::uint64_t vram_used_bytes_{0};
};

} // namespace pra::ai::vram

#endif // PRA_AI_VRAM_HPP

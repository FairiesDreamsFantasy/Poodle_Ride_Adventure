// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (C++20 Implementation)

#include "vram_lod_governor.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::vram {

VramLodGovernor::VramLodGovernor(std::uint64_t vram_cap_bytes, double target_frame_ms) noexcept
    : target_frame_ms_(target_frame_ms > 4.0 ? target_frame_ms : kDefaultTargetMs),
      vram_cap_bytes_(vram_cap_bytes > 0ULL ? vram_cap_bytes : kDefaultCapBytes) {}

std::uint64_t VramLodGovernor::estimate_surface_bytes(std::uint32_t w, std::uint32_t h, bool with_mipmaps) noexcept {
    const std::uint64_t base = static_cast<std::uint64_t>(w) * static_cast<std::uint64_t>(h) * 4ULL;
    return with_mipmaps ? ((base * 4ULL) / 3ULL) : base;
}

CanvasClampResult VramLodGovernor::clamp_canvas(std::uint32_t css_w, std::uint32_t css_h, double device_dpr, bool is_ipados_safari) noexcept {
    const double dpr = device_dpr > 0.5 ? device_dpr : 1.0;
    const double max_dpr = is_ipados_safari ? kIPadMaxDpr : 2.0;
    const double eff_dpr = std::min(dpr, max_dpr);

    double raw_w = static_cast<double>(css_w > 0U ? css_w : 320U) * eff_dpr;
    double raw_h = static_cast<double>(css_h > 0U ? css_h : 240U) * eff_dpr;

    const double cap_w = is_ipados_safari ? static_cast<double>(kIPadMaxW) : 2560.0;
    const double cap_h = is_ipados_safari ? static_cast<double>(kIPadMaxH) : 1440.0;

    if (raw_w > cap_w || raw_h > cap_h) {
        const double scale = std::min(cap_w / raw_w, cap_h / raw_h);
        raw_w *= scale;
        raw_h *= scale;
    }

    const auto bw = static_cast<std::uint32_t>(std::clamp(std::round(raw_w), 160.0, cap_w));
    const auto bh = static_cast<std::uint32_t>(std::clamp(std::round(raw_h), 120.0, cap_h));
    return CanvasClampResult{bw, bh, eff_dpr, estimate_surface_bytes(bw, bh, false)};
}

bool VramLodGovernor::allocate_surface(std::uint64_t bytes) noexcept {
    if ((vram_used_bytes_ + bytes) > vram_cap_bytes_) {
        return false;
    }
    vram_used_bytes_ += bytes;
    return true;
}

void VramLodGovernor::release_surface(std::uint64_t bytes) noexcept {
    vram_used_bytes_ = (vram_used_bytes_ >= bytes) ? (vram_used_bytes_ - bytes) : 0ULL;
}

double VramLodGovernor::step_frame(double frame_ms) noexcept {
    const double clamped_ms = std::clamp(frame_ms, 2.0, 200.0);
    const double err = (target_frame_ms_ - clamped_ms) / target_frame_ms_;
    integral_err_ = std::clamp(integral_err_ + err, -8.0, 8.0);
    const double deriv = err - prev_err_;
    prev_err_ = err;

    const double delta = (kp_ * err) + (ki_ * integral_err_) + (kd_ * deriv);
    quality_scale_ = std::clamp(quality_scale_ + delta, 0.50, 1.00);

    const double pressure = static_cast<double>(vram_used_bytes_) / static_cast<double>(vram_cap_bytes_);
    if (clamped_ms > (target_frame_ms_ * 1.18) || pressure > 0.85) {
        downgrade_streak_ += 1U;
        upgrade_streak_ = 0U;
        if (downgrade_streak_ >= 12U && tier_ != LodTier::Eco) {
            tier_ = static_cast<LodTier>(static_cast<std::uint8_t>(tier_) + 1U);
            downgrade_streak_ = 0U;
        }
    } else if (clamped_ms < (target_frame_ms_ * 0.84) && pressure < 0.65) {
        upgrade_streak_ += 1U;
        downgrade_streak_ = 0U;
        if (upgrade_streak_ >= 45U && tier_ != LodTier::Ultra) {
            tier_ = static_cast<LodTier>(static_cast<std::uint8_t>(tier_) - 1U);
            upgrade_streak_ = 0U;
        }
    } else {
        downgrade_streak_ = 0U;
        upgrade_streak_ = 0U;
    }
    return quality_scale_;
}

double VramLodGovernor::particle_budget_scale(LodTier tier) noexcept {
    switch (tier) {
        case LodTier::Ultra:  return 1.00;
        case LodTier::High:   return 0.80;
        case LodTier::Medium: return 0.55;
        case LodTier::Eco:    return 0.30;
    }
    return 0.55;
}

} // namespace pra::ai::vram

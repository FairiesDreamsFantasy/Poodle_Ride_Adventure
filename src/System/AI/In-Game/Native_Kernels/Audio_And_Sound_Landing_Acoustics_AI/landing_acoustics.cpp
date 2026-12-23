// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (C++20 Implementation)

#include "landing_acoustics.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::landing {

namespace {

constexpr std::array<SurfaceSpec, LandingAcousticsEngine::kSurfaceCount> kSurfaceTable = {{
    { SurfaceId::HardwoodOak,      2.90, 0.34, 0.56, 0.00, 3.8, 210.0, false },
    { SurfaceId::HardwoodCedar,    2.15, 0.31, 0.58, 0.00, 4.4, 185.0, false },
    { SurfaceId::MarblePolished,  15.20, 0.58, 0.22, 0.00, 1.4, 680.0, false },
    { SurfaceId::TravertineStone, 11.80, 0.50, 0.44, 0.04, 1.6, 540.0, false },
    { SurfaceId::CeramicTile,     12.40, 0.52, 0.38, 0.00, 1.8, 610.0, false },
    { SurfaceId::PorcelainGlazed, 13.60, 0.55, 0.26, 0.00, 1.7, 660.0, false },
    { SurfaceId::PlushCarpet,      0.28, 0.08, 0.88, 0.05, 0.8,  95.0, false },
    { SurfaceId::WovenRug,         0.42, 0.12, 0.82, 0.06, 1.0, 115.0, false },
    { SurfaceId::ConcreteSmooth,   9.60, 0.48, 0.52, 0.02, 1.2, 460.0, false },
    { SurfaceId::ConcreteBrushed,  9.20, 0.44, 0.72, 0.08, 1.2, 430.0, true  },
    { SurfaceId::SlateDry,        11.10, 0.49, 0.48, 0.02, 1.5, 520.0, true  },
    { SurfaceId::SlateWet,        11.40, 0.46, 0.19, 0.12, 1.5, 560.0, true  },
    { SurfaceId::SteelDeck,       45.60, 0.62, 0.34, 0.00, 6.2, 740.0, false },
    { SurfaceId::ElevatorSteel,   44.80, 0.60, 0.32, 0.00, 5.8, 710.0, false },
    { SurfaceId::GlassSkyRamp,    14.50, 0.64, 0.24, 0.00, 4.9, 820.0, false },
    { SurfaceId::LinoleumKitchen,  1.85, 0.26, 0.42, 0.00, 1.6, 240.0, false },
    { SurfaceId::ShortGrass,       0.55, 0.14, 0.76, 0.18, 0.9, 125.0, true  },
    { SurfaceId::TallMeadowGrass,  0.40, 0.10, 0.80, 0.34, 0.8, 110.0, true  },
    { SurfaceId::PackedDirt,       1.45, 0.20, 0.68, 0.26, 1.1, 175.0, true  },
    { SurfaceId::LooseSoil,        0.72, 0.11, 0.64, 0.58, 0.9, 140.0, true  },
    { SurfaceId::FineGravel,       1.90, 0.18, 0.54, 0.84, 1.1, 390.0, true  },
    { SurfaceId::CoarseGravel,     2.60, 0.22, 0.50, 0.96, 1.2, 440.0, true  },
    { SurfaceId::DrySand,          0.62, 0.07, 0.58, 0.88, 0.7, 160.0, true  },
    { SurfaceId::WetSand,          1.65, 0.15, 0.62, 0.42, 0.9, 205.0, true  },
    { SurfaceId::Cobblestone,     10.40, 0.46, 0.60, 0.10, 1.4, 495.0, true  },
    { SurfaceId::BrickPaver,       7.80, 0.41, 0.66, 0.08, 1.4, 420.0, true  },
    { SurfaceId::WoodPorchHollow,  2.30, 0.33, 0.60, 0.04, 6.4, 155.0, true  },
    { SurfaceId::WoodBridgePlank,  2.55, 0.35, 0.62, 0.05, 5.9, 170.0, true  },
    { SurfaceId::AutumnLeaves,     0.34, 0.09, 0.46, 0.92, 0.8, 290.0, true  },
    { SurfaceId::PowderSnow,       0.22, 0.05, 0.36, 0.78, 0.6, 130.0, true  },
    { SurfaceId::IceSheet,         3.50, 0.54, 0.09, 0.06, 2.6, 790.0, true  },
    { SurfaceId::GardenMulch,      0.48, 0.10, 0.70, 0.74, 0.9, 165.0, true  }
}};

} // namespace

std::optional<SurfaceSpec> LandingAcousticsEngine::get_surface(SurfaceId id) noexcept {
    const auto idx = static_cast<std::size_t>(id);
    if (idx >= kSurfaceTable.size()) {
        return std::nullopt;
    }
    return kSurfaceTable[idx];
}

double LandingAcousticsEngine::reflection_coeff(double z_paw_mrayl, double z_surface_mrayl) noexcept {
    const double zp = z_paw_mrayl > 0.05 ? z_paw_mrayl : 1.55;
    const double zs = z_surface_mrayl > 0.05 ? z_surface_mrayl : 0.05;
    return std::fabs((zs - zp) / (zs + zp));
}

LandingProfile LandingAcousticsEngine::synthesize(const LandingInput& input) noexcept {
    LandingProfile out{};
    if (input.is_babylonian_character) {
        return out;
    }
    if (input.gameplay_paused_or_exiting) {
        out.cancelled = true;
        return out;
    }
    const auto spec_opt = get_surface(input.surface);
    if (!spec_opt.has_value()) {
        return out;
    }
    const SurfaceSpec& spec = *spec_opt;

    const double v_vert = std::fabs(input.vertical_speed_fps);
    const double v_horiz = std::fabs(input.horizontal_speed_fps);
    const double mass_total = std::clamp(input.poodle_mass_lb + input.rider_mass_lb, 25.0, 320.0);
    const double impact_energy = std::clamp((v_vert / 18.0) * std::sqrt(mass_total / 120.0), 0.12, 1.35);
    const double stiffness_scale = 0.65 + (0.55 * reflection_coeff(1.55, spec.impedance_mrayl));

    out.allowed = true;
    out.forelimb_gain = std::clamp(impact_energy * kForeLoadShare * stiffness_scale * 1.30, 0.08, 1.00);
    out.hindlimb_gain = std::clamp(impact_energy * kHindLoadShare * stiffness_scale * 1.30, 0.05, 0.85);

    const double base_delay = input.is_running_jump ? 44.0 : 72.0;
    const double speed_comp = std::clamp(v_horiz * 1.15, 0.0, 28.0);
    out.hindlimb_delay_ms = std::clamp(base_delay - speed_comp, 32.0, 95.0);

    const double horiz_norm = std::clamp(v_horiz / 24.0, 0.0, 1.25);
    out.braking_shear_gain = std::clamp(spec.friction_mu * horiz_norm * impact_energy * 0.72, 0.0, 0.90);

    const double scatter_raw = spec.granular_factor * ((0.55 * impact_energy) + (0.45 * horiz_norm));
    out.granular_scatter_gain = std::clamp(scatter_raw, 0.0, 0.95);
    out.granular_burst_count = scatter_raw > 0.08
        ? static_cast<std::uint32_t>(std::clamp(std::round(2.0 + (scatter_raw * 9.0)), 2.0, 12.0))
        : 0U;

    if (spec.friction_mu < 0.30 && v_horiz > 4.0) {
        const double slip_ratio = (0.30 - spec.friction_mu) / 0.30;
        out.micro_skid_gain = std::clamp(slip_ratio * horiz_norm * 0.85, 0.05, 0.80);
        out.micro_skid_ms = std::clamp(55.0 + (slip_ratio * v_horiz * 8.5), 55.0, 240.0);
    }

    out.modal_center_hz = spec.modal_freq_hz * (0.94 + (0.12 * std::clamp(impact_energy, 0.0, 1.0)));
    out.modal_q = spec.hollow_q;
    out.lowpass_cutoff_hz = std::clamp(900.0 + (spec.impedance_mrayl * 240.0) + (spec.granular_factor * 2800.0),
                                       950.0, 11500.0);
    return out;
}

void LandingAcousticsEngine::cancel_if_paused(LandingProfile& profile, bool paused_or_exiting) noexcept {
    if (!paused_or_exiting) {
        return;
    }
    profile.cancelled = true;
    profile.forelimb_gain = 0.0;
    profile.hindlimb_gain = 0.0;
    profile.braking_shear_gain = 0.0;
    profile.granular_scatter_gain = 0.0;
    profile.granular_burst_count = 0U;
    profile.micro_skid_gain = 0.0;
    profile.micro_skid_ms = 0.0;
}

} // namespace pra::ai::landing

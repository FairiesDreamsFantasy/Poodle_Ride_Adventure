// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (C++20 Implementation)

#include "reverb_control.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::reverb {

double ReverbAdaptationEngine::air_attenuation_m(double humidity_pct) noexcept {
    const double rh = std::clamp(humidity_pct, 10.0, 95.0);
    const double dry_excess = (100.0 - rh) / 90.0;
    return 0.0012 + (0.0048 * dry_excess * dry_excess);
}

bool ReverbAdaptationEngine::is_dry_bypass(const RoomGeometry& geom) noexcept {
    if (geom.zone_class == ZoneClass::PorchOpen ||
        geom.zone_class == ZoneClass::ArchwayPortal ||
        geom.zone_class == ZoneClass::OutdoorGarden ||
        geom.zone_class == ZoneClass::MeditationHall) {
        return true;
    }
    return geom.open_aperture_ratio >= 0.42;
}

ReverbSolution ReverbAdaptationEngine::solve_cavity(const RoomGeometry& geom) noexcept {
    ReverbSolution sol{};
    const double lx = std::clamp(geom.length_ft, 6.0, 2000.0) * kFtToMeters;
    const double ly = std::clamp(geom.width_ft, 6.0, 2000.0) * kFtToMeters;
    const double lz = std::clamp(geom.height_ft, 7.0, 240.0) * kFtToMeters;

    const double vol = lx * ly * lz;
    const double area_floor = lx * ly;
    const double area_walls = 2.0 * (lx + ly) * lz;
    const double total_area = (2.0 * area_floor) + area_walls;

    const double a_floor = std::clamp(geom.floor_alpha, 0.01, 0.98);
    const double a_wall = std::clamp(geom.wall_alpha, 0.01, 0.98);
    const double a_ceil = std::clamp(geom.ceiling_alpha, 0.01, 0.98);
    const double open_r = std::clamp(geom.open_aperture_ratio, 0.0, 0.95);

    const double closed_alpha = ((area_floor * a_floor) + (area_walls * a_wall) + (area_floor * a_ceil)) / total_area;
    const double eff_alpha = std::clamp(((1.0 - open_r) * closed_alpha) + (open_r * 0.99), 0.02, 0.985);

    sol.volume_m3 = vol;
    sol.surface_area_m2 = total_area;
    sol.mean_alpha = eff_alpha;

    if (is_dry_bypass(geom)) {
        sol.dry_bypass = true;
        return sol;
    }

    const double m_air = air_attenuation_m(geom.humidity_pct);
    const double denom = (-total_area * std::log(1.0 - eff_alpha)) + (4.0 * m_air * vol);
    const double rt60 = std::clamp(denom > 1e-6 ? ((kEyringConstant * vol) / denom) : 0.25, 0.12, 4.80);

    const double mean_free_path = (4.0 * vol) / total_area;
    sol.dry_bypass = false;
    sol.rt60_sec = rt60;
    sol.predelay_ms = std::clamp((mean_free_path / kSpeedOfSoundMs) * 1000.0, 4.0, 68.0);
    sol.wet_gain = std::clamp((1.0 - eff_alpha) * (0.14 + (0.16 * std::log1p(rt60))), 0.04, 0.52);
    sol.damping_hz = std::clamp(8800.0 - (eff_alpha * 5400.0) - (m_air * 320000.0), 1800.0, 9200.0);
    sol.schroeder_hz = 2000.0 * std::sqrt(rt60 / vol);
    sol.critical_dist_m = 0.057 * std::sqrt(vol / rt60);
    return sol;
}

BarkEchoPlan ReverbAdaptationEngine::compute_bark_echo(CraftedPoodleEcho poodle, const ReverbSolution& sol) noexcept {
    BarkEchoPlan plan{};
    if (poodle == CraftedPoodleEcho::AnninneAmelia) {
        plan.primary_delay_ms = 120.0;
        plan.secondary_delay_ms = 250.0;
    } else {
        plan.primary_delay_ms = 150.0;
        plan.secondary_delay_ms = 300.0;
    }
    if (sol.dry_bypass || sol.rt60_sec < 0.20) {
        return plan;
    }
    const double scale = std::clamp((sol.rt60_sec - 0.15) / 2.20, 0.10, 1.00);
    plan.echo_active = true;
    plan.primary_gain = std::clamp(0.32 * scale, 0.04, 0.36);
    plan.secondary_gain = std::clamp(0.16 * scale, 0.02, 0.20);
    plan.feedback_limit = std::clamp(0.28 * scale, 0.05, 0.34);
    return plan;
}

} // namespace pra::ai::reverb

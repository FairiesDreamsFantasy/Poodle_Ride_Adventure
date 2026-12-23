// SPDX-License-Identifier: GPL-3.0-or-later
#include "jump_surface_readiness.hpp"

#include <algorithm>
#include <cmath>

namespace pra::poodles::jump {

namespace {

constexpr std::array<SurfaceSpec, 32> kSurfaces{{
    {10.50, 0.42, 0.34, 0.08, true,  false, true},  { 9.80, 0.40, 0.38, 0.09, true,  false, true},
    { 2.90, 0.32, 0.62, 0.22, true,  false, false}, { 2.20, 0.28, 0.64, 0.26, true,  false, false},
    {11.20, 0.44, 0.56, 0.07, true,  false, false}, {13.80, 0.46, 0.58, 0.06, false, false, false},
    { 7.40, 0.35, 0.72, 0.14, false, false, false}, { 0.65, 0.12, 0.78, 0.64, false, false, false},
    { 0.42, 0.06, 0.74, 0.78, false, true,  false}, { 1.85, 0.16, 0.75, 0.48, false, true,  false},
    { 1.35, 0.10, 0.66, 0.68, false, true,  false}, { 0.92, 0.05, 0.62, 0.82, false, true,  false},
    { 0.58, 0.07, 0.44, 0.76, false, true,  false}, { 3.10, 0.48, 0.09, 0.05, false, false, true},
    { 0.75, 0.04, 0.38, 0.86, false, true,  false}, { 0.85, 0.14, 0.84, 0.58, true,  false, false},
    { 0.48, 0.09, 0.88, 0.74, true,  false, false}, { 1.45, 0.36, 0.92, 0.44, true,  false, false},
    {45.00, 0.52, 0.48, 0.04, true,  false, false}, {18.40, 0.39, 0.68, 0.11, true,  false, false},
    { 8.10, 0.38, 0.76, 0.10, false, false, false}, { 9.10, 0.36, 0.70, 0.12, false, false, false},
    { 4.60, 0.24, 0.46, 0.32, false, false, false}, { 6.90, 0.34, 0.54, 0.15, true,  false, false},
    { 0.72, 0.22, 0.79, 0.54, true,  false, false}, { 3.15, 0.33, 0.58, 0.20, true,  false, false},
    { 7.80, 0.37, 0.80, 0.12, false, false, false}, { 2.10, 0.15, 0.60, 0.56, false, true,  false},
    { 0.52, 0.08, 0.28, 0.68, false, false, true},  { 1.48, 0.02, 0.24, 0.90, false, false, true},
    { 2.55, 0.30, 0.65, 0.25, false, false, false}, { 0.36, 0.11, 0.85, 0.80, true,  false, false}
}};

} // namespace

SurfaceSpec JumpSurfaceSolver::getSurface(std::uint32_t id) noexcept {
    return kSurfaces[id < 32u ? id : 0u];
}

JumpLaunchSpec JumpSurfaceSolver::computeLaunch(JumpKind kind, bool isCrafted, double gaitPeriodMs) noexcept {
    if (!isCrafted) return JumpLaunchSpec{};
    const double boost = (gaitPeriodMs > 100.0 && gaitPeriodMs <= 310.0) ? 1.08 : 1.0;
    double vx = 0.0, vy = 4.35 * boost;
    if (kind == JumpKind::StandardForward) {
        vx = 4.20 * boost;
        vy = 4.80 * boost;
    } else if (kind == JumpKind::Running) {
        vx = kVRef * boost;
        vy = 5.60 * boost;
    }
    const double t = (2.0 * vy) / kGravity;
    return JumpLaunchSpec{vx, vy, (vy * vy) / (2.0 * kGravity), t, vx * t};
}

LandingPhysics JumpSurfaceSolver::computeLanding(
    const JumpLaunchSpec& launch,
    std::uint32_t surfaceId,
    double massKg,
    double gaitPeriodMs,
    bool pauseOrExitGuard
) noexcept {
    if (pauseOrExitGuard || launch.vy0Mps <= 0.0) return LandingPhysics{};
    const auto mat = getSurface(surfaceId);
    const double m = std::max(massKg, 2.0);
    const double tg = (gaitPeriodMs > 100.0) ? gaitPeriodMs * 0.001 : 0.400;
    const double ke = 0.5 * m * launch.vy0Mps * launch.vy0Mps;
    const double stiff = (0.4 + 0.12 * mat.impedanceRayl1e6) * (1.0 - 0.55 * mat.modalDamping);
    const double peak = m * kGravity + std::sqrt(std::max(0.0, ke * 650.0 * stiff));
    return LandingPhysics{
        .forelimbEnergyJ = kForelimbShare * ke,
        .hindlimbEnergyJ = kHindlimbShare * ke,
        .hindlimbDelayS = tg * (0.115 + 0.085 * (launch.vx0Mps / kVRef)),
        .hertzianPeakN = peak,
        .brakingShearN = mat.frictionMu * peak * std::min(1.0, launch.vx0Mps / kVRef),
        .microSkidRisk = mat.slick && launch.vx0Mps > 2.5,
        .granularScatter = mat.granular
    };
}

} // namespace pra::poodles::jump

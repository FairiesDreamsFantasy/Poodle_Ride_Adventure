// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>
#include "hwvirt_cpu_cycle_budget_scheduler.h"

namespace poodleride::system::hwvirt_cpu_cycle_budget_scheduler {

struct KernelSnapshot final {
    double primary_score{0.0};
    double damped_response{0.0};
    double normalized_margin{0.0};
    std::uint32_t signature_hash{0U};
    bool compliant{false};
};

class Engine final {
public:
    static constexpr double kConstPrimary = PRA_HWV_CPU_ALPHA_CONST;
    static constexpr double kConstDenominator = PRA_HWV_CPU_BETA_CONST;
    static constexpr double kConstMarginBias = PRA_HWV_CPU_GAMMA_CONST;

    static KernelSnapshot evaluate(double alpha, double beta, double gamma) noexcept;
    static double meanEnergy(const std::array<double, 4> &samples, double weight) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::system::hwvirt_cpu_cycle_budget_scheduler

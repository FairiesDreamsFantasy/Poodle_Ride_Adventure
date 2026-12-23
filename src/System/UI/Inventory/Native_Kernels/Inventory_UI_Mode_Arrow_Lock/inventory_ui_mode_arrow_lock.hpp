// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>
#include "inventory_ui_mode_arrow_lock.h"

namespace poodleride::system::inventoryarrowlock {

struct KernelSnapshot final {
    double primary_score{0.0};
    double damped_response{0.0};
    double normalized_margin{0.0};
    std::uint32_t signature_hash{0U};
    bool compliant{false};
};

class Engine final {
public:
    static constexpr double kConstPrimary = PRA_UI_INV_COLS;
    static constexpr double kConstDenominator = PRA_UI_INV_ROWS;
    static constexpr double kConstMarginBias = PRA_UI_INV_LOCK;

    static KernelSnapshot evaluate(double alpha, double beta, double gamma) noexcept;
    static double meanEnergy(const std::array<double, 4> &samples, double weight) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::system::inventoryarrowlock

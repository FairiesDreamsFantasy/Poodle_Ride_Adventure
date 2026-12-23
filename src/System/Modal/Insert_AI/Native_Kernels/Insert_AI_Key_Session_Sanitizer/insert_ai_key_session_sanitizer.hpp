// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>
#include "insert_ai_key_session_sanitizer.h"

namespace poodleride::system::insertaisanitizer {

struct KernelSnapshot final {
    double primary_score{0.0};
    double damped_response{0.0};
    double normalized_margin{0.0};
    std::uint32_t signature_hash{0U};
    bool compliant{false};
};

class Engine final {
public:
    static constexpr double kConstPrimary = PRA_MOD_IAI_MIN_LEN;
    static constexpr double kConstDenominator = PRA_MOD_IAI_MAX_LEN;
    static constexpr double kConstMarginBias = PRA_MOD_IAI_TTL;

    static KernelSnapshot evaluate(double alpha, double beta, double gamma) noexcept;
    static double meanEnergy(const std::array<double, 4> &samples, double weight) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::system::insertaisanitizer

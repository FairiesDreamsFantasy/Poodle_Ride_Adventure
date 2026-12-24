/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file hardware_virt_boot_verifier.hpp
 * @brief C++20 scientific boot verifier and Zero-Fallback character auditor.
 */

#ifndef PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_HPP
#define PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_HPP

#include <cstdint>
#include <optional>
#include "hardware_virt_boot_verifier.h"

namespace pra::engine::boot {

class ScientificBootVerifier {
public:
    static bool execute_boot(const PraHardwareProfile &hw, PraVirtualizationBudget &out_budget) noexcept;
    static std::optional<PraDisambiguationRecord> disambiguate(std::uint32_t character_id) noexcept;
    static bool audit_zero_fallback() noexcept;
    static double estimate_canvas_ram_mb(double w, double h, double dpr, std::uint32_t buffers = 2u) noexcept;
};

} // namespace pra::engine::boot

#endif /* PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_HPP */

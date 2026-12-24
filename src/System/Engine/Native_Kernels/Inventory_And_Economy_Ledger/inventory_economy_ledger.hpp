/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file inventory_economy_ledger.hpp
 * @brief C++20 typed Inventory & Double-Entry Economy Ledger engine.
 */

#ifndef PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_HPP
#define PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_HPP

#include <cstdint>
#include "inventory_economy_ledger.h"

namespace pra::engine::economy {

class InventoryContainer {
public:
    explicit InventoryContainer(std::uint32_t max_weight_grams = 12000u) noexcept;

    std::uint16_t add_item(const PraItemSpec &spec, std::uint16_t qty) noexcept;
    bool remove_item(std::uint32_t item_id, std::uint16_t qty) noexcept;
    std::uint32_t count_item(std::uint32_t item_id) const noexcept;
    bool swap_slots(std::uint32_t a, std::uint32_t b) noexcept;
    void compact() noexcept;

    PraCareBuffSummary evaluate_care_buffs(double base_happiness, double grooming_freshness) const noexcept;
    std::uint64_t total_weight_grams() const noexcept { return container_.total_weight_grams; }
    std::uint32_t used_slots() const noexcept { return container_.used_slots; }

private:
    PraInventoryContainer container_{};
};

class EconomyLedger {
public:
    explicit EconomyLedger(std::int64_t starting_coins = 0) noexcept;

    bool credit(std::int64_t amount, std::uint32_t reason_code, std::uint32_t item_id = 0u) noexcept;
    bool debit(std::int64_t amount, std::uint32_t reason_code, std::uint32_t item_id = 0u) noexcept;
    bool verify_invariant() const noexcept;

    std::int64_t balance() const noexcept { return ledger_.balance_coins; }
    std::uint64_t digest() const noexcept { return ledger_.rolling_digest; }

private:
    std::int64_t starting_coins_{0};
    PraEconomyLedger ledger_{};
};

} // namespace pra::engine::economy

#endif /* PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_HPP */

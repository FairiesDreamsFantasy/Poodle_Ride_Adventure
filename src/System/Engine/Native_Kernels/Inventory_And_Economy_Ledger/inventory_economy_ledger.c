/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file inventory_economy_ledger.c
 * @brief Deterministic C11 inventory container, double-entry coin ledger with
 *        FNV-1a rolling digest, and care/encumbrance buff solver.
 */

#include "inventory_economy_ledger.h"
#include <string.h>

#define PRA_FNV_OFFSET_64 14695981039346656037ULL
#define PRA_FNV_PRIME_64  1099511628211ULL

static uint64_t fnv64_mix_u64(uint64_t hash, uint64_t value) {
    for (int i = 0; i < 8; ++i) {
        uint8_t byte = (uint8_t)((value >> (i * 8)) & 0xFFu);
        hash ^= (uint64_t)byte;
        hash *= PRA_FNV_PRIME_64;
    }
    return hash;
}

int32_t pra_inv_init(PraInventoryContainer *inv, uint32_t max_weight_grams) {
    if (!inv || max_weight_grams == 0u) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    memset(inv, 0, sizeof(*inv));
    inv->max_weight_grams = max_weight_grams;
    return PRA_INV_ERR_OK;
}

int32_t pra_inv_recalculate_metrics(PraInventoryContainer *inv) {
    if (!inv) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    uint32_t used = 0u;
    uint64_t weight = 0ULL;
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS; ++i) {
        if (inv->slots[i].item_id != 0u && inv->slots[i].quantity > 0u) {
            used++;
            weight += (uint64_t)inv->slots[i].quantity * (uint64_t)inv->slots[i].unit_weight_grams;
        } else {
            memset(&inv->slots[i], 0, sizeof(PraInventorySlot));
        }
    }
    inv->used_slots = used;
    inv->total_weight_grams = weight;
    return PRA_INV_ERR_OK;
}

int32_t pra_inv_add_item(PraInventoryContainer *inv,
                         const PraItemSpec *spec,
                         uint16_t qty,
                         uint16_t *out_added) {
    if (!inv || !spec || spec->item_id == 0u || spec->max_stack == 0u || qty == 0u) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    uint16_t remaining = qty;
    uint16_t added_total = 0u;

    /* Pass 1: fill existing partial stacks */
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS && remaining > 0u; ++i) {
        PraInventorySlot *s = &inv->slots[i];
        if (s->item_id == spec->item_id && s->quantity < s->max_stack) {
            uint16_t room = (uint16_t)(s->max_stack - s->quantity);
            uint16_t take = (remaining < room) ? remaining : room;
            s->quantity = (uint16_t)(s->quantity + take);
            remaining = (uint16_t)(remaining - take);
            added_total = (uint16_t)(added_total + take);
        }
    }

    /* Pass 2: allocate empty slots */
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS && remaining > 0u; ++i) {
        PraInventorySlot *s = &inv->slots[i];
        if (s->item_id == 0u) {
            uint16_t take = (remaining < spec->max_stack) ? remaining : spec->max_stack;
            s->item_id = spec->item_id;
            s->category = spec->category;
            s->quantity = take;
            s->max_stack = spec->max_stack;
            s->unit_weight_grams = spec->unit_weight_grams;
            s->locked = spec->non_droppable ? 1u : 0u;
            remaining = (uint16_t)(remaining - take);
            added_total = (uint16_t)(added_total + take);
        }
    }

    pra_inv_recalculate_metrics(inv);
    if (out_added) {
        *out_added = added_total;
    }
    return (remaining == 0u) ? PRA_INV_ERR_OK : PRA_INV_ERR_NO_SPACE;
}

uint32_t pra_inv_count_item(const PraInventoryContainer *inv, uint32_t item_id) {
    if (!inv || item_id == 0u) {
        return 0u;
    }
    uint32_t total = 0u;
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS; ++i) {
        if (inv->slots[i].item_id == item_id) {
            total += inv->slots[i].quantity;
        }
    }
    return total;
}

int32_t pra_inv_remove_item(PraInventoryContainer *inv, uint32_t item_id, uint16_t qty) {
    if (!inv || item_id == 0u || qty == 0u) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    /* Verify sufficient unlocked quantity before mutating (atomic semantics) */
    uint32_t available = 0u;
    int32_t saw_locked = 0;
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS; ++i) {
        if (inv->slots[i].item_id == item_id) {
            if (inv->slots[i].locked) {
                saw_locked = 1;
            } else {
                available += inv->slots[i].quantity;
            }
        }
    }
    if (available < (uint32_t)qty) {
        return saw_locked ? PRA_INV_ERR_LOCKED_KEY_ITEM : PRA_INV_ERR_INSUFFICIENT;
    }

    uint16_t remaining = qty;
    for (int32_t i = PRA_INV_MAX_SLOTS - 1; i >= 0 && remaining > 0u; --i) {
        PraInventorySlot *s = &inv->slots[i];
        if (s->item_id == item_id && !s->locked) {
            uint16_t drop = (s->quantity < remaining) ? s->quantity : remaining;
            s->quantity = (uint16_t)(s->quantity - drop);
            remaining = (uint16_t)(remaining - drop);
            if (s->quantity == 0u) {
                memset(s, 0, sizeof(*s));
            }
        }
    }
    pra_inv_recalculate_metrics(inv);
    return PRA_INV_ERR_OK;
}

int32_t pra_inv_swap_slots(PraInventoryContainer *inv, uint32_t slot_a, uint32_t slot_b) {
    if (!inv) return PRA_INV_ERR_INVALID_ARG;
    if (slot_a >= PRA_INV_MAX_SLOTS || slot_b >= PRA_INV_MAX_SLOTS) {
        return PRA_INV_ERR_OUT_OF_RANGE;
    }
    if (slot_a == slot_b) {
        return PRA_INV_ERR_OK;
    }
    PraInventorySlot tmp = inv->slots[slot_a];
    inv->slots[slot_a] = inv->slots[slot_b];
    inv->slots[slot_b] = tmp;
    return PRA_INV_ERR_OK;
}

int32_t pra_inv_compact(PraInventoryContainer *inv) {
    if (!inv) return PRA_INV_ERR_INVALID_ARG;
    /* Merge identical item stacks, then shift occupied slots left */
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS; ++i) {
        PraInventorySlot *dst = &inv->slots[i];
        if (dst->item_id == 0u || dst->quantity >= dst->max_stack) continue;
        for (uint32_t j = i + 1u; j < PRA_INV_MAX_SLOTS && dst->quantity < dst->max_stack; ++j) {
            PraInventorySlot *src = &inv->slots[j];
            if (src->item_id == dst->item_id && src->locked == dst->locked) {
                uint16_t room = (uint16_t)(dst->max_stack - dst->quantity);
                uint16_t move = (src->quantity < room) ? src->quantity : room;
                dst->quantity = (uint16_t)(dst->quantity + move);
                src->quantity = (uint16_t)(src->quantity - move);
                if (src->quantity == 0u) {
                    memset(src, 0, sizeof(*src));
                }
            }
        }
    }
    uint32_t write_idx = 0u;
    for (uint32_t read_idx = 0u; read_idx < PRA_INV_MAX_SLOTS; ++read_idx) {
        if (inv->slots[read_idx].item_id != 0u && inv->slots[read_idx].quantity > 0u) {
            if (write_idx != read_idx) {
                inv->slots[write_idx] = inv->slots[read_idx];
                memset(&inv->slots[read_idx], 0, sizeof(PraInventorySlot));
            }
            write_idx++;
        }
    }
    pra_inv_recalculate_metrics(inv);
    return PRA_INV_ERR_OK;
}

int32_t pra_ledger_init(PraEconomyLedger *ledger, int64_t starting_coins) {
    if (!ledger || starting_coins < 0) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    memset(ledger, 0, sizeof(*ledger));
    ledger->balance_coins = starting_coins;
    ledger->next_tx_id = 1ULL;
    ledger->rolling_digest = fnv64_mix_u64(PRA_FNV_OFFSET_64, (uint64_t)starting_coins);
    return PRA_INV_ERR_OK;
}

static void ledger_record_tx(PraEconomyLedger *ledger, int64_t delta, uint32_t reason_code, uint32_t item_id) {
    uint64_t tx_id = ledger->next_tx_id++;
    uint64_t d = ledger->rolling_digest;
    d = fnv64_mix_u64(d, tx_id);
    d = fnv64_mix_u64(d, (uint64_t)delta);
    d = fnv64_mix_u64(d, (uint64_t)ledger->balance_coins);
    d = fnv64_mix_u64(d, ((uint64_t)reason_code << 32) | (uint64_t)item_id);
    ledger->rolling_digest = d;

    uint32_t pos = (ledger->history_head + ledger->history_count) % PRA_INV_MAX_HISTORY;
    if (ledger->history_count == PRA_INV_MAX_HISTORY) {
        ledger->history_head = (ledger->history_head + 1u) % PRA_INV_MAX_HISTORY;
    } else {
        ledger->history_count++;
    }
    ledger->history[pos].tx_id = tx_id;
    ledger->history[pos].delta_coins = delta;
    ledger->history[pos].balance_after = ledger->balance_coins;
    ledger->history[pos].reason_code = reason_code;
    ledger->history[pos].item_id = item_id;
    ledger->history[pos].rolling_digest = d;
}

int32_t pra_ledger_credit(PraEconomyLedger *ledger, int64_t amount, uint32_t reason_code, uint32_t item_id) {
    if (!ledger || amount <= 0) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    if (ledger->balance_coins > INT64_MAX - amount || ledger->lifetime_earned > INT64_MAX - amount) {
        return PRA_INV_ERR_OVERFLOW;
    }
    ledger->balance_coins += amount;
    ledger->lifetime_earned += amount;
    ledger_record_tx(ledger, amount, reason_code, item_id);
    return PRA_INV_ERR_OK;
}

int32_t pra_ledger_debit(PraEconomyLedger *ledger, int64_t amount, uint32_t reason_code, uint32_t item_id) {
    if (!ledger || amount <= 0) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    if (ledger->balance_coins < amount) {
        return PRA_INV_ERR_INSUFFICIENT;
    }
    if (ledger->lifetime_spent > INT64_MAX - amount) {
        return PRA_INV_ERR_OVERFLOW;
    }
    ledger->balance_coins -= amount;
    ledger->lifetime_spent += amount;
    ledger_record_tx(ledger, -amount, reason_code, item_id);
    return PRA_INV_ERR_OK;
}

int32_t pra_ledger_verify_invariant(const PraEconomyLedger *ledger, int64_t starting_coins) {
    if (!ledger || starting_coins < 0) {
        return 0;
    }
    int64_t expected = starting_coins + ledger->lifetime_earned - ledger->lifetime_spent;
    return (ledger->balance_coins == expected && ledger->balance_coins >= 0) ? 1 : 0;
}

int32_t pra_care_evaluate_buffs(const PraInventoryContainer *inv,
                                double base_happiness,
                                double grooming_freshness,
                                PraCareBuffSummary *out_summary) {
    if (!inv || !out_summary) {
        return PRA_INV_ERR_INVALID_ARG;
    }
    memset(out_summary, 0, sizeof(*out_summary));

    uint32_t treats = 0u;
    uint32_t grooming = 0u;
    uint32_t ribbons = 0u;
    for (uint32_t i = 0u; i < PRA_INV_MAX_SLOTS; ++i) {
        if (inv->slots[i].item_id == 0u) continue;
        if (inv->slots[i].category == PRA_ITEM_CAT_TREAT)    treats += inv->slots[i].quantity;
        if (inv->slots[i].category == PRA_ITEM_CAT_GROOMING) grooming += inv->slots[i].quantity;
        if (inv->slots[i].category == PRA_ITEM_CAT_RIBBON)   ribbons += inv->slots[i].quantity;
    }

    double ratio = (inv->max_weight_grams > 0u)
        ? ((double)inv->total_weight_grams / (double)inv->max_weight_grams)
        : 0.0;
    int32_t over = (ratio > 1.0) ? 1 : 0;

    double happy = base_happiness + 0.015 * (double)(treats < 10u ? treats : 10u)
                                  + 0.025 * (double)(ribbons < 6u ? ribbons : 6u);
    if (happy < 0.0) happy = 0.0;
    if (happy > 1.0) happy = 1.0;

    double sheen = grooming_freshness * (1.0 + 0.08 * (double)(grooming < 4u ? grooming : 4u));
    if (sheen < 0.0) sheen = 0.0;
    if (sheen > 1.35) sheen = 1.35;

    double regen = (1.0 + 0.25 * happy) * (over ? 0.65 : 1.0);

    out_summary->stamina_regen_mult = regen;
    out_summary->coat_sheen_bonus = sheen;
    out_summary->happiness_index = happy;
    out_summary->encumbrance_ratio = ratio;
    out_summary->overencumbered = over;
    return PRA_INV_ERR_OK;
}

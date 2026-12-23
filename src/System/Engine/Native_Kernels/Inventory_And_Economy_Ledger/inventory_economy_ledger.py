# SPDX-License-Identifier: GPL-3.0-or-later
"""Deterministic 64-slot inventory container and double-entry economy ledger."""

from __future__ import annotations

from dataclasses import dataclass
from typing import List

FNV_OFFSET_64 = 14695981039346656037
FNV_PRIME_64 = 1099511628211
MASK64 = (1 << 64) - 1


def _fnv64_mix(h: int, v: int) -> int:
    u = v & MASK64
    for i in range(8):
        h ^= (u >> (i * 8)) & 0xFF
        h = (h * FNV_PRIME_64) & MASK64
    return h


@dataclass
class InventorySlot:
    item_id: int = 0
    category: int = 0
    quantity: int = 0
    max_stack: int = 0
    unit_weight_grams: int = 0
    locked: bool = False


class InventoryContainer:
    def __init__(self, max_weight_grams: int = 12000, capacity: int = 64) -> None:
        self.max_weight_grams = max(1, int(max_weight_grams))
        self.slots: List[InventorySlot] = [InventorySlot() for _ in range(capacity)]
        self.total_weight_grams = 0
        self.used_slots = 0

    def add_item(self, item_id: int, category: int, qty: int, max_stack: int, unit_weight_grams: int, locked: bool = False) -> int:
        if item_id <= 0 or max_stack <= 0 or qty <= 0:
            return 0
        rem, added = qty, 0
        for s in self.slots:
            if rem == 0:
                break
            if s.item_id == item_id and s.quantity < s.max_stack:
                take = min(rem, s.max_stack - s.quantity)
                s.quantity += take
                rem -= take
                added += take
        for s in self.slots:
            if rem == 0:
                break
            if s.item_id == 0:
                take = min(rem, max_stack)
                s.item_id = item_id
                s.category = category
                s.quantity = take
                s.max_stack = max_stack
                s.unit_weight_grams = unit_weight_grams
                s.locked = locked
                rem -= take
                added += take
        self._recalc()
        return added

    def remove_item(self, item_id: int, qty: int) -> bool:
        avail = sum(s.quantity for s in self.slots if s.item_id == item_id and not s.locked)
        if avail < qty:
            return False
        rem = qty
        for s in reversed(self.slots):
            if rem == 0:
                break
            if s.item_id == item_id and not s.locked:
                drop = min(s.quantity, rem)
                s.quantity -= drop
                rem -= drop
                if s.quantity == 0:
                    s.item_id = s.category = s.max_stack = s.unit_weight_grams = 0
                    s.locked = False
        self._recalc()
        return True

    def _recalc(self) -> None:
        self.used_slots = sum(1 for s in self.slots if s.item_id != 0 and s.quantity > 0)
        self.total_weight_grams = sum(s.quantity * s.unit_weight_grams for s in self.slots if s.item_id != 0)


class EconomyLedger:
    def __init__(self, starting_coins: int = 0) -> None:
        self._starting = max(0, int(starting_coins))
        self.balance = self._starting
        self.lifetime_earned = 0
        self.lifetime_spent = 0
        self._tx_id = 1
        self.rolling_digest = _fnv64_mix(FNV_OFFSET_64, self._starting)

    def credit(self, amount: int, reason_code: int, item_id: int = 0) -> bool:
        if amount <= 0:
            return False
        self.balance += amount
        self.lifetime_earned += amount
        self._record(amount, reason_code, item_id)
        return True

    def debit(self, amount: int, reason_code: int, item_id: int = 0) -> bool:
        if amount <= 0 or self.balance < amount:
            return False
        self.balance -= amount
        self.lifetime_spent += amount
        self._record(-amount, reason_code, item_id)
        return True

    def verify_invariant(self) -> bool:
        return self.balance >= 0 and self.balance == (self._starting + self.lifetime_earned - self.lifetime_spent)

    def _record(self, delta: int, reason_code: int, item_id: int) -> None:
        d = _fnv64_mix(self.rolling_digest, self._tx_id)
        self._tx_id += 1
        d = _fnv64_mix(d, delta)
        d = _fnv64_mix(d, self.balance)
        self.rolling_digest = _fnv64_mix(d, ((reason_code & 0xFFFFFFFF) << 32) | (item_id & 0xFFFFFFFF))

// SPDX-License-Identifier: GPL-3.0-or-later
// InventoryEconomyLedger.cs — C# 12 Stackable Inventory & Double-Entry Economy Ledger

using System;

namespace PoodleRideAdventure.Engine.Economy
{
    public enum ItemCategory : ushort
    {
        None = 0,
        Treat = 1,
        Grooming = 2,
        Ribbon = 3,
        KeyItem = 4,
        Storybook = 5,
        TeaSet = 6
    }

    public readonly record struct ItemSpec(
        uint ItemId, ItemCategory Category, ushort MaxStack,
        uint UnitWeightGrams, long UnitValueCoins, bool NonDroppable);

    public struct InventorySlot
    {
        public uint ItemId;
        public ItemCategory Category;
        public ushort Quantity;
        public ushort MaxStack;
        public uint UnitWeightGrams;
        public bool Locked;
    }

    public sealed class InventoryContainer
    {
        public const int MaxSlots = 64;
        private readonly InventorySlot[] _slots = new InventorySlot[MaxSlots];
        public uint MaxWeightGrams { get; }
        public ulong TotalWeightGrams { get; private set; }
        public int UsedSlots { get; private set; }

        public InventoryContainer(uint maxWeightGrams = 12000)
        {
            MaxWeightGrams = Math.Max(1u, maxWeightGrams);
        }

        public ushort AddItem(ItemSpec spec, ushort qty)
        {
            if (spec.ItemId == 0 || spec.MaxStack == 0 || qty == 0) return 0;
            ushort remaining = qty, added = 0;

            for (int i = 0; i < MaxSlots && remaining > 0; i++)
            {
                if (_slots[i].ItemId == spec.ItemId && _slots[i].Quantity < _slots[i].MaxStack)
                {
                    ushort room = (ushort)(_slots[i].MaxStack - _slots[i].Quantity);
                    ushort take = Math.Min(remaining, room);
                    _slots[i].Quantity += take;
                    remaining -= take;
                    added += take;
                }
            }
            for (int i = 0; i < MaxSlots && remaining > 0; i++)
            {
                if (_slots[i].ItemId == 0)
                {
                    ushort take = Math.Min(remaining, spec.MaxStack);
                    _slots[i] = new InventorySlot
                    {
                        ItemId = spec.ItemId,
                        Category = spec.Category,
                        Quantity = take,
                        MaxStack = spec.MaxStack,
                        UnitWeightGrams = spec.UnitWeightGrams,
                        Locked = spec.NonDroppable
                    };
                    remaining -= take;
                    added += take;
                }
            }
            Recalculate();
            return added;
        }

        public bool RemoveItem(uint itemId, ushort qty)
        {
            uint avail = 0;
            for (int i = 0; i < MaxSlots; i++)
                if (_slots[i].ItemId == itemId && !_slots[i].Locked) avail += _slots[i].Quantity;
            if (avail < qty) return false;

            ushort rem = qty;
            for (int i = MaxSlots - 1; i >= 0 && rem > 0; i--)
            {
                if (_slots[i].ItemId == itemId && !_slots[i].Locked)
                {
                    ushort drop = Math.Min(_slots[i].Quantity, rem);
                    _slots[i].Quantity -= drop;
                    rem -= drop;
                    if (_slots[i].Quantity == 0) _slots[i] = default;
                }
            }
            Recalculate();
            return true;
        }

        public uint CountItem(uint itemId)
        {
            uint sum = 0;
            for (int i = 0; i < MaxSlots; i++)
                if (_slots[i].ItemId == itemId) sum += _slots[i].Quantity;
            return sum;
        }

        private void Recalculate()
        {
            int used = 0;
            ulong weight = 0;
            for (int i = 0; i < MaxSlots; i++)
            {
                if (_slots[i].ItemId != 0 && _slots[i].Quantity > 0)
                {
                    used++;
                    weight += (ulong)_slots[i].Quantity * _slots[i].UnitWeightGrams;
                }
            }
            UsedSlots = used;
            TotalWeightGrams = weight;
        }
    }

    public sealed class EconomyLedger
    {
        private const ulong FnvOffset = 14695981039346656037UL;
        private const ulong FnvPrime = 1099511628211UL;
        private readonly long _starting;
        public long Balance { get; private set; }
        public long LifetimeEarned { get; private set; }
        public long LifetimeSpent { get; private set; }
        public ulong RollingDigest { get; private set; }
        private ulong _txId = 1;

        public EconomyLedger(long startingCoins = 0)
        {
            _starting = Math.Max(0, startingCoins);
            Balance = _starting;
            RollingDigest = Mix(FnvOffset, (ulong)_starting);
        }

        private static ulong Mix(ulong h, ulong v)
        {
            for (int i = 0; i < 8; i++)
            {
                h ^= (v >> (i * 8)) & 0xFFUL;
                h *= FnvPrime;
            }
            return h;
        }

        public bool Credit(long amount, uint reason, uint itemId = 0)
        {
            if (amount <= 0 || Balance > long.MaxValue - amount) return false;
            Balance += amount;
            LifetimeEarned += amount;
            Record(amount, reason, itemId);
            return true;
        }

        public bool Debit(long amount, uint reason, uint itemId = 0)
        {
            if (amount <= 0 || Balance < amount) return false;
            Balance -= amount;
            LifetimeSpent += amount;
            Record(-amount, reason, itemId);
            return true;
        }

        public bool VerifyInvariant() => Balance == (_starting + LifetimeEarned - LifetimeSpent) && Balance >= 0;

        private void Record(long delta, uint reason, uint itemId)
        {
            ulong d = Mix(RollingDigest, _txId++);
            d = Mix(d, (ulong)delta);
            d = Mix(d, (ulong)Balance);
            RollingDigest = Mix(d, ((ulong)reason << 32) | itemId);
        }
    }
}

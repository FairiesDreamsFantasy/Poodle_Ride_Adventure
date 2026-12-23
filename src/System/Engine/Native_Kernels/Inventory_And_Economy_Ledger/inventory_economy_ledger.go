// SPDX-License-Identifier: GPL-3.0-or-later
// Package econledger provides a 64-slot inventory container and double-entry economy ledger.
package econledger

const (
	MaxSlots    = 64
	fnvOffset64 = uint64(14695981039346656037)
	fnvPrime64  = uint64(1099511628211)
)

func fnv64Mix(h, v uint64) uint64 {
	for i := 0; i < 8; i++ {
		h ^= (v >> (i * 8)) & 0xFF
		h *= fnvPrime64
	}
	return h
}

type Slot struct {
	ItemID          uint32
	Category        uint16
	Quantity        uint16
	MaxStack        uint16
	UnitWeightGrams uint32
	Locked          bool
}

type Container struct {
	Slots            [MaxSlots]Slot
	MaxWeightGrams   uint32
	TotalWeightGrams uint64
	UsedSlots        uint32
}

func NewContainer(maxWeightGrams uint32) *Container {
	if maxWeightGrams == 0 {
		maxWeightGrams = 12000
	}
	return &Container{MaxWeightGrams: maxWeightGrams}
}

func (c *Container) AddItem(itemID uint32, category, qty, maxStack uint16, unitWeight uint32, locked bool) uint16 {
	if itemID == 0 || maxStack == 0 || qty == 0 {
		return 0
	}
	rem, added := qty, uint16(0)
	for i := range c.Slots {
		if rem == 0 {
			break
		}
		if c.Slots[i].ItemID == itemID && c.Slots[i].Quantity < c.Slots[i].MaxStack {
			room := c.Slots[i].MaxStack - c.Slots[i].Quantity
			take := rem
			if room < take {
				take = room
			}
			c.Slots[i].Quantity += take
			rem -= take
			added += take
		}
	}
	for i := range c.Slots {
		if rem == 0 {
			break
		}
		if c.Slots[i].ItemID == 0 {
			take := rem
			if maxStack < take {
				take = maxStack
			}
			c.Slots[i] = Slot{itemID, category, take, maxStack, unitWeight, locked}
			rem -= take
			added += take
		}
	}
	c.recalc()
	return added
}

func (c *Container) recalc() {
	c.UsedSlots = 0
	c.TotalWeightGrams = 0
	for _, s := range c.Slots {
		if s.ItemID != 0 && s.Quantity > 0 {
			c.UsedSlots++
			c.TotalWeightGrams += uint64(s.Quantity) * uint64(s.UnitWeightGrams)
		}
	}
}

type Ledger struct {
	starting       int64
	Balance        int64
	LifetimeEarned int64
	LifetimeSpent  int64
	nextTxID       uint64
	RollingDigest  uint64
}

func NewLedger(startingCoins int64) *Ledger {
	if startingCoins < 0 {
		startingCoins = 0
	}
	return &Ledger{
		starting:      startingCoins,
		Balance:       startingCoins,
		nextTxID:      1,
		RollingDigest: fnv64Mix(fnvOffset64, uint64(startingCoins)),
	}
}

func (l *Ledger) Credit(amount int64, reason, itemID uint32) bool {
	if amount <= 0 {
		return false
	}
	l.Balance += amount
	l.LifetimeEarned += amount
	l.record(amount, reason, itemID)
	return true
}

func (l *Ledger) Debit(amount int64, reason, itemID uint32) bool {
	if amount <= 0 || l.Balance < amount {
		return false
	}
	l.Balance -= amount
	l.LifetimeSpent += amount
	l.record(-amount, reason, itemID)
	return true
}

func (l *Ledger) VerifyInvariant() bool {
	return l.Balance >= 0 && l.Balance == l.starting+l.LifetimeEarned-l.LifetimeSpent
}

func (l *Ledger) record(delta int64, reason, itemID uint32) {
	d := fnv64Mix(l.RollingDigest, l.nextTxID)
	l.nextTxID++
	d = fnv64Mix(d, uint64(delta))
	d = fnv64Mix(d, uint64(l.Balance))
	l.RollingDigest = fnv64Mix(d, (uint64(reason)<<32)|uint64(itemID))
}

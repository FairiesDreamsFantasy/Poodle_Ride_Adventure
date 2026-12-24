// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler & xoshiro256** PRNG Kernel (Go)

package fixedclock

import (
	"math"
	"math/bits"
	"sort"
)

type ScheduledEvent struct {
	EventID     uint64
	Generation  uint32
	Category    int
	FireTimeSec float64
	PayloadA    int
	PayloadB    float64
}

type FixedClock struct {
	FixedDtSec float64
	SimTimeSec float64
	Alpha      float64
	TickCount  uint64
	Paused     bool
	accum      float64
}

func NewFixedClock(fixedDtSec float64) *FixedClock {
	if math.IsNaN(fixedDtSec) || fixedDtSec < 0.001 || fixedDtSec > 0.1 {
		fixedDtSec = 1.0 / 60.0
	}
	return &FixedClock{FixedDtSec: fixedDtSec}
}

func (c *FixedClock) Advance(rawDt float64) int {
	if c.Paused || math.IsNaN(rawDt) || rawDt <= 0.0 {
		return 0
	}
	c.accum += math.Min(rawDt, 0.10)
	steps := 0
	for c.accum >= c.FixedDtSec && steps < 6 {
		c.accum -= c.FixedDtSec
		c.SimTimeSec += c.FixedDtSec
		c.TickCount++
		steps++
	}
	if c.accum > c.FixedDtSec {
		c.accum = math.Mod(c.accum, c.FixedDtSec)
	}
	c.Alpha = math.Max(0.0, math.Min(1.0, c.accum/c.FixedDtSec))
	return steps
}

type EventTimeline struct {
	NowSec     float64
	Generation uint32
	nextID     uint64
	events     []ScheduledEvent
}

func NewEventTimeline() *EventTimeline { return &EventTimeline{Generation: 1, nextID: 1} }

func (tl *EventTimeline) Schedule(cat int, delaySec float64, payloadA int, payloadB float64) uint64 {
	id := tl.nextID
	tl.nextID++
	tl.events = append(tl.events, ScheduledEvent{
		EventID: id, Generation: tl.Generation, Category: cat,
		FireTimeSec: tl.NowSec + math.Max(0.0, delaySec), PayloadA: payloadA, PayloadB: payloadB,
	})
	return id
}

func (tl *EventTimeline) InvalidateAllOnPauseOrExit() uint32 {
	tl.Generation++
	tl.events = tl.events[:0]
	return tl.Generation
}

func (tl *EventTimeline) AdvanceAndPop(dtSec float64) []ScheduledEvent {
	if dtSec < 0.0 {
		return nil
	}
	tl.NowSec += dtSec
	var fired, keep []ScheduledEvent
	for _, e := range tl.events {
		if e.Generation != tl.Generation {
			continue
		}
		if e.FireTimeSec <= tl.NowSec+1e-12 {
			fired = append(fired, e)
		} else {
			keep = append(keep, e)
		}
	}
	tl.events = keep
	sort.Slice(fired, func(i, j int) bool {
		if fired[i].FireTimeSec != fired[j].FireTimeSec {
			return fired[i].FireTimeSec < fired[j].FireTimeSec
		}
		return fired[i].EventID < fired[j].EventID
	})
	return fired
}

type Xoshiro256SS struct{ s [4]uint64 }

func NewXoshiro256SS(seed uint64) *Xoshiro256SS {
	if seed == 0 {
		seed = 0x517cc1b727220a95
	}
	r := &Xoshiro256SS{}
	for i := 0; i < 4; i++ {
		seed += 0x9e3779b97f4a7c15
		z := seed
		z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9
		z = (z ^ (z >> 27)) * 0x94d049bb133111eb
		r.s[i] = z ^ (z >> 31)
	}
	return r
}

func (r *Xoshiro256SS) NextU64() uint64 {
	res := bits.RotateLeft64(r.s[1]*5, 7) * 9
	t := r.s[1] << 17
	r.s[2] ^= r.s[0]
	r.s[3] ^= r.s[1]
	r.s[1] ^= r.s[2]
	r.s[0] ^= r.s[3]
	r.s[2] ^= t
	r.s[3] = bits.RotateLeft64(r.s[3], 45)
	return res
}

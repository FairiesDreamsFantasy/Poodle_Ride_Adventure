// SPDX-License-Identifier: GPL-3.0-or-later
// Package replayaudit provides RLE input replay recording & FNV-1a determinism auditing.
package replayaudit

import "math"

const (
	fnvOffset64 = uint64(14695981039346656037)
	fnvPrime64  = uint64(1099511628211)
)

func mix64(h, v uint64) uint64 {
	for i := 0; i < 8; i++ {
		h ^= (v >> (i * 8)) & 0xFF
		h *= fnvPrime64
	}
	return h
}

type InputRun struct {
	Mask   uint32
	Frames uint32
}

type ReplayTape struct {
	Seed        uint64
	Runs        []InputRun
	TotalFrames uint64
}

func (t *ReplayTape) Record(mask uint32) {
	if n := len(t.Runs); n > 0 && t.Runs[n-1].Mask == mask {
		t.Runs[n-1].Frames++
	} else {
		t.Runs = append(t.Runs, InputRun{Mask: mask, Frames: 1})
	}
	t.TotalFrames++
}

func (t *ReplayTape) Sample(frame uint64) (uint32, bool) {
	var cur uint64
	for _, r := range t.Runs {
		if frame < cur+uint64(r.Frames) {
			return r.Mask, true
		}
		cur += uint64(r.Frames)
	}
	return 0, false
}

type Auditor struct{ Hash uint64 }

func NewAuditor(seed uint64) *Auditor { return &Auditor{Hash: mix64(fnvOffset64, seed)} }

func (a *Auditor) Step(tick uint64, areaID, poodleID uint32, x, y, z, heading float64) uint64 {
	q := func(v float64) uint64 {
		if math.IsNaN(v) || math.IsInf(v, 0) {
			return 0
		}
		return uint64(int64(math.Round(v * 1000.0)))
	}
	h := mix64(a.Hash, tick)
	h = mix64(h, (uint64(areaID)<<32)|uint64(poodleID))
	h = mix64(h, q(x))
	h = mix64(h, q(y))
	h = mix64(h, q(z))
	a.Hash = mix64(h, q(heading))
	return a.Hash
}

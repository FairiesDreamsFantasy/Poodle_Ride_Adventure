// SPDX-License-Identifier: GPL-3.0-or-later
// Package ecsevents implements generational sparse-set ECS and FIFO event bus.
package ecsevents

import "math"

const (
	MaxEntities   = 256
	InvalidHandle = uint32(0xFFFFFFFF)

	CompTransform  uint64 = 1 << 0
	CompVelocity   uint64 = 1 << 1
	CompPoodle     uint64 = 1 << 2
	CompRider      uint64 = 1 << 3
	CompHeadStable uint64 = 1 << 8
)

type Transform struct {
	LocalX, LocalY, LocalZ, LocalYaw float64
	WorldX, WorldY, WorldZ, WorldYaw float64
	Parent                           uint32
	Dirty                            bool
}

type World struct {
	generations [MaxEntities]uint16
	alive       [MaxEntities]bool
	masks       [MaxEntities]uint64
	transforms  [MaxEntities]Transform
	freeList    []uint16
}

func NewWorld() *World {
	w := &World{freeList: make([]uint16, 0, MaxEntities)}
	for i := MaxEntities - 1; i >= 0; i-- {
		w.generations[i] = 1
		w.transforms[i].Parent = InvalidHandle
		w.freeList = append(w.freeList, uint16(i))
	}
	return w
}

func MakeHandle(idx, gen uint16) uint32 { return (uint32(gen) << 16) | uint32(idx) }
func HandleIndex(h uint32) uint16       { return uint16(h & 0xFFFF) }
func HandleGen(h uint32) uint16         { return uint16((h >> 16) & 0xFFFF) }

func (w *World) IsAlive(h uint32) bool {
	if h == InvalidHandle {
		return false
	}
	idx := HandleIndex(h)
	return int(idx) < MaxEntities && w.alive[idx] && w.generations[idx] == HandleGen(h)
}

func (w *World) Spawn(mask uint64) uint32 {
	if len(w.freeList) == 0 {
		return InvalidHandle
	}
	idx := w.freeList[len(w.freeList)-1]
	w.freeList = w.freeList[:len(w.freeList)-1]
	w.alive[idx] = true
	w.masks[idx] = mask
	w.transforms[idx] = Transform{Parent: InvalidHandle, Dirty: true}
	return MakeHandle(idx, w.generations[idx])
}

func (w *World) Destroy(h uint32) bool {
	if !w.IsAlive(h) {
		return false
	}
	idx := HandleIndex(h)
	w.alive[idx] = false
	w.masks[idx] = 0
	w.generations[idx]++
	if w.generations[idx] == 0 {
		w.generations[idx] = 1
	}
	w.freeList = append(w.freeList, idx)
	for i := 0; i < MaxEntities; i++ {
		if w.alive[i] && w.transforms[i].Parent == h {
			w.transforms[i].Parent = InvalidHandle
			w.transforms[i].Dirty = true
		}
	}
	return true
}

func (w *World) PropagateTransforms() {
	var resolved [MaxEntities]bool
	var resolve func(int, int)
	resolve = func(idx, depth int) {
		if resolved[idx] || depth > 16 {
			return
		}
		t := &w.transforms[idx]
		if t.Parent == InvalidHandle || !w.IsAlive(t.Parent) {
			t.WorldX, t.WorldY, t.WorldZ, t.WorldYaw = t.LocalX, t.LocalY, t.LocalZ, t.LocalYaw
		} else {
			pidx := int(HandleIndex(t.Parent))
			resolve(pidx, depth+1)
			p := w.transforms[pidx]
			c, s := math.Cos(p.WorldYaw), math.Sin(p.WorldYaw)
			t.WorldX = p.WorldX + t.LocalX*c - t.LocalY*s
			t.WorldY = p.WorldY + t.LocalX*s + t.LocalY*c
			t.WorldZ = p.WorldZ + t.LocalZ
			t.WorldYaw = p.WorldYaw + t.LocalYaw
		}
		t.Dirty = false
		resolved[idx] = true
	}
	for i := 0; i < MaxEntities; i++ {
		if w.alive[i] && (w.masks[i]&CompTransform) != 0 {
			resolve(i, 0)
		}
	}
}

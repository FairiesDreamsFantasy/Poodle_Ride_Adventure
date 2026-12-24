// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (Go)

package streamai

import (
	"math"
	"sort"
)

type SectorState uint8

const (
	StateUnloaded SectorState = iota
	StateQueued
	StateResident
	StatePinned
)

const DefaultBudgetBytes uint64 = 96 * 1024 * 1024

type Aabb2D struct {
	MinX, MinY, MaxX, MaxY float64
}

func (b Aabb2D) Center() (float64, float64) {
	return 0.5 * (b.MinX + b.MaxX), 0.5 * (b.MinY + b.MaxY)
}

func (b Aabb2D) DistanceTo(px, py float64) float64 {
	dx := 0.0
	if px < b.MinX {
		dx = b.MinX - px
	} else if px > b.MaxX {
		dx = px - b.MaxX
	}
	dy := 0.0
	if py < b.MinY {
		dy = b.MinY - py
	} else if py > b.MaxY {
		dy = py - b.MaxY
	}
	return math.Hypot(dx, dy)
}

type PortalAperture struct {
	PortalID   uint32
	FromSector uint32
	ToSector   uint32
	Ax, Ay     float64
	Bx, By     float64
	IsOpen     bool
}

type SectorRecord struct {
	SectorID       uint32
	LevelIndex     uint32
	MortonKey      uint64
	Bounds         Aabb2D
	FootprintBytes uint64
	LastTouchTick  uint64
	PriorityScore  float64
	State          SectorState
	Discovered     bool
	VisibleNow     bool
}

type ObserverPose struct {
	X, Y          float64
	Vx, Vy        float64
	HeadingRad    float64
	FovRad        float64
	MaxViewDist   float64
	LookaheadSec  float64
	CurrentLevel  uint32
	Tick          uint64
}

type StreamPlan struct {
	LoadIDs         []uint32
	EvictIDs        []uint32
	ProjectedBytes  uint64
	VisibleCount    uint32
	DiscoveredCount uint32
}

func part1by1(n uint32) uint64 {
	x := uint64(n)
	x = (x | (x << 16)) & 0x0000FFFF0000FFFF
	x = (x | (x << 8)) & 0x00FF00FF00FF00FF
	x = (x | (x << 4)) & 0x0F0F0F0F0F0F0F0F
	x = (x | (x << 2)) & 0x3333333333333333
	x = (x | (x << 1)) & 0x5555555555555555
	return x
}

func compact1by1(x uint64) uint32 {
	x &= 0x5555555555555555
	x = (x | (x >> 1)) & 0x3333333333333333
	x = (x | (x >> 2)) & 0x0F0F0F0F0F0F0F0F
	x = (x | (x >> 4)) & 0x00FF00FF00FF00FF
	x = (x | (x >> 8)) & 0x0000FFFF0000FFFF
	x = (x | (x >> 16)) & 0x00000000FFFFFFFF
	return uint32(x)
}

func MortonEncode(gx, gy uint32) uint64 {
	return part1by1(gx) | (part1by1(gy) << 1)
}

func MortonDecode(code uint64) (uint32, uint32) {
	return compact1by1(code), compact1by1(code >> 1)
}

type SpatialPreloaderEngine struct {
	sectors        []SectorRecord
	portals        []PortalAperture
	budgetBytes    uint64
	residentBytes  uint64
	evictionEvents uint64
}

func NewSpatialPreloaderEngine(budgetBytes uint64) *SpatialPreloaderEngine {
	if budgetBytes == 0 {
		budgetBytes = DefaultBudgetBytes
	}
	return &SpatialPreloaderEngine{budgetBytes: budgetBytes}
}

func (e *SpatialPreloaderEngine) RegisterSector(sectorID, levelIndex uint32, bounds Aabb2D, footprint uint64, pinLevelZero bool) bool {
	if bounds.MaxX < bounds.MinX || bounds.MaxY < bounds.MinY {
		return false
	}
	for _, s := range e.sectors {
		if s.SectorID == sectorID {
			return false
		}
	}
	cx, cy := bounds.Center()
	var gx, gy uint32
	if cx >= -32768.0 {
		gx = uint32(cx + 32768.0)
	}
	if cy >= -32768.0 {
		gy = uint32(cy + 32768.0)
	}
	state := StateUnloaded
	if pinLevelZero && levelIndex == 0 {
		state = StatePinned
		e.residentBytes += footprint
	}
	e.sectors = append(e.sectors, SectorRecord{
		SectorID:       sectorID,
		LevelIndex:     levelIndex,
		MortonKey:      MortonEncode(gx, gy),
		Bounds:         bounds,
		FootprintBytes: footprint,
		State:          state,
	})
	return true
}

func (e *SpatialPreloaderEngine) RegisterPortal(p PortalAperture) {
	e.portals = append(e.portals, p)
}

func (e *SpatialPreloaderEngine) IsInFrustum(box Aabb2D, obs ObserverPose) bool {
	dist := box.DistanceTo(obs.X, obs.Y)
	if dist <= 1e-6 {
		return true
	}
	if dist > obs.MaxViewDist {
		return false
	}
	fx := math.Cos(obs.HeadingRad)
	fy := math.Sin(obs.HeadingRad)
	cosLimit := math.Cos(0.5 * obs.FovRad)
	corners := [4][2]float64{
		{box.MinX, box.MinY}, {box.MaxX, box.MinY},
		{box.MaxX, box.MaxY}, {box.MinX, box.MaxY},
	}
	for _, c := range corners {
		vx, vy := c[0]-obs.X, c[1]-obs.Y
		l := math.Hypot(vx, vy)
		if l <= 1e-6 {
			return true
		}
		if ((vx*fx + vy*fy) / l) >= cosLimit && l <= obs.MaxViewDist*1.25 {
			return true
		}
	}
	cx0, cy0 := box.Center()
	cx, cy := cx0-obs.X, cy0-obs.Y
	clen := math.Hypot(cx, cy)
	return clen > 1e-6 && ((cx*fx+cy*fy)/clen) >= cosLimit
}

func (e *SpatialPreloaderEngine) IsPortalVisible(p PortalAperture, obs ObserverPose) bool {
	if !p.IsOpen {
		return false
	}
	dx := 0.5*(p.Ax+p.Bx) - obs.X
	dy := 0.5*(p.Ay+p.By) - obs.Y
	dist := math.Hypot(dx, dy)
	if dist > obs.MaxViewDist {
		return false
	}
	if dist <= 4.0 {
		return true
	}
	dot := (dx*math.Cos(obs.HeadingRad) + dy*math.Sin(obs.HeadingRad)) / dist
	return dot >= math.Cos(0.55*obs.FovRad)
}

func (e *SpatialPreloaderEngine) ScoreSector(sec SectorRecord, obs ObserverPose, portalReachable bool) float64 {
	if sec.LevelIndex != obs.CurrentLevel {
		if sec.State == StatePinned {
			return 10.0
		}
		return 0.01
	}
	dNow := sec.Bounds.DistanceTo(obs.X, obs.Y)
	dFut := sec.Bounds.DistanceTo(obs.X+obs.Vx*obs.LookaheadSec, obs.Y+obs.Vy*obs.LookaheadSec)
	scale := math.Max(obs.MaxViewDist, 10.0)
	prox := math.Exp(-dNow / (0.45 * scale))
	pred := math.Exp(-dFut / (0.35 * scale))
	cx0, cy0 := sec.Bounds.Center()
	cx, cy := cx0-obs.X, cy0-obs.Y
	clen := math.Hypot(cx, cy)
	heading := 0.5
	if clen > 1e-6 {
		heading = 0.5 + 0.5*((cx*math.Cos(obs.HeadingRad)+cy*math.Sin(obs.HeadingRad))/clen)
	}
	pBonus := 1.0
	if portalReachable {
		pBonus = 1.35
	}
	pinBonus := 1.0
	if sec.State == StatePinned {
		pinBonus = 2.0
	}
	return (0.45*prox + 0.40*pred + 0.15*heading) * pBonus * pinBonus * 100.0
}

func (e *SpatialPreloaderEngine) Step(obs ObserverPose, maxLoadsPerTick int) StreamPlan {
	plan := StreamPlan{}
	candidates := make([]int, 0, len(e.sectors))

	for i := range e.sectors {
		s := &e.sectors[i]
		portalOk := false
		for _, p := range e.portals {
			if (p.ToSector == s.SectorID || p.FromSector == s.SectorID) && e.IsPortalVisible(p, obs) {
				portalOk = true
				break
			}
		}
		vis := s.LevelIndex == obs.CurrentLevel && (e.IsInFrustum(s.Bounds, obs) || portalOk)
		s.VisibleNow = vis
		if vis {
			plan.VisibleCount++
			s.LastTouchTick = obs.Tick
			if s.Bounds.DistanceTo(obs.X, obs.Y) <= 24.0 {
				s.Discovered = true
			}
		}
		if s.Discovered {
			plan.DiscoveredCount++
		}
		s.PriorityScore = e.ScoreSector(*s, obs, portalOk)
		if s.State == StateUnloaded && s.PriorityScore >= 38.0 {
			candidates = append(candidates, i)
		}
	}

	sort.Slice(candidates, func(a, b int) bool {
		return e.sectors[candidates[a]].PriorityScore > e.sectors[candidates[b]].PriorityScore
	})

	capLoads := maxLoadsPerTick
	if capLoads <= 0 {
		capLoads = 2
	}

	for _, idx := range candidates {
		if len(plan.LoadIDs) >= capLoads {
			break
		}
		target := &e.sectors[idx]
		for e.residentBytes+target.FootprintBytes > e.budgetBytes {
			victim := -1
			for k := range e.sectors {
				cand := &e.sectors[k]
				if cand.State != StateResident || cand.VisibleNow {
					continue
				}
				if victim == -1 ||
					cand.LastTouchTick < e.sectors[victim].LastTouchTick ||
					(cand.LastTouchTick == e.sectors[victim].LastTouchTick && cand.PriorityScore < e.sectors[victim].PriorityScore) {
					victim = k
				}
			}
			if victim == -1 {
				break
			}
			v := &e.sectors[victim]
			v.State = StateUnloaded
			if e.residentBytes >= v.FootprintBytes {
				e.residentBytes -= v.FootprintBytes
			} else {
				e.residentBytes = 0
			}
			e.evictionEvents++
			plan.EvictIDs = append(plan.EvictIDs, v.SectorID)
		}

		if e.residentBytes+target.FootprintBytes <= e.budgetBytes {
			target.State = StateResident
			target.LastTouchTick = obs.Tick
			e.residentBytes += target.FootprintBytes
			plan.LoadIDs = append(plan.LoadIDs, target.SectorID)
		}
	}

	plan.ProjectedBytes = e.residentBytes
	return plan
}

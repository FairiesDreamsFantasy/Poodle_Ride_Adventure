// SPDX-License-Identifier: GPL-3.0-or-later
package arenatopology

import (
	"math"
	"strings"
)

const (
	MaxRooms           = 32
	MaxSeeds           = 24
	MinPathWidthFt     = 12.0
	MinArchClearanceFt = 14.0
)

type TopologyMode uint8

const (
	TopoPath              TopologyMode = 0
	TopoExploratory       TopologyMode = 1
	TopoDualHybrid        TopologyMode = 2
	TopoTunnelPath        TopologyMode = 3
	TopoBridgeConnector   TopologyMode = 4
	TopoTerracedSanctuary TopologyMode = 5
)

type Rect2D struct{ X, Y, W, H float64 }
type Point2D struct{ X, Y float64 }

type BspPlan struct {
	Rooms            []Rect2D
	TotalRoomAreaFt2 float64
	CoverageRatio    float64
}

type TopologyAudit struct {
	Valid           bool
	PathWidthOk     bool
	BridgeSpanOk    bool
	ArchClearanceOk bool
	BridgeLengthFt  float64
}

func XorShift64(state *uint64) uint64 {
	x := *state
	if x == 0 {
		x = 0x2545F4914F6CDD1D
	}
	x ^= x >> 12
	x ^= x << 25
	x ^= x >> 27
	*state = x
	return x * 2685821657736338717
}

func randUnit(rng *uint64) float64 {
	return float64(XorShift64(rng)>>11) / 9007199254740992.0
}

func splitRecursive(rect Rect2D, minRoom float64, depth int, rng *uint64, rooms *[]Rect2D) {
	if len(*rooms) >= MaxRooms {
		return
	}
	canX := rect.W >= minRoom*2.2
	canY := rect.H >= minRoom*2.2
	if depth <= 0 || (!canX && !canY) || len(*rooms)+1 >= MaxRooms {
		pad := minRoom * 0.08
		rw := rect.W - pad*2
		rh := rect.H - pad*2
		if rw > 2 && rh > 2 {
			*rooms = append(*rooms, Rect2D{X: rect.X + pad, Y: rect.Y + pad, W: rw, H: rh})
		}
		return
	}
	var splitV bool
	if canX && canY {
		if rect.W > rect.H*1.15 {
			splitV = true
		} else if rect.H > rect.W*1.15 {
			splitV = false
		} else {
			splitV = randUnit(rng) < 0.5
		}
	} else {
		splitV = canX
	}
	frac := 0.35 + randUnit(rng)*0.30
	if splitV {
		cut := math.Max(minRoom, math.Min(rect.W-minRoom, rect.W*frac))
		splitRecursive(Rect2D{rect.X, rect.Y, cut, rect.H}, minRoom, depth-1, rng, rooms)
		splitRecursive(Rect2D{rect.X + cut, rect.Y, rect.W - cut, rect.H}, minRoom, depth-1, rng, rooms)
	} else {
		cut := math.Max(minRoom, math.Min(rect.H-minRoom, rect.H*frac))
		splitRecursive(Rect2D{rect.X, rect.Y, rect.W, cut}, minRoom, depth-1, rng, rooms)
		splitRecursive(Rect2D{rect.X, rect.Y + cut, rect.W, rect.H - cut}, minRoom, depth-1, rng, rooms)
	}
}

func GenerateBsp(arenaW, arenaH, minRoom float64, maxDepth int, seed uint64) BspPlan {
	if arenaW <= 0 || arenaH <= 0 || math.IsNaN(arenaW) || math.IsNaN(arenaH) {
		return BspPlan{}
	}
	if minRoom < 8 || math.IsNaN(minRoom) {
		minRoom = 24.0
	}
	if maxDepth > 5 {
		maxDepth = 5
	}
	rng := seed
	if rng == 0 {
		rng = 0x517CC1B727220A95
	}
	rooms := make([]Rect2D, 0, MaxRooms)
	splitRecursive(Rect2D{0, 0, arenaW, arenaH}, minRoom, maxDepth, &rng, &rooms)
	area := 0.0
	for _, r := range rooms {
		area += r.W * r.H
	}
	return BspPlan{Rooms: rooms, TotalRoomAreaFt2: area, CoverageRatio: area / (arenaW * arenaH)}
}

func LloydVoronoi(seeds []Point2D, arenaW, arenaH float64, gridRes, iterations int) int {
	if len(seeds) == 0 || len(seeds) > MaxSeeds || arenaW <= 0 || arenaH <= 0 {
		return 0
	}
	if gridRes < 8 {
		gridRes = 8
	} else if gridRes > 48 {
		gridRes = 48
	}
	if iterations > 16 {
		iterations = 16
	}
	sx := make([]float64, len(seeds))
	sy := make([]float64, len(seeds))
	cnt := make([]int, len(seeds))

	for it := 0; it < iterations; it++ {
		for i := range seeds {
			sx[i], sy[i], cnt[i] = 0, 0, 0
		}
		for gy := 0; gy < gridRes; gy++ {
			py := (float64(gy) + 0.5) * arenaH / float64(gridRes)
			for gx := 0; gx < gridRes; gx++ {
				px := (float64(gx) + 0.5) * arenaW / float64(gridRes)
				best := 0
				bestD2 := math.MaxFloat64
				for s, pt := range seeds {
					dx := px - pt.X
					dy := py - pt.Y
					d2 := dx*dx + dy*dy
					if d2 < bestD2 {
						bestD2 = d2
						best = s
					}
				}
				sx[best] += px
				sy[best] += py
				cnt[best]++
			}
		}
		for s := range seeds {
			if cnt[s] > 0 {
				seeds[s].X = sx[s] / float64(cnt[s])
				seeds[s].Y = sy[s] / float64(cnt[s])
			}
		}
	}
	return iterations
}

func AuditTopology(mode TopologyMode, corridorW, ceilingH, riverY0, riverY1, bridgeY0, bridgeY1 float64) TopologyAudit {
	pathOk := !math.IsNaN(corridorW) && corridorW >= MinPathWidthFt
	archOk := mode != TopoTunnelPath || (!math.IsNaN(ceilingH) && ceilingH >= MinArchClearanceFt)
	bridgeOk := true
	bridgeLen := 0.0
	if mode == TopoBridgeConnector || mode == TopoDualHybrid {
		if riverY1 > riverY0 {
			bridgeLen = bridgeY1 - bridgeY0
			bridgeOk = bridgeY0 <= riverY0 && bridgeY1 >= riverY1 && bridgeLen > 0
		} else {
			bridgeOk = false
		}
	}
	return TopologyAudit{
		Valid:           pathOk && archOk && bridgeOk,
		PathWidthOk:     pathOk,
		BridgeSpanOk:    bridgeOk,
		ArchClearanceOk: archOk,
		BridgeLengthFt:  bridgeLen,
	}
}

func InspirationCountryAllowed(countryName string) bool {
	lower := strings.ToLower(strings.TrimSpace(countryName))
	if lower == "" {
		return false
	}
	blocked := [6]string{"iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia"}
	for _, b := range blocked {
		if strings.Contains(lower, b) {
			return false
		}
	}
	return true
}

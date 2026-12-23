// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (Go)

package surfaceresolver

import "math"

var frictionMu = [32]float64{
	0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
	0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
	0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
	0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82,
}

var restitutionE = [32]float64{
	0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
	0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
	0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
	0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36,
}

type SurfaceZone struct {
	AreaID, Priority, Material int
	IsCircle, Indoor           bool
	X0, Y0, X1, Y1             float64
}

type SurfaceQueryResult struct {
	Material, MatchedZoneIndex int
	Indoor                     bool
	EdgeDistanceFt             float64
	FrictionMu, RestitutionE   float64
}

type SurfaceBlueprintMap struct {
	defaults [16]int
	indoors  [16]bool
	zones    []SurfaceZone
}

func NewSurfaceBlueprintMap() *SurfaceBlueprintMap {
	m := &SurfaceBlueprintMap{}
	for i := 0; i < 16; i++ {
		m.indoors[i] = true
	}
	m.defaults[0] = 1
	m.defaults[3] = 2
	m.defaults[4], m.indoors[4] = 14, false
	m.defaults[5], m.indoors[5] = 10, false
	m.defaults[6] = 5
	m.defaults[7] = 3
	m.defaults[8], m.indoors[8] = 10, false
	m.defaults[9], m.indoors[9] = 16, false
	return m
}

func (m *SurfaceBlueprintMap) AddRect(areaID, priority, material int, indoor bool, minX, minY, maxX, maxY float64) int {
	m.zones = append(m.zones, SurfaceZone{
		AreaID: areaID, Priority: priority, Material: material, IsCircle: false, Indoor: indoor,
		X0: math.Min(minX, maxX), Y0: math.Min(minY, maxY), X1: math.Max(minX, maxX), Y1: math.Max(minY, maxY),
	})
	return len(m.zones) - 1
}

func (m *SurfaceBlueprintMap) Resolve(areaID int, xFt, yFt float64) SurfaceQueryResult {
	safe := 0
	if areaID >= 0 && areaID < 16 {
		safe = areaID
	}
	mat, indoor, matched, edgeDist, bestPrio := m.defaults[safe], m.indoors[safe], -1, 1000.0, -1<<30
	for i, z := range m.zones {
		if z.AreaID != areaID || z.Priority < bestPrio {
			continue
		}
		if !z.IsCircle {
			if xFt >= z.X0 && xFt <= z.X1 && yFt >= z.Y0 && yFt <= z.Y1 {
				bestPrio, mat, indoor, matched = z.Priority, z.Material, z.Indoor, i
				edgeDist = math.Min(math.Min(xFt-z.X0, z.X1-xFt), math.Min(yFt-z.Y0, z.Y1-yFt))
			}
		} else {
			d := math.Hypot(xFt-z.X0, yFt-z.Y0)
			if d <= z.X1 {
				bestPrio, mat, indoor, matched, edgeDist = z.Priority, z.Material, z.Indoor, i, z.X1-d
			}
		}
	}
	return SurfaceQueryResult{
		Material: mat, MatchedZoneIndex: matched, Indoor: indoor, EdgeDistanceFt: edgeDist,
		FrictionMu: frictionMu[mat&31], RestitutionE: restitutionE[mat&31],
	}
}

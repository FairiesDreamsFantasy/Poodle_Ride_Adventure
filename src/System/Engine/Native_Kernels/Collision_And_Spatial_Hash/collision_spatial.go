// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (Go)

package collisionspatial

import "math"

const (
	DefaultCellSizeFt  = 16.0
	TearoomDoorMinFt   = 30.0
	TearoomDoorMaxFt   = 40.0
	TearoomCorridorYFt = 200.0
)

type Vec2 struct{ X, Y float64 }

type Aabb struct {
	MinX, MinY, MaxX, MaxY float64
	ID, Flags              uint32
}

type Obb struct {
	Cx, Cy, HalfW, HalfH, AngleRad float64
}

type Contact struct {
	Hit         bool
	Penetration float64
	Nx, Ny      float64
	MtvX, MtvY  float64
	Toi         float64
}

type TeaRoomAudit struct {
	EastDoorValid      bool
	SouthDoorValid     bool
	Y200PathClear      bool
	BlockingObstacleID int
}

func CircleVsAabb(cx, cy, radius float64, box Aabb) Contact {
	if radius <= 0.0 || math.IsNaN(cx) || math.IsNaN(cy) {
		return Contact{Toi: 1.0}
	}
	clx := math.Max(box.MinX, math.Min(box.MaxX, cx))
	cly := math.Max(box.MinY, math.Min(box.MaxY, cy))
	dx, dy := cx-clx, cy-cly
	dsq := dx*dx + dy*dy
	if dsq >= radius*radius {
		return Contact{Toi: 1.0}
	}
	var nx, ny, pen float64
	if dsq > 1e-12 {
		dist := math.Sqrt(dsq)
		nx, ny, pen = dx/dist, dy/dist, radius-dist
	} else {
		dl, dr := math.Abs(cx-box.MinX), math.Abs(box.MaxX-cx)
		db, dt := math.Abs(cy-box.MinY), math.Abs(box.MaxY-cy)
		minD := dl
		nx, ny = -1, 0
		if dr < minD {
			minD, nx, ny = dr, 1, 0
		}
		if db < minD {
			minD, nx, ny = db, 0, -1
		}
		if dt < minD {
			minD, nx, ny = dt, 0, 1
		}
		pen = radius + minD
	}
	return Contact{Hit: true, Penetration: pen, Nx: nx, Ny: ny, MtvX: nx * pen, MtvY: ny * pen, Toi: 0.0}
}

func CircleVsObb(cx, cy, radius float64, obb Obb) Contact {
	c, s := math.Cos(-obb.AngleRad), math.Sin(-obb.AngleRad)
	rx, ry := cx-obb.Cx, cy-obb.Cy
	lc := CircleVsAabb(rx*c-ry*s, rx*s+ry*c, radius, Aabb{MinX: -obb.HalfW, MinY: -obb.HalfH, MaxX: obb.HalfW, MaxY: obb.HalfH})
	if !lc.Hit {
		return lc
	}
	wc, ws := math.Cos(obb.AngleRad), math.Sin(obb.AngleRad)
	nx, ny := lc.Nx*wc-lc.Ny*ws, lc.Nx*ws+lc.Ny*wc
	return Contact{Hit: true, Penetration: lc.Penetration, Nx: nx, Ny: ny, MtvX: nx * lc.Penetration, MtvY: ny * lc.Penetration, Toi: 0.0}
}

func AuditTeaRoomClearance(tables []Aabb, eastDoorFt, southDoorFt, riderRadiusFt float64) TeaRoomAudit {
	eastOk := eastDoorFt >= TearoomDoorMinFt && eastDoorFt <= TearoomDoorMaxFt
	southOk := southDoorFt >= TearoomDoorMinFt && southDoorFt <= TearoomDoorMaxFt
	band := math.Max(0.5, riderRadiusFt)
	minY, maxY := TearoomCorridorYFt-band, TearoomCorridorYFt+band
	for _, t := range tables {
		if t.MaxY > minY && t.MinY < maxY {
			return TeaRoomAudit{EastDoorValid: eastOk, SouthDoorValid: southOk, Y200PathClear: false, BlockingObstacleID: int(t.ID)}
		}
	}
	return TeaRoomAudit{EastDoorValid: eastOk, SouthDoorValid: southOk, Y200PathClear: true, BlockingObstacleID: -1}
}

type cellKey struct{ gx, gy int }

type SpatialHashGrid struct {
	CellSizeFt float64
	Obstacles  []Aabb
	cells      map[cellKey][]int
}

func NewSpatialHashGrid(cellSizeFt float64) *SpatialHashGrid {
	if cellSizeFt < 2.0 {
		cellSizeFt = DefaultCellSizeFt
	}
	return &SpatialHashGrid{CellSizeFt: cellSizeFt, cells: make(map[cellKey][]int)}
}

func (g *SpatialHashGrid) Insert(box Aabb) int {
	idx := len(g.Obstacles)
	g.Obstacles = append(g.Obstacles, box)
	x0, y0 := int(math.Floor(box.MinX/g.CellSizeFt)), int(math.Floor(box.MinY/g.CellSizeFt))
	x1, y1 := int(math.Floor(box.MaxX/g.CellSizeFt)), int(math.Floor(box.MaxY/g.CellSizeFt))
	for gy := y0; gy <= y1; gy++ {
		for gx := x0; gx <= x1; gx++ {
			k := cellKey{gx, gy}
			g.cells[k] = append(g.cells[k], idx)
		}
	}
	return idx
}

func (g *SpatialHashGrid) Query(minX, minY, maxX, maxY float64) []int {
	seen := make(map[int]struct{})
	var out []int
	x0, y0 := int(math.Floor(minX/g.CellSizeFt)), int(math.Floor(minY/g.CellSizeFt))
	x1, y1 := int(math.Floor(maxX/g.CellSizeFt)), int(math.Floor(maxY/g.CellSizeFt))
	for gy := y0; gy <= y1; gy++ {
		for gx := x0; gx <= x1; gx++ {
			for _, idx := range g.cells[cellKey{gx, gy}] {
				if _, ok := seen[idx]; !ok {
					seen[idx] = struct{}{}
					o := g.Obstacles[idx]
					if o.MaxX >= minX && o.MinX <= maxX && o.MaxY >= minY && o.MinY <= maxY {
						out = append(out, idx)
					}
				}
			}
		}
	}
	return out
}

func (g *SpatialHashGrid) ResolveWallSlide(sx, sy, dx, dy, radius float64, maxIters int) Vec2 {
	px, py := sx+dx, sy+dy
	if maxIters < 1 {
		maxIters = 1
	} else if maxIters > 8 {
		maxIters = 8
	}
	for it := 0; it < maxIters; it++ {
		any := false
		for _, idx := range g.Query(px-radius-1, py-radius-1, px+radius+1, py+radius+1) {
			c := CircleVsAabb(px, py, radius, g.Obstacles[idx])
			if c.Hit {
				px += c.MtvX
				py += c.MtvY
				any = true
			}
		}
		if !any {
			break
		}
	}
	return Vec2{X: px, Y: py}
}

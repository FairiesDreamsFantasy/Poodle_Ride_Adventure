// SPDX-License-Identifier: GPL-3.0-or-later
// Package navpath implements Weighted A*, supercover Bresenham LOS, and steering.
package navpath

import (
	"container/heap"
	"math"
)

const (
	CellWalkable uint8 = 0
	CellBlocked  uint8 = 1
	CellSlowMud  uint8 = 2
	CellDoorway  uint8 = 3
)

type Coord struct {
	X int
	Y int
}

type Grid struct {
	Width      int
	Height     int
	CellSizeFt float64
	Cells      []uint8
}

func NewGrid(width, height int, cellSizeFt float64) *Grid {
	if width < 1 {
		width = 1
	}
	if height < 1 {
		height = 1
	}
	if cellSizeFt <= 1e-6 {
		cellSizeFt = 1.0
	}
	return &Grid{
		Width:      width,
		Height:     height,
		CellSizeFt: cellSizeFt,
		Cells:      make([]uint8, width*height),
	}
}

func (g *Grid) InBounds(x, y int) bool {
	return x >= 0 && y >= 0 && x < g.Width && y < g.Height
}

func (g *Grid) SetCell(x, y int, flag uint8) {
	if g.InBounds(x, y) {
		g.Cells[y*g.Width+x] = flag
	}
}

func (g *Grid) GetCell(x, y int) uint8 {
	if !g.InBounds(x, y) {
		return CellBlocked
	}
	return g.Cells[y*g.Width+x]
}

func OctileHeuristic(a, b Coord) float64 {
	dx := b.X - a.X
	if dx < 0 {
		dx = -dx
	}
	dy := b.Y - a.Y
	if dy < 0 {
		dy = -dy
	}
	mn, mx := dx, dy
	if dy < dx {
		mn, mx = dy, dx
	}
	return float64(mx-mn) + math.Sqrt2*float64(mn)
}

func (g *Grid) HasLineOfSight(a, b Coord) bool {
	if g.GetCell(a.X, a.Y) == CellBlocked || g.GetCell(b.X, b.Y) == CellBlocked {
		return false
	}
	dx, dy := b.X-a.X, b.Y-a.Y
	sx, sy := 1, 1
	if dx < 0 {
		sx = -1
		dx = -dx
	}
	if dy < 0 {
		sy = -1
		dy = -dy
	}
	x, y := a.X, a.Y
	if dx >= dy {
		err, prevErr := dx, dx
		ddx, ddy := dx*2, dy*2
		for i := 0; i < dx; i++ {
			x += sx
			err += ddy
			if err > ddx {
				y += sy
				err -= ddx
				if err+prevErr < ddx {
					if g.GetCell(x, y-sy) == CellBlocked {
						return false
					}
				} else if err+prevErr > ddx {
					if g.GetCell(x-sx, y) == CellBlocked {
						return false
					}
				} else if g.GetCell(x, y-sy) == CellBlocked || g.GetCell(x-sx, y) == CellBlocked {
					return false
				}
			}
			if g.GetCell(x, y) == CellBlocked {
				return false
			}
			prevErr = err
		}
	} else {
		err, prevErr := dy, dy
		ddx, ddy := dx*2, dy*2
		for i := 0; i < dy; i++ {
			y += sy
			err += ddx
			if err > ddy {
				x += sx
				err -= ddy
				if err+prevErr < ddy {
					if g.GetCell(x-sx, y) == CellBlocked {
						return false
					}
				} else if err+prevErr > ddy {
					if g.GetCell(x, y-sy) == CellBlocked {
						return false
					}
				} else if g.GetCell(x-sx, y) == CellBlocked || g.GetCell(x, y-sy) == CellBlocked {
					return false
				}
			}
			if g.GetCell(x, y) == CellBlocked {
				return false
			}
			prevErr = err
		}
	}
	return true
}

type pqEntry struct {
	node int
	f    float64
	g    float64
}

type minHeap []pqEntry

func (h minHeap) Len() int { return len(h) }
func (h minHeap) Less(i, j int) bool {
	if h[i].f != h[j].f {
		return h[i].f < h[j].f
	}
	if h[i].g != h[j].g {
		return h[i].g > h[j].g
	}
	return h[i].node < h[j].node
}
func (h minHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x interface{}) { *h = append(*h, x.(pqEntry)) }
func (h *minHeap) Pop() interface{} {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

func (g *Grid) FindPath(start, goal Coord, weight float64, smooth bool) []Coord {
	if g.GetCell(start.X, start.Y) == CellBlocked || g.GetCell(goal.X, goal.Y) == CellBlocked {
		return nil
	}
	total := g.Width * g.Height
	gScore := make([]float64, total)
	cameFrom := make([]int, total)
	closed := make([]bool, total)
	for i := range gScore {
		gScore[i] = math.Inf(1)
		cameFrom[i] = -1
	}

	sIdx := start.Y*g.Width + start.X
	gIdx := goal.Y*g.Width + goal.X
	gScore[sIdx] = 0
	h := &minHeap{{node: sIdx, f: weight * OctileHeuristic(start, goal), g: 0}}
	heap.Init(h)

	dirs := [8][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}}
	costs := [8]float64{1, 1, 1, 1, math.Sqrt2, math.Sqrt2, math.Sqrt2, math.Sqrt2}

	for h.Len() > 0 {
		cur := heap.Pop(h).(pqEntry).node
		if closed[cur] {
			continue
		}
		closed[cur] = true
		if cur == gIdx {
			break
		}
		cx, cy := cur%g.Width, cur/g.Width
		for d := 0; d < 8; d++ {
			nx, ny := cx+dirs[d][0], cy+dirs[d][1]
			flag := g.GetCell(nx, ny)
			if flag == CellBlocked {
				continue
			}
			if d >= 4 && (g.GetCell(cx+dirs[d][0], cy) == CellBlocked || g.GetCell(cx, cy+dirs[d][1]) == CellBlocked) {
				continue
			}
			nIdx := ny*g.Width + nx
			if closed[nIdx] {
				continue
			}
			mult := 1.0
			if flag == CellSlowMud {
				mult = 1.85
			} else if flag == CellDoorway {
				mult = 0.95
			}
			tg := gScore[cur] + costs[d]*mult
			if tg+1e-9 < gScore[nIdx] {
				cameFrom[nIdx] = cur
				gScore[nIdx] = tg
				heap.Push(h, pqEntry{node: nIdx, f: tg + weight*OctileHeuristic(Coord{nx, ny}, goal), g: tg})
			}
		}
	}

	if math.IsInf(gScore[gIdx], 1) {
		return nil
	}
	var raw []Coord
	for cur := gIdx; cur != -1; cur = cameFrom[cur] {
		raw = append(raw, Coord{X: cur % g.Width, Y: cur / g.Width})
		if cur == sIdx {
			break
		}
	}
	for i, j := 0, len(raw)-1; i < j; i, j = i+1, j-1 {
		raw[i], raw[j] = raw[j], raw[i]
	}
	if !smooth || len(raw) <= 2 {
		return raw
	}
	out := []Coord{raw[0]}
	anchor := 0
	for anchor < len(raw)-1 {
		next := anchor + 1
		for probe := len(raw) - 1; probe > anchor+1; probe-- {
			if g.HasLineOfSight(raw[anchor], raw[probe]) {
				next = probe
				break
			}
		}
		out = append(out, raw[next])
		anchor = next
	}
	return out
}

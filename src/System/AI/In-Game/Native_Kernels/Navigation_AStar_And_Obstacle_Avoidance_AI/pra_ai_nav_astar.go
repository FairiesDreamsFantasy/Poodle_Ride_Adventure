// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (Go)

package navigationastar

import (
	"container/heap"
	"math"
)

const (
	CedellaDegPerSec = 180.0
	SectorStepDeg    = 45.0
	SkyRampWidthFt   = 19.5
	sqrt2            = 1.4142135623730951
)

type GridPoint struct {
	X int
	Y int
}

type PathResult struct {
	Found         bool
	ExpandedNodes int
	TotalCost     float64
	Path          []GridPoint
}

type SteeringState struct {
	HeadingDeg           float64
	SectorIndex          int
	AnnounceSectorChange bool
	VelX                 float64
	VelY                 float64
}

type ObstacleCircle struct {
	CenterX  float64
	CenterY  float64
	RadiusFt float64
}

type heapEntry struct {
	idx    int
	fScore float64
}

type minHeap []heapEntry

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].fScore < h[j].fScore }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(heapEntry)) }
func (h *minHeap) Pop() any {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

type NavGridPlanner struct {
	width   int
	height  int
	blocked []bool
}

func NewNavGridPlanner(width, height int) *NavGridPlanner {
	if width < 1 {
		width = 1
	}
	if height < 1 {
		height = 1
	}
	return &NavGridPlanner{
		width:   width,
		height:  height,
		blocked: make([]bool, width*height),
	}
}

func (p *NavGridPlanner) SetBlocked(x, y int, blocked bool) {
	if x < 0 || y < 0 || x >= p.width || y >= p.height {
		return
	}
	p.blocked[y*p.width+x] = blocked
}

func (p *NavGridPlanner) IsWalkable(x, y int) bool {
	return x >= 0 && y >= 0 && x < p.width && y < p.height && !p.blocked[y*p.width+x]
}

func OctileHeuristic(a, b GridPoint) float64 {
	dx := math.Abs(float64(b.X - a.X))
	dy := math.Abs(float64(b.Y - a.Y))
	return math.Max(dx, dy) + (sqrt2-1.0)*math.Min(dx, dy)
}

func (p *NavGridPlanner) HasLineOfSight(a, b GridPoint) bool {
	x0, y0 := a.X, a.Y
	dx := int(math.Abs(float64(b.X - a.X)))
	dy := int(math.Abs(float64(b.Y - a.Y)))
	sx := -1
	if a.X < b.X {
		sx = 1
	}
	sy := -1
	if a.Y < b.Y {
		sy = 1
	}
	err := dx - dy
	for {
		if !p.IsWalkable(x0, y0) {
			return false
		}
		if x0 == b.X && y0 == b.Y {
			return true
		}
		e2 := 2 * err
		stepX := e2 > -dy
		stepY := e2 < dx
		if stepX && stepY && (!p.IsWalkable(x0+sx, y0) || !p.IsWalkable(x0, y0+sy)) {
			return false
		}
		if stepX {
			err -= dy
			x0 += sx
		}
		if stepY {
			err += dx
			y0 += sy
		}
	}
}

func (p *NavGridPlanner) FindPath(start, goal GridPoint) PathResult {
	if !p.IsWalkable(start.X, start.Y) || !p.IsWalkable(goal.X, goal.Y) {
		return PathResult{}
	}
	total := p.width * p.height
	startIdx := start.Y*p.width + start.X
	goalIdx := goal.Y*p.width + goal.X

	gScore := make([]float64, total)
	cameFrom := make([]int, total)
	closed := make([]bool, total)
	for i := range gScore {
		gScore[i] = math.MaxFloat64
		cameFrom[i] = -1
	}
	gScore[startIdx] = 0
	open := &minHeap{{idx: startIdx, fScore: OctileHeuristic(start, goal)}}
	heap.Init(open)

	dirs := [8][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}}
	expanded := 0

	for open.Len() > 0 {
		cur := heap.Pop(open).(heapEntry)
		if closed[cur.idx] {
			continue
		}
		closed[cur.idx] = true
		expanded++

		if cur.idx == goalIdx {
			var rev []GridPoint
			node := goalIdx
			for node >= 0 {
				rev = append(rev, GridPoint{X: node % p.width, Y: node / p.width})
				if node == startIdx {
					break
				}
				node = cameFrom[node]
			}
			for i, j := 0, len(rev)-1; i < j; i, j = i+1, j-1 {
				rev[i], rev[j] = rev[j], rev[i]
			}
			return PathResult{Found: true, ExpandedNodes: expanded, TotalCost: gScore[goalIdx], Path: rev}
		}

		cx, cy := cur.idx%p.width, cur.idx/p.width
		for _, d := range dirs {
			nx, ny := cx+d[0], cy+d[1]
			if !p.IsWalkable(nx, ny) {
				continue
			}
			if d[0] != 0 && d[1] != 0 && (!p.IsWalkable(cx+d[0], cy) || !p.IsWalkable(cx, cy+d[1])) {
				continue
			}
			nIdx := ny*p.width + nx
			if closed[nIdx] {
				continue
			}
			step := 1.0
			if d[0] != 0 && d[1] != 0 {
				step = sqrt2
			}
			tentative := gScore[cur.idx] + step
			if tentative < gScore[nIdx] {
				cameFrom[nIdx] = cur.idx
				gScore[nIdx] = tentative
				heap.Push(open, heapEntry{idx: nIdx, fScore: tentative + OctileHeuristic(GridPoint{nx, ny}, goal)})
			}
		}
	}
	return PathResult{Found: false, ExpandedNodes: expanded}
}

func NormalizeDeg(deg float64) float64 {
	r := math.Mod(deg, 360.0)
	if r < 0 {
		r += 360.0
	}
	return r
}

func HeadingSector(deg float64) int {
	return int(math.Floor((NormalizeDeg(deg)+22.5)/SectorStepDeg)) % 8
}

func StepCedellaJoystick(currentHeadingDeg float64, rotateDir int, forwardInput, speedFtS, dtSec float64) SteeringState {
	prev := NormalizeDeg(currentHeadingDeg)
	prevSec := HeadingSector(prev)
	dir := 0.0
	if rotateDir > 0 {
		dir = 1.0
	} else if rotateDir < 0 {
		dir = -1.0
	}
	if dtSec < 0 {
		dtSec = 0
	}
	next := NormalizeDeg(prev + dir*CedellaDegPerSec*dtSec)
	nextSec := HeadingSector(next)
	rad := next * (math.Pi / 180.0)
	fwd := math.Max(-1.0, math.Min(1.0, forwardInput))
	return SteeringState{next, nextSec, nextSec != prevSec, math.Sin(rad) * fwd * speedFtS, -math.Cos(rad) * fwd * speedFtS}
}

func StepDiscreteArrow(currentHeadingDeg float64, turnSteps int, stepUnits float64) SteeringState {
	prevSec := HeadingSector(currentHeadingDeg)
	snapped := NormalizeDeg(float64(prevSec+turnSteps) * SectorStepDeg)
	nextSec := HeadingSector(snapped)
	rad := snapped * (math.Pi / 180.0)
	return SteeringState{snapped, nextSec, nextSec != prevSec, math.Sin(rad) * stepUnits, -math.Cos(rad) * stepUnits}
}

func VerifyTeaRoomClearance(tables []ObstacleCircle, doorwayThresholdFt, corridorY float64) bool {
	if doorwayThresholdFt < 30.0 || doorwayThresholdFt > 40.0 {
		return false
	}
	for _, t := range tables {
		if math.Abs(t.CenterY-corridorY) < t.RadiusFt+4.0 {
			return false
		}
	}
	return true
}

func PointOnSkyRamp(relXFt, rampWidthFt float64) bool {
	return math.Abs(rampWidthFt-SkyRampWidthFt) <= 1e-6 && math.Abs(relXFt) <= 0.5*rampWidthFt
}

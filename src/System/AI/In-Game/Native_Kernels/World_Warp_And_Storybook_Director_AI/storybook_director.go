// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (Go)

package storybookai

import "math"

const (
	SkyRampWidthFt float64 = 19.5
	NightStartHour uint32  = 16
	NightEndHour   uint32  = 3
)

type WorldZone uint8

const (
	ZoneRastaManorL0 WorldZone = iota
	ZoneWandasWarpHouse
	ZoneStoryBookDecisionZone
	ZoneStoryBookCourse
	ZonePorterManor
	ZoneSkyRampFoyer
	ZoneDynamicArena
)

type PoodleID uint8

const (
	PoodleAbigay PoodleID = iota
	PoodleAnninneAmelia
	PoodleDymond
	PoodleAbigail
	PoodleClassicA
	PoodleClassicAA
)

type StorybookTheme uint8

const (
	ThemeWhite StorybookTheme = iota
	ThemeCream
	ThemeNight
)

type StorybookDirector struct {
	CurrentZone         WorldZone
	ActivePoodle        PoodleID
	SavedPreCourse      PoodleID
	HasSavedPoodle      bool
	TransitionCount     uint32
	levelZeroVerified   bool
}

func NewStorybookDirector(initialPoodle PoodleID) *StorybookDirector {
	return &StorybookDirector{
		CurrentZone:       ZoneRastaManorL0,
		ActivePoodle:      initialPoodle,
		SavedPreCourse:    initialPoodle,
		HasSavedPoodle:    false,
		levelZeroVerified: true,
	}
}

func (d *StorybookDirector) VerifyLevelZeroStart() bool {
	if d.TransitionCount == 0 {
		return d.CurrentZone == ZoneRastaManorL0
	}
	return d.levelZeroVerified
}

func ValidateSkyRampWidth(widthFt float64) bool {
	return math.Abs(widthFt-SkyRampWidthFt) <= 1e-6
}

func (d *StorybookDirector) TransitionTo(target WorldZone) {
	prev := d.CurrentZone
	switch target {
	case ZoneStoryBookDecisionZone:
		d.CurrentZone = target
	case ZoneStoryBookCourse:
		if !d.HasSavedPoodle {
			d.SavedPreCourse = d.ActivePoodle
			d.HasSavedPoodle = true
		}
		d.ActivePoodle = PoodleDymond
		d.CurrentZone = target
	case ZoneWandasWarpHouse:
		if prev == ZoneStoryBookCourse || prev == ZoneStoryBookDecisionZone {
			if d.HasSavedPoodle {
				d.ActivePoodle = d.SavedPreCourse
				d.HasSavedPoodle = false
			}
		}
		d.CurrentZone = target
	default:
		d.CurrentZone = target
	}
	d.TransitionCount++
}

func IsNightWellnessHour(hour24 uint32) bool {
	h := hour24 % 24
	return h >= NightStartHour || h <= NightEndHour
}

func ResolveTheme(preferred StorybookTheme, hour24 uint32, respectWellnessAuto bool) StorybookTheme {
	if respectWellnessAuto && IsNightWellnessHour(hour24) {
		return ThemeNight
	}
	return preferred
}

type WarpEdge struct {
	FromNode uint32
	ToNode   uint32
	Unlocked bool
}

type WarpReachabilityGraph struct {
	nodeCount uint32
	edges     []WarpEdge
}

func NewWarpReachabilityGraph(nodeCount uint32) *WarpReachabilityGraph {
	return &WarpReachabilityGraph{nodeCount: nodeCount}
}

func (g *WarpReachabilityGraph) AddEdge(fromNode, toNode uint32, unlocked bool) bool {
	if fromNode >= g.nodeCount || toNode >= g.nodeCount {
		return false
	}
	g.edges = append(g.edges, WarpEdge{FromNode: fromNode, ToNode: toNode, Unlocked: unlocked})
	return true
}

func (g *WarpReachabilityGraph) ShortestHops(src, dst uint32) int {
	if src >= g.nodeCount || dst >= g.nodeCount {
		return -1
	}
	if src == dst {
		return 0
	}
	dist := make([]int, g.nodeCount)
	for i := range dist {
		dist[i] = -1
	}
	queue := make([]uint32, 0, g.nodeCount)
	dist[src] = 0
	queue = append(queue, src)

	for len(queue) > 0 {
		u := queue[0]
		queue = queue[1:]
		for _, e := range g.edges {
			if e.Unlocked && e.FromNode == u && dist[e.ToNode] < 0 {
				dist[e.ToNode] = dist[u] + 1
				if e.ToNode == dst {
					return dist[e.ToNode]
				}
				queue = append(queue, e.ToNode)
			}
		}
	}
	return -1
}

// SPDX-License-Identifier: GPL-3.0-or-later
package warpgraph

const (
	AreaCount      = 12
	DymondPoodleID = 2
)

type AreaID uint32

const (
	AreaRastaManorFoyer       AreaID = 0
	AreaDishwasherRoom        AreaID = 1
	AreaTeaRoom               AreaID = 2
	AreaLobbyElevator         AreaID = 3
	AreaSkyRamp               AreaID = 4
	AreaPorterManorFoyer      AreaID = 5
	AreaRuggedPlayField       AreaID = 6
	AreaSimulatedGarden       AreaID = 7
	AreaWandasWarpHouse       AreaID = 8
	AreaStoryBookDecisionZone AreaID = 9
	AreaStoryBookCourse       AreaID = 10
	AreaUpperTapestryGallery  AreaID = 11
)

type StorybookRideState struct {
	CurrentArea          AreaID
	ActivePoodleID       uint32
	SavedReturnPoodleID  uint32
	AutoSwitchedToDymond bool
}

type MilestoneRule struct {
	Bit          uint8
	RequiredMask uint64
	RewardCoins  uint32
}

type MilestoneSummary struct {
	CompletedCount  uint32
	UnlockableCount uint32
	UnlockableMask  uint64
	CompletionRatio float64
}

func areaBit(a AreaID) uint16 {
	return uint16(1) << a
}

func OfficialStartArea() AreaID {
	return AreaRastaManorFoyer
}

func AdjacencyMask(area AreaID) uint16 {
	switch area {
	case AreaRastaManorFoyer:
		return areaBit(AreaDishwasherRoom) | areaBit(AreaTeaRoom) |
			areaBit(AreaLobbyElevator) | areaBit(AreaSkyRamp) |
			areaBit(AreaPorterManorFoyer)
	case AreaDishwasherRoom:
		return areaBit(AreaRastaManorFoyer)
	case AreaTeaRoom:
		return areaBit(AreaRastaManorFoyer) | areaBit(AreaSimulatedGarden)
	case AreaLobbyElevator:
		return areaBit(AreaRastaManorFoyer) | areaBit(AreaUpperTapestryGallery)
	case AreaSkyRamp:
		return areaBit(AreaRastaManorFoyer) | areaBit(AreaWandasWarpHouse)
	case AreaPorterManorFoyer:
		return areaBit(AreaRastaManorFoyer) | areaBit(AreaRuggedPlayField) |
			areaBit(AreaSimulatedGarden)
	case AreaRuggedPlayField:
		return areaBit(AreaPorterManorFoyer) | areaBit(AreaSimulatedGarden)
	case AreaSimulatedGarden:
		return areaBit(AreaPorterManorFoyer) | areaBit(AreaRuggedPlayField) |
			areaBit(AreaTeaRoom)
	case AreaWandasWarpHouse:
		return areaBit(AreaSkyRamp) | areaBit(AreaStoryBookDecisionZone)
	case AreaStoryBookDecisionZone:
		return areaBit(AreaWandasWarpHouse) | areaBit(AreaStoryBookCourse)
	case AreaStoryBookCourse:
		return areaBit(AreaStoryBookDecisionZone) | areaBit(AreaWandasWarpHouse)
	case AreaUpperTapestryGallery:
		return areaBit(AreaLobbyElevator)
	default:
		return 0
	}
}

func ShortestPath(start, goal AreaID, unlockedMask uint64) []AreaID {
	mask := unlockedMask | 1
	if start >= AreaCount || goal >= AreaCount {
		return nil
	}
	if ((mask>>start)&1) == 0 || ((mask>>goal)&1) == 0 {
		return nil
	}
	if start == goal {
		return []AreaID{start}
	}

	var parent [AreaCount]int
	for i := range parent {
		parent[i] = -1
	}
	var visited [AreaCount]bool
	queue := make([]AreaID, 0, AreaCount)
	queue = append(queue, start)
	visited[start] = true

	found := false
	for len(queue) > 0 {
		u := queue[0]
		queue = queue[1:]
		if u == goal {
			found = true
			break
		}
		adj := AdjacencyMask(u)
		for v := AreaID(0); v < AreaCount; v++ {
			if ((adj>>v)&1) != 0 && !visited[v] && ((mask>>v)&1) != 0 {
				visited[v] = true
				parent[v] = int(u)
				queue = append(queue, v)
			}
		}
	}
	if !found {
		return nil
	}

	rev := make([]AreaID, 0, AreaCount)
	for cur := int(goal); cur >= 0; cur = parent[cur] {
		rev = append(rev, AreaID(cur))
	}
	for i, j := 0, len(rev)-1; i < j; i, j = i+1, j-1 {
		rev[i], rev[j] = rev[j], rev[i]
	}
	return rev
}

func ApplyTransition(state StorybookRideState, target AreaID) StorybookRideState {
	prev := state.CurrentArea
	state.CurrentArea = target

	if target == AreaStoryBookDecisionZone {
		return state
	}
	if prev == AreaStoryBookDecisionZone && target == AreaStoryBookCourse {
		if !state.AutoSwitchedToDymond {
			state.SavedReturnPoodleID = state.ActivePoodleID
			state.AutoSwitchedToDymond = true
		}
		state.ActivePoodleID = DymondPoodleID
		return state
	}
	if (prev == AreaStoryBookCourse || prev == AreaStoryBookDecisionZone) && target == AreaWandasWarpHouse {
		if state.AutoSwitchedToDymond {
			state.ActivePoodleID = state.SavedReturnPoodleID
			state.AutoSwitchedToDymond = false
		}
	}
	return state
}

func EvaluateMilestones(completedMask uint64, rules []MilestoneRule) MilestoneSummary {
	if len(rules) == 0 {
		return MilestoneSummary{}
	}
	var completed, unlockable uint32
	var unlockMask uint64
	for _, r := range rules {
		if r.Bit >= 64 {
			continue
		}
		bitMask := uint64(1) << r.Bit
		if (completedMask & bitMask) != 0 {
			completed++
		} else if (completedMask & r.RequiredMask) == r.RequiredMask {
			unlockable++
			unlockMask |= bitMask
		}
	}
	return MilestoneSummary{
		CompletedCount:  completed,
		UnlockableCount: unlockable,
		UnlockableMask:  unlockMask,
		CompletionRatio: float64(completed) / float64(len(rules)),
	}
}

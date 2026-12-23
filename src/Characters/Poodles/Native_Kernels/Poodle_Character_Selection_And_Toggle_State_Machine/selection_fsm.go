// SPDX-License-Identifier: GPL-3.0-or-later
package selectionfsm

type MountID int

const (
	MountAbigay MountID = iota
	MountAnninneAmelia
	MountDymond
	MountAbigail
	MountClassicWhite
	MountClassicSmall
	MountClassicYellow
	MountOlgaOlivia
)

type BarkSetting int

const (
	BarkBOW BarkSetting = iota
	BarkClassicA
	BarkClassicAA
	BarkBabylonNoise
)

type ZoneScreen int

const (
	ZonePlayArea ZoneScreen = iota
	ZoneSelectionMenu
	ZoneStorybookDecision
	ZoneStorybookCourse
	ZoneWandasWarpHouse
	ZoneInventory
)

type PoodleSelectionState struct {
	ActivePoodle           MountID
	SavedPriorPoodle       MountID
	HasSavedPrior          bool
	Zone                   ZoneScreen
	UserPrefersClassicBark bool
	FocusedCardIndex       int
	CardCount              int
}

func NewSelectionState(initial MountID) PoodleSelectionState {
	return PoodleSelectionState{
		ActivePoodle:     initial,
		SavedPriorPoodle: initial,
		Zone:             ZonePlayArea,
		FocusedCardIndex: int(initial),
		CardCount:        8,
	}
}

func (s *PoodleSelectionState) ResolveBark() BarkSetting {
	switch s.ActivePoodle {
	case MountOlgaOlivia:
		return BarkBabylonNoise
	case MountClassicWhite, MountClassicSmall:
		return BarkClassicA
	case MountClassicYellow:
		return BarkClassicAA
	case MountDymond:
		if s.UserPrefersClassicBark {
			return BarkClassicAA
		}
		return BarkBOW
	default:
		if s.UserPrefersClassicBark {
			return BarkClassicA
		}
		return BarkBOW
	}
}

func (s *PoodleSelectionState) ToggleBarkPreference() {
	if s.ActivePoodle <= MountAbigail {
		s.UserPrefersClassicBark = !s.UserPrefersClassicBark
	}
}

func (s *PoodleSelectionState) TransitionZone(next ZoneScreen) {
	switch next {
	case ZoneStorybookDecision:
		s.Zone = next
	case ZoneStorybookCourse:
		if !s.HasSavedPrior {
			s.SavedPriorPoodle = s.ActivePoodle
			s.HasSavedPrior = true
		}
		s.ActivePoodle = MountDymond
		s.Zone = next
	case ZoneWandasWarpHouse:
		if s.HasSavedPrior {
			s.ActivePoodle = s.SavedPriorPoodle
			s.HasSavedPrior = false
		}
		s.Zone = next
	default:
		s.Zone = next
	}
}

func (s *PoodleSelectionState) RouteArrowKey(delta int) (movePoodle bool, navigateUI bool) {
	if s.Zone == ZoneSelectionMenu || s.Zone == ZoneStorybookDecision || s.Zone == ZoneInventory {
		if s.CardCount > 0 {
			s.FocusedCardIndex = ((s.FocusedCardIndex+delta)%s.CardCount + s.CardCount) % s.CardCount
		}
		return false, true
	}
	return true, false
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (Go)

package worldtopology

import "math"

const (
	StartingLevel           = 0
	SkyRampWidthFt          = 19.5
	StorybookNightStartHour = 16
	StorybookNightEndHour   = 3
	DymondDaisyID           = 2

	AreaRastaManorFoyer       = 0
	AreaPorterManorFoyer      = 1
	AreaTeaRoom               = 2
	AreaDishwasherRoom        = 3
	AreaRuggedPlayField       = 4
	AreaSimulatedGarden       = 5
	AreaWandasWarpHouse       = 6
	AreaStorybookDecisionZone = 7
	AreaStorybookCourse       = 8
	AreaPixelGardenGallop     = 9

	ThemeWhite = 0
	ThemeCream = 1
	ThemeNight = 2
)

type TarcistZone struct {
	CenterXFt, CenterYFt, WidthFt, DepthFt float64
}

func (z TarcistZone) IsValid() bool {
	return math.Abs(z.WidthFt-SkyRampWidthFt) <= 1e-6 && z.DepthFt > 0.0
}

func (z TarcistZone) Contains(xFt, yFt float64) bool {
	if !z.IsValid() {
		return false
	}
	hw, hd := z.WidthFt*0.5, z.DepthFt*0.5
	return xFt >= z.CenterXFt-hw && xFt <= z.CenterXFt+hw && yFt >= z.CenterYFt-hd && yFt <= z.CenterYFt+hd
}

func IsStorybookNightHour(hour24 int) bool {
	h := ((hour24 % 24) + 24) % 24
	return h >= StorybookNightStartHour || h < StorybookNightEndHour
}

func ResolveStorybookTheme(hour24, userDayTheme int) int {
	if IsStorybookNightHour(hour24) {
		return ThemeNight
	}
	if userDayTheme == ThemeCream {
		return ThemeCream
	}
	return ThemeWhite
}

type PortalSession struct {
	CurrentLevel       int
	CurrentArea        int
	ActivePoodleID     int
	SavedPriorPoodleID int
	AutoSwitched       bool
	HotWaterValveOn    bool
}

func NewPortalSession(initialPoodleID int) *PortalSession {
	return &PortalSession{
		CurrentLevel:       StartingLevel,
		CurrentArea:        AreaRastaManorFoyer,
		ActivePoodleID:     initialPoodleID,
		SavedPriorPoodleID: -1,
		HotWaterValveOn:    true,
	}
}

func (s *PortalSession) TransitionArea(target int) {
	prev := s.CurrentArea
	if target == AreaStorybookDecisionZone {
		s.CurrentArea = target
		return
	}
	if target == AreaStorybookCourse {
		if !s.AutoSwitched && s.ActivePoodleID != DymondDaisyID {
			s.SavedPriorPoodleID = s.ActivePoodleID
			s.ActivePoodleID = DymondDaisyID
			s.AutoSwitched = true
		}
		s.CurrentArea = target
		return
	}
	if target == AreaWandasWarpHouse && (prev == AreaStorybookCourse || prev == AreaStorybookDecisionZone) {
		if s.AutoSwitched && s.SavedPriorPoodleID >= 0 {
			s.ActivePoodleID = s.SavedPriorPoodleID
		}
		s.SavedPriorPoodleID = -1
		s.AutoSwitched = false
		s.CurrentArea = target
		return
	}
	s.CurrentArea = target
}

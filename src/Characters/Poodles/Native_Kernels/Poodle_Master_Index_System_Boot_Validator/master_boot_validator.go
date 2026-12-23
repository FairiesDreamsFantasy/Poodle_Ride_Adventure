// SPDX-License-Identifier: GPL-3.0-or-later
package bootvalidator

type BootProbe struct {
	LogicalCpuCount             uint32
	BrowserRamMb                uint32
	StartingLevelID             uint32
	LocalHour24                 uint32
	HudBottomPx                 float64
	CanvasTopPx                 float64
	BiosVirtualizationEnabled   bool
	DisambiguationZeroFallback  bool
}

type BootVerdict struct {
	BootReady                  bool
	NightModeWellnessActive    bool
	HudAboveCanvasValid        bool
	StartingLevelValid         bool
	AllocatedArenaPages64k     uint32
	ErrorCode                  uint32
}

func IsNightWellnessHour(hour24 uint32) bool {
	h := hour24 % 24
	return h >= 16 || h <= 3
}

func ValidateBoot(p BootProbe) BootVerdict {
	night := IsNightWellnessHour(p.LocalHour24)
	hudOk := p.HudBottomPx <= p.CanvasTopPx+1e-9
	lvlOk := p.StartingLevelID == 0
	pages := p.BrowserRamMb
	if pages < 256 {
		pages = 256
	} else if pages > 4096 {
		pages = 4096
	}
	var err uint32
	if p.LogicalCpuCount < 1 || !p.BiosVirtualizationEnabled {
		err |= 1 << 0
	}
	if !hudOk {
		err |= 1 << 1
	}
	if !lvlOk {
		err |= 1 << 2
	}
	if !p.DisambiguationZeroFallback {
		err |= 1 << 3
	}
	return BootVerdict{err == 0, night, hudOk, lvlOk, pages, err}
}

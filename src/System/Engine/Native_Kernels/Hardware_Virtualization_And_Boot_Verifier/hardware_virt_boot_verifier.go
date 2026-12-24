// SPDX-License-Identifier: GPL-3.0-or-later
// Package bootverifier implements scientific boot sequence & Zero-Fallback disambiguation checks.
package bootverifier

const (
	BarkModernBow       = 1
	BarkClassicA        = 2
	BarkBabylonianNoise = 9
	NoseWarmDry         = 1
	NoseColdWet         = 2
)

type DisambiguationRecord struct {
	CharacterID         uint32
	DefaultBarkRoute    uint32
	NoseStandard        uint32
	GallopPeriodMs      uint32
	PettingGain         float64
	UsesCraftedJump     bool
	HeadStabilityLocked bool
}

func DisambiguateCharacter(id uint32) (DisambiguationRecord, bool) {
	switch id {
	case 1, 2, 3:
		return DisambiguationRecord{id, BarkModernBow, NoseWarmDry, 400, 1.040, true, true}, true
	case 4:
		return DisambiguationRecord{4, BarkModernBow, NoseWarmDry, 300, 1.050, true, true}, true
	case 5:
		return DisambiguationRecord{5, BarkClassicA, NoseWarmDry, 400, 1.040, true, true}, true
	case 90, 91:
		return DisambiguationRecord{id, BarkBabylonianNoise, NoseColdWet, 0, 0.0, false, false}, true
	default:
		return DisambiguationRecord{}, false
	}
}

func EstimateCanvasRamMB(w, h, dpr float64, buffers uint32) float64 {
	if w <= 0 || h <= 0 || dpr <= 0 || buffers == 0 {
		return 0
	}
	return (w * dpr * h * dpr * 4.0 * float64(buffers)) / (1024.0 * 1024.0)
}

// SPDX-License-Identifier: GPL-3.0-or-later
package formantsynth

import "math"

const AbigayMainYipGain = 0.5125

type VoiceProfileID int

const (
	VoiceAbigay VoiceProfileID = iota
	VoiceAnninneAmelia
	VoiceDymond
	VoiceAbigail
	VoiceClassicA
	VoiceClassicAA
	VoiceBabylonian
)

type FormantBand struct {
	CenterHz    float64
	BandwidthHz float64
	Amplitude   float64
}

type VoicePreset struct {
	ID             VoiceProfileID
	F0Hz           float64
	OutputGain     float64
	OpenQuotient   float64
	Bands          [4]FormantBand
	CraftedAllowed bool
}

func GetPreset(id VoiceProfileID) VoicePreset {
	switch id {
	case VoiceBabylonian:
		return VoicePreset{ID: id, CraftedAllowed: false}
	case VoiceAbigay:
		return VoicePreset{id, 360, AbigayMainYipGain, 0.56, [4]FormantBand{{680, 95, 0.88}, {1420, 130, 0.64}, {2680, 185, 0.36}, {3750, 240, 0.18}}, true}
	case VoiceAnninneAmelia:
		return VoicePreset{id, 374, 0.500, 0.54, [4]FormantBand{{705, 92, 0.86}, {1480, 128, 0.66}, {2790, 180, 0.38}, {3890, 235, 0.20}}, true}
	case VoiceDymond:
		return VoicePreset{id, 330, 0.500, 0.62, [4]FormantBand{{590, 105, 0.92}, {1310, 140, 0.62}, {2520, 195, 0.34}, {3520, 250, 0.16}}, true}
	case VoiceAbigail:
		return VoicePreset{id, 385, 0.500, 0.52, [4]FormantBand{{725, 88, 0.84}, {1560, 122, 0.68}, {2880, 175, 0.40}, {4020, 225, 0.22}}, true}
	case VoiceClassicAA:
		return VoicePreset{id, 320, 0.480, 0.64, [4]FormantBand{{560, 110, 0.90}, {1240, 150, 0.58}, {2400, 210, 0.30}, {3380, 260, 0.14}}, true}
	default:
		return VoicePreset{id, 345, 0.485, 0.60, [4]FormantBand{{620, 102, 0.89}, {1360, 142, 0.60}, {2580, 200, 0.32}, {3600, 250, 0.15}}, true}
	}
}

func GlottalExcitation(phase01, openQuotient float64) float64 {
	t := phase01 - math.Floor(phase01)
	oq := math.Max(0.25, math.Min(0.88, openQuotient))
	if t >= oq {
		return 0
	}
	u := t / oq
	return (3*u*u - 4*u*u*u) * (1 - u)
}

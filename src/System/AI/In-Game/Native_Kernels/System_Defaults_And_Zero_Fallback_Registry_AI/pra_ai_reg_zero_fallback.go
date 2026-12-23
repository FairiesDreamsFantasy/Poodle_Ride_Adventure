// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (Go)

package zerofallbackregistry

import "math"

type CharacterID uint8

const (
	CharNone CharacterID = iota
	CharAbigay
	CharAnninneAmelia
	CharDymond
	CharAbigail
	CharClassicWhiteA
	CharClassicWhiteAA
	CharOlgaOlivia
	CharPriscilla
)

type Lineage uint8

const (
	LineageCraftedPrimary Lineage = iota + 1
	LineageCraftedAlly
	LineageClassicWhite
	LineageBabylonian
)

type BarkPreference uint8

const (
	BarkPrefDefaultBow BarkPreference = iota
	BarkPrefClassic
)

type BarkRoute uint8

const (
	BarkRouteInvalid BarkRoute = iota
	BarkRouteBow
	BarkRouteClassicA
	BarkRouteClassicAA
	BarkRouteBabylonian
)

type NoseStandard uint8

const (
	NoseWarmDry NoseStandard = iota + 1
	NoseColdWet
	NoseNone
)

type CharacterProfile struct {
	CharID             CharacterID
	Lineage            Lineage
	NoseStandard       NoseStandard
	MainYipGain        float64
	PettingGain        float64
	GallopStepMs       float64
	EchoDelay1Ms       float64
	EchoDelay2Ms       float64
	BowPitchScale      float64
	TailAngleDeg       float64
	HeadLockedToPoodle bool
	UsesCraftedJump    bool
	UsesElegantGallop  bool
	Uses16UnitStep     bool
	IsBabylonian       bool
	AllowsBowBark      bool
	ClassicBarkRoute   BarkRoute
}

type BarkResolution struct {
	Ok                 bool
	Route              BarkRoute
	PitchScale         float64
	EchoDelay1Ms       float64
	EchoDelay2Ms       float64
	BabylonianIsolated bool
}

type AuditReport struct {
	AllInvariantsValid bool
	CraftedCount       int
	ClassicCount       int
	BabylonianCount    int
	ScientificChecksum uint64
}

func fnvMix(h, v uint64) uint64 {
	return (h ^ v) * 1099511628211
}

func LookupProfile(id CharacterID) (CharacterProfile, bool) {
	switch id {
	case CharAbigay:
		return CharacterProfile{id, LineageCraftedPrimary, NoseWarmDry, 0.5125, 1.040, 400, 150, 300, 1.000, 38, true, true, true, true, false, true, BarkRouteClassicA}, true
	case CharAnninneAmelia:
		return CharacterProfile{id, LineageCraftedPrimary, NoseWarmDry, 0.5000, 1.040, 400, 120, 250, 1.065, 45, true, true, true, true, false, true, BarkRouteClassicA}, true
	case CharDymond:
		return CharacterProfile{id, LineageCraftedPrimary, NoseWarmDry, 0.5000, 1.040, 400, 150, 300, 0.940, 40, true, true, true, true, false, true, BarkRouteClassicAA}, true
	case CharAbigail:
		return CharacterProfile{id, LineageCraftedAlly, NoseWarmDry, 0.5000, 1.050, 300, 150, 300, 1.115, 42, true, true, true, true, false, true, BarkRouteClassicA}, true
	case CharClassicWhiteA:
		return CharacterProfile{id, LineageClassicWhite, NoseWarmDry, 0.5000, 1.000, 400, 150, 300, 1.000, 35, true, true, true, true, false, false, BarkRouteClassicA}, true
	case CharClassicWhiteAA:
		return CharacterProfile{id, LineageClassicWhite, NoseWarmDry, 0.5000, 1.000, 300, 150, 300, 1.000, 35, true, true, true, true, false, false, BarkRouteClassicAA}, true
	case CharOlgaOlivia:
		return CharacterProfile{id, LineageBabylonian, NoseColdWet, 0, 0.720, 0, 0, 0, 0, 0, false, false, false, false, true, false, BarkRouteBabylonian}, true
	case CharPriscilla:
		return CharacterProfile{id, LineageBabylonian, NoseNone, 0, 0.650, 0, 0, 0, 0, 0, false, false, false, false, true, false, BarkRouteBabylonian}, true
	default:
		return CharacterProfile{}, false
	}
}

func ResolveBarkRoute(id CharacterID, pref BarkPreference) BarkResolution {
	p, ok := LookupProfile(id)
	if !ok {
		return BarkResolution{Ok: false, Route: BarkRouteInvalid}
	}
	if p.IsBabylonian {
		return BarkResolution{Ok: true, Route: BarkRouteBabylonian, BabylonianIsolated: true}
	}
	if p.Lineage == LineageClassicWhite {
		return BarkResolution{Ok: true, Route: p.ClassicBarkRoute, PitchScale: p.BowPitchScale, EchoDelay1Ms: p.EchoDelay1Ms, EchoDelay2Ms: p.EchoDelay2Ms}
	}
	route := BarkRouteBow
	if pref == BarkPrefClassic {
		route = p.ClassicBarkRoute
	}
	return BarkResolution{Ok: true, Route: route, PitchScale: p.BowPitchScale, EchoDelay1Ms: p.EchoDelay1Ms, EchoDelay2Ms: p.EchoDelay2Ms}
}

func CanUseCraftedJump(id CharacterID) bool {
	p, ok := LookupProfile(id)
	return ok && p.UsesCraftedJump && !p.IsBabylonian
}

func CanUseElegantGallop(id CharacterID) bool {
	p, ok := LookupProfile(id)
	return ok && p.UsesElegantGallop && p.Uses16UnitStep && !p.IsBabylonian
}

func ValidateSkyRampWidth(widthFeet float64) bool {
	return math.Abs(widthFeet-19.5) <= 1e-6
}

func ValidateAbigayYipGain(gain float64) bool {
	return math.Abs(gain-0.5125) <= 1e-6
}

func ProfileChecksum(p CharacterProfile) uint64 {
	var h uint64 = 14695981039346656037
	h = fnvMix(h, uint64(p.CharID))
	h = fnvMix(h, uint64(p.Lineage))
	h = fnvMix(h, uint64(p.NoseStandard))
	h = fnvMix(h, math.Float64bits(p.MainYipGain))
	h = fnvMix(h, math.Float64bits(p.PettingGain))
	h = fnvMix(h, math.Float64bits(p.GallopStepMs))
	h = fnvMix(h, math.Float64bits(p.EchoDelay1Ms))
	h = fnvMix(h, math.Float64bits(p.EchoDelay2Ms))
	h = fnvMix(h, math.Float64bits(p.BowPitchScale))
	h = fnvMix(h, math.Float64bits(p.TailAngleDeg))
	if p.UsesCraftedJump {
		h = fnvMix(h, 1)
	} else {
		h = fnvMix(h, 0)
	}
	if p.IsBabylonian {
		h = fnvMix(h, 1)
	} else {
		h = fnvMix(h, 0)
	}
	return h
}

func AuditAllCharacters() AuditReport {
	roster := []CharacterID{
		CharAbigay, CharAnninneAmelia, CharDymond, CharAbigail,
		CharClassicWhiteA, CharClassicWhiteAA, CharOlgaOlivia, CharPriscilla,
	}
	rep := AuditReport{AllInvariantsValid: true, ScientificChecksum: 14695981039346656037}
	for _, id := range roster {
		p, ok := LookupProfile(id)
		if !ok {
			rep.AllInvariantsValid = false
			continue
		}
		rep.ScientificChecksum = fnvMix(rep.ScientificChecksum, ProfileChecksum(p))
		switch p.Lineage {
		case LineageCraftedPrimary, LineageCraftedAlly:
			rep.CraftedCount++
			if p.NoseStandard != NoseWarmDry || !p.HeadLockedToPoodle || !p.AllowsBowBark {
				rep.AllInvariantsValid = false
			}
		case LineageClassicWhite:
			rep.ClassicCount++
			br := ResolveBarkRoute(id, BarkPrefDefaultBow)
			if p.AllowsBowBark || br.Route == BarkRouteBow {
				rep.AllInvariantsValid = false
			}
		case LineageBabylonian:
			rep.BabylonianCount++
			if p.UsesCraftedJump || p.UsesElegantGallop || p.Uses16UnitStep || p.AllowsBowBark {
				rep.AllInvariantsValid = false
			}
		}
	}
	if _, ok := LookupProfile(CharNone); ok {
		rep.AllInvariantsValid = false
	}
	return rep
}

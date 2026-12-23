// SPDX-License-Identifier: GPL-3.0-or-later
package barkrouter

type CharacterID int

const (
	CharUnknown CharacterID = iota
	CharAbigay
	CharAnninne
	CharDymond
	CharAbigail
	CharClassicWhiteA
	CharClassicWhiteAA
	CharOlgaOlivia
	CharChloe
)

type SynthesisPath int

const (
	PathRejectedZeroFallback SynthesisPath = iota
	PathBowStandard
	PathClassicA
	PathClassicAA
	PathBabylonianIsolated
)

type RouteSpec struct {
	Path           SynthesisPath
	CarrierHz      float64
	PeakGain       float64
	EchoTap1Ms     float64
	EchoTap2Ms     float64
	AllowBowToggle bool
}

func ResolveRoute(id CharacterID, preferClassic bool) RouteSpec {
	switch id {
	case CharAbigay:
		p := PathBowStandard
		if preferClassic {
			p = PathClassicA
		}
		return RouteSpec{p, 685.0, 0.5125, 150.0, 300.0, true}
	case CharAnninne:
		p := PathBowStandard
		if preferClassic {
			p = PathClassicA
		}
		return RouteSpec{p, 650.0, 0.5000, 120.0, 250.0, true}
	case CharDymond:
		p := PathBowStandard
		if preferClassic {
			p = PathClassicAA
		}
		return RouteSpec{p, 590.0, 0.5000, 150.0, 300.0, true}
	case CharAbigail:
		p := PathBowStandard
		if preferClassic {
			p = PathClassicAA
		}
		return RouteSpec{p, 715.0, 0.5000, 150.0, 300.0, true}
	case CharClassicWhiteA:
		return RouteSpec{PathClassicA, 640.0, 0.5000, 150.0, 300.0, false}
	case CharClassicWhiteAA:
		return RouteSpec{PathClassicAA, 610.0, 0.5000, 150.0, 300.0, false}
	case CharOlgaOlivia, CharChloe:
		return RouteSpec{PathBabylonianIsolated, 0, 0, 0, 0, false}
	default:
		return RouteSpec{PathRejectedZeroFallback, 0, 0, 0, 0, false}
	}
}

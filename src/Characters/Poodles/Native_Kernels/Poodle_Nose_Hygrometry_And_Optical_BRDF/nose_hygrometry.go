// SPDX-License-Identifier: GPL-3.0-or-later
package nosehygrometry

import "math"

type NoseStandard int

const (
	StdRejected NoseStandard = iota
	StdAWarmDry
	StdCColdWet
)

type NoseBreedID int

const (
	BreedUnknown NoseBreedID = iota
	BreedAbigay
	BreedAnninne
	BreedDymond
	BreedAbigail
	BreedOlgaOlivia
)

type NoseBrdfResult struct {
	Standard             NoseStandard
	SurfaceTempC         float64
	MoistureFilmUm       float64
	Roughness            float64
	SmithGgxSpecular     float64
	MirrorCatchlightGain float64
	WarmAndDry           bool
}

func Classify(id NoseBreedID) NoseStandard {
	switch id {
	case BreedAbigay, BreedAnninne, BreedDymond, BreedAbigail:
		return StdAWarmDry
	case BreedOlgaOlivia:
		return StdCColdWet
	default:
		return StdRejected
	}
}

func EvaluateBRDF(id NoseBreedID, ndl, ndv, ndh, humidity float64) NoseBrdfResult {
	stdMode := Classify(id)
	if stdMode == StdRejected {
		return NoseBrdfResult{Standard: stdMode, Roughness: 1.0}
	}
	l, v, h, hum := math.Max(0, math.Min(1, ndl)), math.Max(1e-3, math.Min(1, ndv)), math.Max(0, math.Min(1, ndh)), math.Max(0, math.Min(1, humidity))
	dry := stdMode == StdAWarmDry
	rough := 0.032
	if dry {
		rough = 0.140
	}
	a := rough * rough
	a2 := a * a
	denom := (h*h)*(a2-1.0) + 1.0
	ndf := a2 / (math.Pi*denom*denom + 1e-12)
	k := ((rough + 1.0) * (rough + 1.0)) / 8.0
	geom := (v / (v*(1.0-k) + k)) * (math.Max(1e-4, l) / (math.Max(1e-4, l)*(1.0-k) + k))
	f0 := 0.048
	if !dry {
		f0 = math.Pow((1.333-1.0)/2.333, 2.0)
	}
	fres := f0 + (1.0-f0)*math.Pow(1.0-h, 5.0)
	spec := (ndf * geom * fres) / (4.0*v*math.Max(l, 1e-3) + 1e-6)
	if dry {
		return NoseBrdfResult{stdMode, 36.8 - 0.15*hum, 0, rough, spec, math.Max(0.35, math.Min(1.85, 0.35+1.25*spec)), true}
	}
	return NoseBrdfResult{stdMode, 26.4 - 1.8*(1-hum), 14.0 + 18.0*hum, rough, spec, math.Max(0.15, math.Min(1.40, 0.15+0.90*spec)), false}
}

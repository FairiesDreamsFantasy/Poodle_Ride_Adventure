// SPDX-License-Identifier: GPL-3.0-or-later
package pawdisplacement

import "math"

const AnninnePadRGB uint32 = 0xB83A14

type GroundClass int

const (
	GroundStoneRigid GroundClass = iota
	GroundHardwood
	GroundTurf
	GroundPackedDirt
	GroundSandMulch
	GroundMud
	GroundSnow
	GroundShallowWater
)

type BekkerSoilParams struct {
	Ground         GroundClass
	KcKpaPerMn     float64
	KPhiKpaPerMn1  float64
	ExponentN      float64
	RetentionAlpha float64
	Splashes       bool
}

var SoilTable = [8]BekkerSoilParams{
	{GroundStoneRigid, 1800, 24000, 1.00, 0.00, false},
	{GroundHardwood, 1200, 16000, 1.00, 0.02, false},
	{GroundTurf, 35, 720, 0.85, 0.35, false},
	{GroundPackedDirt, 28, 540, 0.82, 0.55, false},
	{GroundSandMulch, 6.4, 180, 1.10, 0.82, false},
	{GroundMud, 4.2, 68, 0.68, 0.94, true},
	{GroundSnow, 5.1, 115, 1.25, 0.90, false},
	{GroundShallowWater, 1.2, 24, 0.55, 0.05, true},
}

type PawImpression struct {
	Ground             GroundClass
	SinkageMm          float64
	ContactPressureKpa float64
	PadRoundness       float64
	PadHexRGB          uint32
	ScatterVelocityMps float64
	Stamped            bool
}

func ComputeImpression(gc GroundClass, normalForceN, pawWidthM float64, isAnninne, pauseGuard bool) PawImpression {
	roundness := 0.72
	rgb := uint32(0x2B2420)
	if isAnninne {
		roundness = 0.94
		rgb = AnninnePadRGB
	}
	if pauseGuard || normalForceN <= 0 {
		return PawImpression{Ground: gc, PadRoundness: roundness, PadHexRGB: rgb}
	}
	soil := SoilTable[int(gc)]
	b := math.Max(0.025, math.Min(0.14, pawWidthM))
	pKpa := (normalForceN / (b * b * 1.12)) * 0.001
	modEq := math.Max(1.0, soil.KcKpaPerMn/b+soil.KPhiKpaPerMn1)
	zMm := math.Min(34.0, math.Pow(math.Max(0, pKpa/modEq), 1.0/math.Max(0.35, soil.ExponentN))*1000.0)
	eff := zMm * (0.25 + 0.75*soil.RetentionAlpha)
	scatter := soil.RetentionAlpha * math.Min(2.2, 0.06*math.Sqrt(normalForceN))
	if soil.Splashes {
		scatter = math.Min(3.8, 0.14*math.Sqrt(normalForceN))
	}
	return PawImpression{gc, eff, pKpa, roundness, rgb, scatter, eff > 0.15 || soil.Splashes}
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surface Impact Acoustics Runtime (Go)
// Concurrent-safe SI surface material solver across all 32 indoor/outdoor
// substrates with Hertzian contact physics and Babylonian isolation.

package surfaceimpactacoustics

import (
	"errors"
	"math"
)

const (
	HoofImpedanceRayl = 3.28e6
	PawYoungsModulus  = 4.5e7
	PawPoissonRatio   = 0.42
	GravityMps2       = 9.80665
	ForelimbShare     = 0.62
	HindlimbShare     = 0.38
)

var ErrBabylonianIsolated = errors.New("babylonian character isolated from crafted surface landing physics")

type SurfaceID uint32

const (
	SurfMarble SurfaceID = iota
	SurfHardwood
	SurfCeramicTile
	SurfLinoleum
	SurfCarpet
	SurfTerrazzo
	SurfSlate
	SurfConcrete
	SurfBrick
	SurfGlass
	SurfMetalGrate
	SurfSteelDeck
	SurfRubberMat
	SurfCork
	SurfBamboo
	SurfTatami
	SurfGrass
	SurfGravel
	SurfSand
	SurfDirt
	SurfMulch
	SurfSoil
	SurfSnow
	SurfIce
	SurfCobblestone
	SurfAsphalt
	SurfWoodDeck
	SurfStonePaver
	SurfMud
	SurfMoss
	SurfWetStone
	SurfShallowWater
)

type CharacterClass uint32

const (
	CharCraftedStandardA CharacterClass = iota
	CharCraftedStandardAA
	CharClassicWhite
	CharBabylonianIsolated
)

type MaterialProps struct {
	ID                SurfaceID
	Name              string
	DensityKgM3       float64
	YoungsModulusPa   float64
	PoissonRatio      float64
	LossFactorEta     float64
	Absorption1kHz    float64
	KineticFrictionMu float64
	GrainDiameterM    float64
	FundamentalHz     float64
	ModalRatios       [4]float64
	HollowBody        bool
	LowFriction       bool
	Granular          bool
}

var Materials = [32]MaterialProps{
	{SurfMarble, "marble", 2710, 5.5e10, 0.25, 0.0045, 0.01, 0.16, 0.0, 420, [4]float64{1.0, 2.31, 3.74, 5.19}, false, true, false},
	{SurfHardwood, "hardwood", 740, 1.15e10, 0.34, 0.022, 0.08, 0.42, 0.0, 185, [4]float64{1.0, 1.92, 3.18, 4.65}, true, false, false},
	{SurfCeramicTile, "ceramic_tile", 2350, 6.2e10, 0.22, 0.0055, 0.02, 0.19, 0.0, 510, [4]float64{1.0, 2.18, 3.55, 4.92}, false, true, false},
	{SurfLinoleum, "linoleum", 1250, 1.8e9, 0.39, 0.068, 0.06, 0.38, 0.0, 240, [4]float64{1.0, 1.76, 2.84, 4.10}, false, false, false},
	{SurfCarpet, "carpet", 260, 4.2e6, 0.45, 0.340, 0.58, 0.82, 0.0, 92, [4]float64{1.0, 1.54, 2.22, 3.05}, false, false, false},
	{SurfTerrazzo, "terrazzo", 2520, 4.8e10, 0.23, 0.0065, 0.02, 0.24, 0.0, 390, [4]float64{1.0, 2.27, 3.68, 5.12}, false, true, false},
	{SurfSlate, "slate", 2780, 6.4e10, 0.24, 0.0072, 0.02, 0.31, 0.0, 365, [4]float64{1.0, 2.22, 3.60, 4.98}, false, false, false},
	{SurfConcrete, "concrete", 2400, 3.2e10, 0.20, 0.016, 0.03, 0.68, 0.0, 290, [4]float64{1.0, 2.09, 3.41, 4.80}, false, false, false},
	{SurfBrick, "brick", 1920, 1.7e10, 0.21, 0.024, 0.05, 0.72, 0.0, 310, [4]float64{1.0, 2.04, 3.30, 4.62}, false, false, false},
	{SurfGlass, "glass", 2500, 7.0e10, 0.22, 0.0018, 0.01, 0.15, 0.0, 640, [4]float64{1.0, 2.41, 3.92, 5.64}, false, true, false},
	{SurfMetalGrate, "metal_grate", 7850, 2.0e11, 0.29, 0.0022, 0.02, 0.56, 0.0, 480, [4]float64{1.0, 2.75, 4.38, 6.14}, true, false, false},
	{SurfSteelDeck, "steel_deck", 7850, 2.05e11, 0.29, 0.0028, 0.02, 0.44, 0.0, 330, [4]float64{1.0, 2.58, 4.11, 5.88}, true, false, false},
	{SurfRubberMat, "rubber_mat", 1140, 1.8e7, 0.48, 0.210, 0.28, 0.92, 0.0, 115, [4]float64{1.0, 1.61, 2.38, 3.24}, false, false, false},
	{SurfCork, "cork", 240, 2.5e7, 0.08, 0.165, 0.34, 0.62, 0.0, 148, [4]float64{1.0, 1.68, 2.52, 3.46}, false, false, false},
	{SurfBamboo, "bamboo", 680, 1.5e10, 0.32, 0.019, 0.07, 0.39, 0.0, 225, [4]float64{1.0, 1.98, 3.27, 4.74}, true, false, false},
	{SurfTatami, "tatami", 320, 1.4e7, 0.36, 0.245, 0.46, 0.64, 0.0, 112, [4]float64{1.0, 1.59, 2.33, 3.19}, false, false, false},
	{SurfGrass, "grass", 420, 8.5e6, 0.40, 0.310, 0.62, 0.74, 0.002, 98, [4]float64{1.0, 1.52, 2.18, 2.94}, false, false, false},
	{SurfGravel, "gravel", 1680, 2.4e8, 0.28, 0.145, 0.36, 0.61, 0.014, 260, [4]float64{1.0, 1.88, 2.96, 4.21}, false, false, true},
	{SurfSand, "sand", 1580, 6.5e7, 0.31, 0.260, 0.48, 0.54, 0.0005, 134, [4]float64{1.0, 1.64, 2.42, 3.31}, false, false, true},
	{SurfDirt, "dirt", 1480, 9.2e7, 0.32, 0.215, 0.42, 0.66, 0.0012, 152, [4]float64{1.0, 1.70, 2.55, 3.58}, false, false, true},
	{SurfMulch, "mulch", 460, 1.2e7, 0.35, 0.295, 0.56, 0.69, 0.022, 126, [4]float64{1.0, 1.63, 2.44, 3.37}, false, false, true},
	{SurfSoil, "soil", 1360, 5.4e7, 0.34, 0.255, 0.49, 0.71, 0.0008, 130, [4]float64{1.0, 1.66, 2.48, 3.41}, false, false, true},
	{SurfSnow, "snow", 310, 5.2e6, 0.26, 0.380, 0.78, 0.22, 0.0018, 86, [4]float64{1.0, 1.48, 2.11, 2.86}, false, true, true},
	{SurfIce, "ice", 917, 9.1e9, 0.33, 0.0095, 0.03, 0.07, 0.0, 445, [4]float64{1.0, 2.34, 3.81, 5.33}, false, true, false},
	{SurfCobblestone, "cobblestone", 2580, 4.4e10, 0.24, 0.011, 0.04, 0.64, 0.0, 340, [4]float64{1.0, 2.14, 3.49, 4.86}, false, false, false},
	{SurfAsphalt, "asphalt", 2320, 1.1e10, 0.30, 0.042, 0.06, 0.78, 0.0, 245, [4]float64{1.0, 1.95, 3.12, 4.44}, false, false, false},
	{SurfWoodDeck, "wood_deck", 620, 9.8e9, 0.35, 0.028, 0.11, 0.51, 0.0, 162, [4]float64{1.0, 1.86, 3.04, 4.42}, true, false, false},
	{SurfStonePaver, "stone_paver", 2480, 3.9e10, 0.23, 0.013, 0.04, 0.67, 0.0, 355, [4]float64{1.0, 2.16, 3.52, 4.91}, false, false, false},
	{SurfMud, "mud", 1720, 3.1e6, 0.46, 0.420, 0.54, 0.29, 0.0002, 82, [4]float64{1.0, 1.44, 2.02, 2.74}, false, true, false},
	{SurfMoss, "moss", 290, 3.6e6, 0.41, 0.360, 0.72, 0.58, 0.0, 88, [4]float64{1.0, 1.49, 2.14, 2.89}, false, false, false},
	{SurfWetStone, "wet_stone", 2640, 5.1e10, 0.24, 0.0085, 0.02, 0.21, 0.0, 385, [4]float64{1.0, 2.24, 3.64, 5.06}, false, true, false},
	{SurfShallowWater, "shallow_water", 998, 2.2e9, 0.49, 0.480, 0.12, 0.18, 0.0, 210, [4]float64{1.0, 1.72, 2.68, 3.85}, false, true, false},
}

type ModalVoice struct {
	FreqHz  float64
	DecayS  float64
	Gain    float64
	QFactor float64
}

type LimbPhase struct {
	OnsetDelayS       float64
	PeakForceN        float64
	HertzContactS     float64
	EnergyJoules      float64
	TransientGain     float64
	TransientCutoffHz float64
	Modes             [4]ModalVoice
}

type LandingPlan struct {
	SurfaceID             SurfaceID
	LongitudinalSpeedMps  float64
	AcousticImpedanceRayl float64
	TransmissionCoeff     float64
	Forelimb              LimbPhase
	Hindlimb              LimbPhase
	SkidActive            bool
	SkidDurationS         float64
}

func clampFinite(x, lo, hi float64) float64 {
	if math.IsNaN(x) || math.IsInf(x, 0) {
		return lo
	}
	if x < lo {
		return lo
	}
	if x > hi {
		return hi
	}
	return x
}

func MaterialFor(id SurfaceID) MaterialProps {
	if int(id) >= len(Materials) {
		return Materials[SurfHardwood]
	}
	return Materials[id]
}

func LongitudinalSpeed(m MaterialProps) float64 {
	nu := clampFinite(m.PoissonRatio, 0.0, 0.495)
	factor := (1.0 - nu) / ((1.0 + nu) * (1.0 - 2.0*nu))
	return clampFinite(math.Sqrt(m.YoungsModulusPa*factor/m.DensityKgM3), 45.0, 6800.0)
}

func ImpedanceTransmission(z1, z2 float64) float64 {
	if math.IsNaN(z1) || math.IsNaN(z2) || z1 <= 0 || z2 <= 0 {
		return 0
	}
	s := z1 + z2
	return clampFinite((4.0*z1*z2)/(s*s), 0.0, 1.0)
}

func EffectiveModulus(eSurf, nuSurf float64) float64 {
	es := clampFinite(eSurf, 1.0e5, 5.0e11)
	nus := clampFinite(nuSurf, 0.0, 0.495)
	inv := ((1.0 - PawPoissonRatio*PawPoissonRatio) / PawYoungsModulus) + ((1.0 - nus*nus) / es)
	if inv <= 1.0e-15 {
		return PawYoungsModulus
	}
	return 1.0 / inv
}

func HertzContactTime(massKg, vVert, radiusM, eStar float64) float64 {
	m := clampFinite(massKg, 2.0, 250.0)
	v := clampFinite(math.Abs(vVert), 0.15, 20.0)
	r := clampFinite(radiusM, 0.015, 0.12)
	e := clampFinite(eStar, 1.0e5, 1.0e11)
	return clampFinite(2.87*math.Pow((m*m)/(r*e*e*v), 0.2), 0.0015, 0.045)
}

func SolveLanding(surfaceID SurfaceID, charClass CharacterClass, massKg, vVert, vHoriz, pawRadiusM, wetness float64) (LandingPlan, error) {
	if charClass == CharBabylonianIsolated {
		return LandingPlan{}, ErrBabylonianIsolated
	}
	mat := MaterialFor(surfaceID)
	m := clampFinite(massKg, 8.0, 180.0)
	vv := clampFinite(math.Abs(vVert), 0.25, 14.0)
	vh := clampFinite(math.Abs(vHoriz), 0.0, 16.0)
	wet := clampFinite(wetness, 0.0, 1.0)

	cLong := LongitudinalSpeed(mat)
	zSurf := mat.DensityKgM3 * cLong
	trans := ImpedanceTransmission(HoofImpedanceRayl, zSurf)
	eStar := EffectiveModulus(mat.YoungsModulusPa, mat.PoissonRatio)

	speedFactor := clampFinite(1.0-(vh/18.0), 0.35, 1.0)
	hindDelay := clampFinite(0.032+0.056*speedFactor, 0.032, 0.088)

	buildPhase := func(limbMass, v, delay float64) LimbPhase {
		tau := HertzContactTime(limbMass, v, pawRadiusM, eStar)
		energy := 0.5 * limbMass * v * v
		peakForce := (math.Pi * limbMass * v) / (2.0 * tau)
		hardness := clampFinite(math.Log10(mat.YoungsModulusPa/1.0e6)/5.5, 0.08, 1.0)
		tGain := clampFinite(math.Sqrt(energy/180.0)*(0.35+0.65*trans), 0.05, 1.0)
		cutoff := clampFinite((0.65/tau)*(0.65+1.15*hardness)*(1.0-0.18*wet), 240.0, 9200.0)
		var modes [4]ModalVoice
		for i, ratio := range mat.ModalRatios {
			fHz := clampFinite(mat.FundamentalHz*ratio*(1.0-0.04*wet), 48.0, 11500.0)
			eta := clampFinite(mat.LossFactorEta*(1.0+0.35*float64(i)+0.25*wet), 0.0015, 0.75)
			weight := (1.0 / (1.0 + 0.55*float64(i))) * (1.0 - 0.55*mat.Absorption1kHz)
			if mat.HollowBody && i == 0 {
				weight *= 1.32
			}
			modes[i] = ModalVoice{
				FreqHz:  fHz,
				DecayS:  clampFinite(2.2/(fHz*eta), 0.012, 0.68),
				Gain:    clampFinite(tGain*weight*0.62, 0.005, 0.85),
				QFactor: clampFinite(1.0/eta, 1.4, 320.0),
			}
		}
		return LimbPhase{
			OnsetDelayS:       delay,
			PeakForceN:        peakForce,
			HertzContactS:     tau,
			EnergyJoules:      energy,
			TransientGain:     tGain,
			TransientCutoffHz: cutoff,
			Modes:             modes,
		}
	}

	muEff := clampFinite(mat.KineticFrictionMu*(1.0-0.38*wet), 0.04, 0.98)
	skidActive := vh >= 1.4 && (muEff < 0.34 || mat.LowFriction)
	skidDur := 0.0
	if skidActive {
		skidDur = clampFinite((vh*0.28)/(muEff*GravityMps2+0.5), 0.035, 0.42)
	}

	return LandingPlan{
		SurfaceID:             mat.ID,
		LongitudinalSpeedMps:  cLong,
		AcousticImpedanceRayl: zSurf,
		TransmissionCoeff:     trans,
		Forelimb:              buildPhase(m*ForelimbShare, vv, 0.0),
		Hindlimb:              buildPhase(m*HindlimbShare, vv*0.92, hindDelay),
		SkidActive:            skidActive,
		SkidDurationS:         skidDur,
	}, nil
}

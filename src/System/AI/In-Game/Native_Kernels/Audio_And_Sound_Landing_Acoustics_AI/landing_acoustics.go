// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (Go)

package landingai

import "math"

const (
	ForeLoadShare float64 = 0.62
	HindLoadShare float64 = 0.38
)

type SurfaceID uint8

const (
	SurfHardwoodOak SurfaceID = iota
	SurfHardwoodCedar
	SurfMarblePolished
	SurfTravertineStone
	SurfCeramicTile
	SurfPorcelainGlazed
	SurfPlushCarpet
	SurfWovenRug
	SurfConcreteSmooth
	SurfConcreteBrushed
	SurfSlateDry
	SurfSlateWet
	SurfSteelDeck
	SurfElevatorSteel
	SurfGlassSkyRamp
	SurfLinoleumKitchen
	SurfShortGrass
	SurfTallMeadowGrass
	SurfPackedDirt
	SurfLooseSoil
	SurfFineGravel
	SurfCoarseGravel
	SurfDrySand
	SurfWetSand
	SurfCobblestone
	SurfBrickPaver
	SurfWoodPorchHollow
	SurfWoodBridgePlank
	SurfAutumnLeaves
	SurfPowderSnow
	SurfIceSheet
	SurfGardenMulch
)

type SurfaceSpec struct {
	ID             SurfaceID
	ImpedanceMRayl float64
	Restitution    float64
	FrictionMu     float64
	GranularFactor float64
	HollowQ        float64
	ModalFreqHz    float64
	IsOutdoor      bool
}

var surfaceTable = [32]SurfaceSpec{
	{SurfHardwoodOak, 2.90, 0.34, 0.56, 0.00, 3.8, 210.0, false},
	{SurfHardwoodCedar, 2.15, 0.31, 0.58, 0.00, 4.4, 185.0, false},
	{SurfMarblePolished, 15.20, 0.58, 0.22, 0.00, 1.4, 680.0, false},
	{SurfTravertineStone, 11.80, 0.50, 0.44, 0.04, 1.6, 540.0, false},
	{SurfCeramicTile, 12.40, 0.52, 0.38, 0.00, 1.8, 610.0, false},
	{SurfPorcelainGlazed, 13.60, 0.55, 0.26, 0.00, 1.7, 660.0, false},
	{SurfPlushCarpet, 0.28, 0.08, 0.88, 0.05, 0.8, 95.0, false},
	{SurfWovenRug, 0.42, 0.12, 0.82, 0.06, 1.0, 115.0, false},
	{SurfConcreteSmooth, 9.60, 0.48, 0.52, 0.02, 1.2, 460.0, false},
	{SurfConcreteBrushed, 9.20, 0.44, 0.72, 0.08, 1.2, 430.0, true},
	{SurfSlateDry, 11.10, 0.49, 0.48, 0.02, 1.5, 520.0, true},
	{SurfSlateWet, 11.40, 0.46, 0.19, 0.12, 1.5, 560.0, true},
	{SurfSteelDeck, 45.60, 0.62, 0.34, 0.00, 6.2, 740.0, false},
	{SurfElevatorSteel, 44.80, 0.60, 0.32, 0.00, 5.8, 710.0, false},
	{SurfGlassSkyRamp, 14.50, 0.64, 0.24, 0.00, 4.9, 820.0, false},
	{SurfLinoleumKitchen, 1.85, 0.26, 0.42, 0.00, 1.6, 240.0, false},
	{SurfShortGrass, 0.55, 0.14, 0.76, 0.18, 0.9, 125.0, true},
	{SurfTallMeadowGrass, 0.40, 0.10, 0.80, 0.34, 0.8, 110.0, true},
	{SurfPackedDirt, 1.45, 0.20, 0.68, 0.26, 1.1, 175.0, true},
	{SurfLooseSoil, 0.72, 0.11, 0.64, 0.58, 0.9, 140.0, true},
	{SurfFineGravel, 1.90, 0.18, 0.54, 0.84, 1.1, 390.0, true},
	{SurfCoarseGravel, 2.60, 0.22, 0.50, 0.96, 1.2, 440.0, true},
	{SurfDrySand, 0.62, 0.07, 0.58, 0.88, 0.7, 160.0, true},
	{SurfWetSand, 1.65, 0.15, 0.62, 0.42, 0.9, 205.0, true},
	{SurfCobblestone, 10.40, 0.46, 0.60, 0.10, 1.4, 495.0, true},
	{SurfBrickPaver, 7.80, 0.41, 0.66, 0.08, 1.4, 420.0, true},
	{SurfWoodPorchHollow, 2.30, 0.33, 0.60, 0.04, 6.4, 155.0, true},
	{SurfWoodBridgePlank, 2.55, 0.35, 0.62, 0.05, 5.9, 170.0, true},
	{SurfAutumnLeaves, 0.34, 0.09, 0.46, 0.92, 0.8, 290.0, true},
	{SurfPowderSnow, 0.22, 0.05, 0.36, 0.78, 0.6, 130.0, true},
	{SurfIceSheet, 3.50, 0.54, 0.09, 0.06, 2.6, 790.0, true},
	{SurfGardenMulch, 0.48, 0.10, 0.70, 0.74, 0.9, 165.0, true},
}

type LandingInput struct {
	Surface                 SurfaceID
	VerticalSpeedFps        float64
	HorizontalSpeedFps      float64
	PoodleMassLb            float64
	RiderMassLb             float64
	IsRunningJump           bool
	IsBabylonianCharacter   bool
	GameplayPausedOrExiting bool
}

type LandingProfile struct {
	Allowed             bool
	Cancelled           bool
	ForelimbGain        float64
	HindlimbGain        float64
	HindlimbDelayMs     float64
	BrakingShearGain    float64
	GranularScatterGain float64
	GranularBurstCount  uint32
	MicroSkidGain       float64
	MicroSkidMs         float64
	ModalCenterHz       float64
	ModalQ              float64
	LowpassCutoffHz     float64
}

func clamp(v, lo, hi float64) float64 {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func ReflectionCoeff(zPaw, zSurface float64) float64 {
	zp := zPaw
	if zp <= 0.05 {
		zp = 1.55
	}
	zs := zSurface
	if zs <= 0.05 {
		zs = 0.05
	}
	return math.Abs((zs - zp) / (zs + zp))
}

func SynthesizeProfile(in LandingInput) LandingProfile {
	if in.IsBabylonianCharacter {
		return LandingProfile{}
	}
	if in.GameplayPausedOrExiting {
		return LandingProfile{Cancelled: true}
	}
	if int(in.Surface) >= len(surfaceTable) {
		return LandingProfile{}
	}
	spec := surfaceTable[in.Surface]
	vVert := math.Abs(in.VerticalSpeedFps)
	vHoriz := math.Abs(in.HorizontalSpeedFps)
	mass := clamp(in.PoodleMassLb+in.RiderMassLb, 25.0, 320.0)
	impact := clamp((vVert/18.0)*math.Sqrt(mass/120.0), 0.12, 1.35)
	stiff := 0.65 + 0.55*ReflectionCoeff(1.55, spec.ImpedanceMRayl)

	baseDelay := 72.0
	if in.IsRunningJump {
		baseDelay = 44.0
	}
	horizNorm := clamp(vHoriz/24.0, 0.0, 1.25)
	scatter := spec.GranularFactor * (0.55*impact + 0.45*horizNorm)
	var bursts uint32
	if scatter > 0.08 {
		bursts = uint32(clamp(math.Round(2.0+scatter*9.0), 2.0, 12.0))
	}

	skidGain, skidMs := 0.0, 0.0
	if spec.FrictionMu < 0.30 && vHoriz > 4.0 {
		slip := (0.30 - spec.FrictionMu) / 0.30
		skidGain = clamp(slip*horizNorm*0.85, 0.05, 0.80)
		skidMs = clamp(55.0+slip*vHoriz*8.5, 55.0, 240.0)
	}

	return LandingProfile{
		Allowed:             true,
		ForelimbGain:        clamp(impact*ForeLoadShare*stiff*1.30, 0.08, 1.00),
		HindlimbGain:        clamp(impact*HindLoadShare*stiff*1.30, 0.05, 0.85),
		HindlimbDelayMs:     clamp(baseDelay-clamp(vHoriz*1.15, 0.0, 28.0), 32.0, 95.0),
		BrakingShearGain:    clamp(spec.FrictionMu*horizNorm*impact*0.72, 0.0, 0.90),
		GranularScatterGain: clamp(scatter, 0.0, 0.95),
		GranularBurstCount:  bursts,
		MicroSkidGain:       skidGain,
		MicroSkidMs:         skidMs,
		ModalCenterHz:       spec.ModalFreqHz * (0.94 + 0.12*clamp(impact, 0.0, 1.0)),
		ModalQ:              spec.HollowQ,
		LowpassCutoffHz:     clamp(900.0+spec.ImpedanceMRayl*240.0+spec.GranularFactor*2800.0, 950.0, 11500.0),
	}
}

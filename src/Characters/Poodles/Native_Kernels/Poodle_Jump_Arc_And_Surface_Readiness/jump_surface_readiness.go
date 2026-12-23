// SPDX-License-Identifier: GPL-3.0-or-later
package jumpreadiness

import "math"

const (
	GravityMPS2   = 9.80665
	ForelimbShare = 0.62
	HindlimbShare = 0.38
	VRefMPS       = 8.60
)

type JumpKind int

const (
	JumpStanding JumpKind = iota
	JumpStandardForward
	JumpRunning
)

type SurfaceID int

const (
	SurfFoyerMarble SurfaceID = iota
	SurfPorcelain
	SurfOakHardwood
	SurfPinePlank
	SurfSlateStone
	SurfGranite
	SurfBrickCourtyard
	SurfGrassMeadow
	SurfGardenMulch
	SurfPackedDirt
	SurfLooseGravel
	SurfSand
	SurfSnowPack
	SurfIceSheet
	SurfMud
	SurfCarpetLow
	SurfCarpetPlush
	SurfRubberMat
	SurfSteelElevator
	SurfTarcistSkyRamp
	SurfConcrete
	SurfCobblestone
	SurfMossyStone
	SurfTerracottaTile
	SurfCorkFloor
	SurfBamboo
	SurfAsphalt
	SurfPebbles
	SurfWetLeaves
	SurfShallowWater
	SurfWoodenDock
	SurfVelourCushion
)

type SurfaceMaterial struct {
	ID               SurfaceID
	ImpedanceRayl1e6 float64
	Restitution      float64
	FrictionMu       float64
	ModalDamping     float64
	Indoor           bool
	Granular         bool
	Slick            bool
}

var SurfaceRegistry = [32]SurfaceMaterial{
	{SurfFoyerMarble, 10.50, 0.42, 0.34, 0.08, true, false, true},
	{SurfPorcelain, 9.80, 0.40, 0.38, 0.09, true, false, true},
	{SurfOakHardwood, 2.90, 0.32, 0.62, 0.22, true, false, false},
	{SurfPinePlank, 2.20, 0.28, 0.64, 0.26, true, false, false},
	{SurfSlateStone, 11.20, 0.44, 0.56, 0.07, true, false, false},
	{SurfGranite, 13.80, 0.46, 0.58, 0.06, false, false, false},
	{SurfBrickCourtyard, 7.40, 0.35, 0.72, 0.14, false, false, false},
	{SurfGrassMeadow, 0.65, 0.12, 0.78, 0.64, false, false, false},
	{SurfGardenMulch, 0.42, 0.06, 0.74, 0.78, false, true, false},
	{SurfPackedDirt, 1.85, 0.16, 0.75, 0.48, false, true, false},
	{SurfLooseGravel, 1.35, 0.10, 0.66, 0.68, false, true, false},
	{SurfSand, 0.92, 0.05, 0.62, 0.82, false, true, false},
	{SurfSnowPack, 0.58, 0.07, 0.44, 0.76, false, true, false},
	{SurfIceSheet, 3.10, 0.48, 0.09, 0.05, false, false, true},
	{SurfMud, 0.75, 0.04, 0.38, 0.86, false, true, false},
	{SurfCarpetLow, 0.85, 0.14, 0.84, 0.58, true, false, false},
	{SurfCarpetPlush, 0.48, 0.09, 0.88, 0.74, true, false, false},
	{SurfRubberMat, 1.45, 0.36, 0.92, 0.44, true, false, false},
	{SurfSteelElevator, 45.00, 0.52, 0.48, 0.04, true, false, false},
	{SurfTarcistSkyRamp, 18.40, 0.39, 0.68, 0.11, true, false, false},
	{SurfConcrete, 8.10, 0.38, 0.76, 0.10, false, false, false},
	{SurfCobblestone, 9.10, 0.36, 0.70, 0.12, false, false, false},
	{SurfMossyStone, 4.60, 0.24, 0.46, 0.32, false, false, false},
	{SurfTerracottaTile, 6.90, 0.34, 0.54, 0.15, true, false, false},
	{SurfCorkFloor, 0.72, 0.22, 0.79, 0.54, true, false, false},
	{SurfBamboo, 3.15, 0.33, 0.58, 0.20, true, false, false},
	{SurfAsphalt, 7.80, 0.37, 0.80, 0.12, false, false, false},
	{SurfPebbles, 2.10, 0.15, 0.60, 0.56, false, true, false},
	{SurfWetLeaves, 0.52, 0.08, 0.28, 0.68, false, false, true},
	{SurfShallowWater, 1.48, 0.02, 0.24, 0.90, false, false, true},
	{SurfWoodenDock, 2.55, 0.30, 0.65, 0.25, false, false, false},
	{SurfVelourCushion, 0.36, 0.11, 0.85, 0.80, true, false, false},
}

type JumpLaunchSpec struct {
	Kind             JumpKind
	Vx0MPS           float64
	Vy0MPS           float64
	ApexHeightM      float64
	FlightTimeS      float64
	HorizontalRangeM float64
}

type LandingPhysics struct {
	Surface               SurfaceID
	TouchdownVyMPS        float64
	TouchdownVxMPS        float64
	ForelimbEnergyJ       float64
	HindlimbEnergyJ       float64
	HindlimbDelayS        float64
	HertzianPeakN         float64
	BrakingShearN         float64
	MicroSkidRisk         bool
	GranularScatterActive bool
}

func ComputeLaunch(kind JumpKind, isCrafted bool, gaitPeriodMS float64) JumpLaunchSpec {
	if !isCrafted {
		return JumpLaunchSpec{Kind: kind}
	}
	boost := 1.0
	if gaitPeriodMS > 100.0 && gaitPeriodMS <= 310.0 {
		boost = 1.08
	}
	var vx0, vy0 float64
	switch kind {
	case JumpStanding:
		vx0, vy0 = 0.0, 4.35*boost
	case JumpStandardForward:
		vx0, vy0 = 4.20*boost, 4.80*boost
	default:
		vx0, vy0 = VRefMPS*boost, 5.60*boost
	}
	apex := (vy0 * vy0) / (2.0 * GravityMPS2)
	flight := (2.0 * vy0) / GravityMPS2
	return JumpLaunchSpec{kind, vx0, vy0, apex, flight, vx0 * flight}
}

func ComputeLanding(launch JumpLaunchSpec, id SurfaceID, massKG, gaitPeriodMS float64, guard bool) LandingPhysics {
	if guard || launch.Vy0MPS <= 0.0 {
		return LandingPhysics{Surface: id}
	}
	mat := SurfaceRegistry[int(id)]
	m := 14.5
	if massKG > 2.0 {
		m = massKG
	}
	tg := 0.400
	if gaitPeriodMS > 100.0 {
		tg = gaitPeriodMS * 0.001
	}
	ke := 0.5 * m * launch.Vy0MPS * launch.Vy0MPS
	stiffness := (0.4 + 0.12*mat.ImpedanceRayl1e6) * (1.0 - 0.55*mat.ModalDamping)
	peak := m*GravityMPS2 + math.Sqrt(math.Max(0.0, ke*650.0*stiffness))
	shear := mat.FrictionMu * peak * math.Min(1.0, launch.Vx0MPS/VRefMPS)
	return LandingPhysics{
		Surface:               id,
		TouchdownVyMPS:        launch.Vy0MPS,
		TouchdownVxMPS:        launch.Vx0MPS,
		ForelimbEnergyJ:       ForelimbShare * ke,
		HindlimbEnergyJ:       HindlimbShare * ke,
		HindlimbDelayS:        tg * (0.115 + 0.085*(launch.Vx0MPS/VRefMPS)),
		HertzianPeakN:         peak,
		BrakingShearN:         shear,
		MicroSkidRisk:         mat.Slick && launch.Vx0MPS > 2.5,
		GranularScatterActive: mat.Granular,
	}
}

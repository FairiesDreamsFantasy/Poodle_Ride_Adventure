// SPDX-License-Identifier: GPL-3.0-or-later
package collargrasp

import "math"

type CollarStrapSpec struct {
	StiffnessNPerM float64
	DampingNsPerM  float64
	RestSlackM     float64
	YieldLoadN     float64
}

type GraspSolution struct {
	TensileForceN    float64
	SafetyFactor     float64
	HapticLowFreq01  float64
	HapticHighFreq01 float64
	HeadYM           float64
	RiderLeanYM      float64
	GraspEngaged     bool
	OverYieldWarning bool
}

func DefaultStrap(leather bool) CollarStrapSpec {
	if leather {
		return CollarStrapSpec{640.0, 26.0, 0.045, 780.0}
	}
	return CollarStrapSpec{480.0, 19.0, 0.055, 620.0}
}

func Solve(strap CollarStrapSpec, dispM, velMps, poodleYM, riderLeanYM float64, isCrafted, grasping bool) GraspSolution {
	if !isCrafted || !grasping {
		return GraspSolution{SafetyFactor: 99.0, HeadYM: poodleYM, RiderLeanYM: riderLeanYM}
	}
	stretch := math.Max(0, dispM-strap.RestSlackM)
	force := 0.0
	if stretch > 0 {
		force = math.Max(0, strap.StiffnessNPerM*stretch+strap.DampingNsPerM*velMps)
	}
	yLoad := math.Max(50.0, strap.YieldLoadN)
	ratio := math.Min(1.5, force/yLoad)
	sf := 99.0
	if force > 1e-6 {
		sf = yLoad / force
	}
	return GraspSolution{
		TensileForceN:    force,
		SafetyFactor:     sf,
		HapticLowFreq01:  math.Max(0, math.Min(1, 0.85*ratio)),
		HapticHighFreq01: math.Max(0, math.Min(1, 0.45*ratio+0.12*math.Min(1, math.Abs(velMps)))),
		HeadYM:           poodleYM,
		RiderLeanYM:      riderLeanYM,
		GraspEngaged:     true,
		OverYieldWarning: force > yLoad,
	}
}

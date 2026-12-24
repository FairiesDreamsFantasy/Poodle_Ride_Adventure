// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (Go)

package quadrupedballistics

import "math"

const (
	GravityFtS2          = 32.1740485564
	FtToMeters           = 0.3048
	ForelimbLoadFraction = 0.62
	HindlimbLoadFraction = 0.38
	StdAGallopPeriodMs   = 400.0
	StdAAGallopPeriodMs  = 300.0

	LineageAbigayRoseKone       = 0
	LineageAnninneAmelia        = 1
	LineageDymondDaisy          = 2
	LineageAbigailMarigold      = 3
	LineageClassicWhite         = 4
	LineageBabylonianOlgaOlivia = 90
	LineageBabylonianPriscilla  = 91

	GaitIdle                 = 0
	GaitVerySlowNyhabinghi   = 1
	GaitSlowNyhabinghi       = 2
	GaitWalk                 = 3
	GaitTrot                 = 4
	GaitCanter               = 5
	GaitGallop               = 6

	JumpNone     = 0
	JumpStanding = 1
	JumpForward  = 2
	JumpRunning  = 3
)

type GaitMetrics struct {
	CyclePeriodMs     float64
	SpeedFtS          float64
	StrideLengthFt    float64
	PoodleYOffsetFt   float64
	RiderYOffsetFt    float64
	HeadYOffsetFt     float64
	Phase0To1         float64
	BeatIndex         int
	StepUnit0To15     int
	FootfallTriggered bool
}

type LandingTelemetry struct {
	TouchdownVzFtS    float64
	ForelimbImpulseNs float64
	HindlimbImpulseNs float64
	LandingKineticJ   float64
}

func IsBabylonian(lineage int) bool {
	return lineage == LineageBabylonianOlgaOlivia || lineage == LineageBabylonianPriscilla
}

func GallopPeriodMs(lineage int) float64 {
	if IsBabylonian(lineage) {
		return 0.0
	}
	if lineage == LineageAbigailMarigold {
		return StdAAGallopPeriodMs
	}
	return StdAGallopPeriodMs
}

func ComputeApexFt(vz0 float64) float64 {
	if vz0 <= 0.0 || math.IsNaN(vz0) {
		return 0.0
	}
	return (vz0 * vz0) / (2.0 * GravityFtS2)
}

func ComputeFlightTimeSec(vz0 float64) float64 {
	if vz0 <= 0.0 || math.IsNaN(vz0) {
		return 0.0
	}
	return (2.0 * vz0) / GravityFtS2
}

func beatForPhase(mode int, phase float64) int {
	if mode == GaitGallop || mode == GaitCanter {
		if phase < 0.28 {
			return 1
		}
		if phase < 0.60 {
			return 2
		}
		return 3
	}
	b := int(phase*4.0) + 1
	if b > 4 {
		b = 4
	}
	return b
}

func EvaluateGait(lineage, mode int, elapsedMs, prevElapsedMs, riderLeanRatio float64) (GaitMetrics, bool) {
	if IsBabylonian(lineage) {
		return GaitMetrics{}, false
	}
	period := 680.0
	switch mode {
	case GaitIdle:
		period = 1000.0
	case GaitVerySlowNyhabinghi:
		period = 1200.0
	case GaitSlowNyhabinghi:
		period = 900.0
	case GaitTrot:
		period = 520.0
	case GaitCanter:
		period = 450.0
	case GaitGallop:
		period = GallopPeriodMs(lineage)
	}
	scale := 1.0
	if lineage == LineageAbigailMarigold {
		scale = 1.12
	}
	speed, amp := 0.0, 0.02
	switch mode {
	case GaitVerySlowNyhabinghi:
		speed, amp = 2.4*scale, 0.06
	case GaitSlowNyhabinghi:
		speed, amp = 4.2*scale, 0.09
	case GaitWalk:
		speed, amp = 7.5*scale, 0.14
	case GaitTrot:
		speed, amp = 12.0*scale, 0.24
	case GaitCanter:
		speed, amp = 17.5*scale, 0.34
	case GaitGallop:
		speed, amp = 24.0*scale, 0.46
	}
	phase := math.Mod(math.Max(0.0, elapsedMs), period) / period
	prevPhase := math.Mod(math.Max(0.0, prevElapsedMs), period) / period
	poodleY := amp * math.Sin(2.0*math.Pi*phase)
	lean := math.Max(0.0, math.Min(1.0, riderLeanRatio))
	beatNow := beatForPhase(mode, phase)
	beatPrev := beatForPhase(mode, prevPhase)
	stepUnit := int(math.Floor(phase * 16.0))
	if stepUnit > 15 {
		stepUnit = 15
	}
	return GaitMetrics{
		CyclePeriodMs:     period,
		SpeedFtS:          speed,
		StrideLengthFt:    speed * period / 1000.0,
		PoodleYOffsetFt:   poodleY,
		RiderYOffsetFt:    poodleY - 0.38*lean,
		HeadYOffsetFt:     poodleY,
		Phase0To1:         phase,
		BeatIndex:         beatNow,
		StepUnit0To15:     stepUnit,
		FootfallTriggered: mode != GaitIdle && (beatNow != beatPrev || phase < prevPhase),
	}, true
}

type QuadrupedBallisticBody struct {
	Lineage            int
	JumpKind           int
	Airborne           bool
	MassKg             float64
	XFt, YFt, ZFt      float64
	VxFtS, VyFtS, VzFtS float64
	PeakAltFt          float64
}

func (b *QuadrupedBallisticBody) Launch(kind int, headingRad, groundSpeedFtS, boost float64) bool {
	if IsBabylonian(b.Lineage) || kind == JumpNone {
		return false
	}
	spd := math.Max(0.0, math.Min(48.0, groundSpeedFtS))
	baseVz, mult := 15.2, 0.0
	if kind == JumpForward {
		baseVz, mult, spd = 16.4, 1.05, math.Max(spd, 6.0)
	} else if kind == JumpRunning {
		baseVz, mult, spd = 19.6, 1.18, math.Max(spd, 14.0)
	}
	vz0 := math.Max(6.0, math.Min(38.0, baseVz+boost))
	vh := spd * mult
	b.JumpKind = kind
	b.Airborne = true
	b.ZFt = 0.0
	b.VxFtS = vh * math.Cos(headingRad)
	b.VyFtS = vh * math.Sin(headingRad)
	b.VzFtS = vz0
	b.PeakAltFt = ComputeApexFt(vz0)
	return true
}

func (b *QuadrupedBallisticBody) Step(dtSec float64) (LandingTelemetry, bool) {
	if IsBabylonian(b.Lineage) || !b.Airborne {
		return LandingTelemetry{}, false
	}
	dt := math.Max(0.0, math.Min(0.1, dtSec))
	if dt <= 0.0 {
		return LandingTelemetry{}, false
	}
	drag := math.Exp(-0.018 * dt)
	nvx, nvy, nvz := b.VxFtS*drag, b.VyFtS*drag, b.VzFtS-GravityFtS2*dt
	avx, avy, avz := 0.5*(b.VxFtS+nvx), 0.5*(b.VyFtS+nvy), 0.5*(b.VzFtS+nvz)
	nz := b.ZFt + avz*dt
	if nz > b.PeakAltFt {
		b.PeakAltFt = nz
	}
	if nz <= 0.0 && b.VzFtS <= 0.0 {
		frac := 1.0
		if b.ZFt > 0.0 && (b.ZFt-nz) > 1e-9 {
			frac = math.Max(0.0, math.Min(1.0, b.ZFt/(b.ZFt-nz)))
		}
		subDt := dt * frac
		b.XFt += avx * subDt
		b.YFt += avy * subDt
		b.ZFt = 0.0
		impFtS := math.Abs(b.VzFtS - GravityFtS2*subDt)
		impMS := impFtS * FtToMeters
		totalImp := b.MassKg * impMS
		b.VzFtS = 0.0
		b.Airborne = false
		b.JumpKind = JumpNone
		return LandingTelemetry{
			TouchdownVzFtS:    impFtS,
			ForelimbImpulseNs: totalImp * ForelimbLoadFraction,
			HindlimbImpulseNs: totalImp * HindlimbLoadFraction,
			LandingKineticJ:   0.5 * b.MassKg * impMS * impMS,
		}, true
	}
	b.XFt += avx * dt
	b.YFt += avy * dt
	b.ZFt = nz
	b.VxFtS, b.VyFtS, b.VzFtS = nvx, nvy, nvz
	return LandingTelemetry{}, false
}

func (b *QuadrupedBallisticBody) CancelOnPauseOrExit() {
	b.Airborne = false
	b.JumpKind = JumpNone
	b.ZFt, b.VxFtS, b.VyFtS, b.VzFtS = 0, 0, 0, 0
}

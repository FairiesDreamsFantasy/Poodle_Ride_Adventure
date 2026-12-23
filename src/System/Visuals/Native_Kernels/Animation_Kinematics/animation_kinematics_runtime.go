// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Animation Kinematics Runtime (Go)

package kinematicskernel

import "math"

const (
	StdAGallopMs   = 400.0
	StdAAGallopMs  = 300.0
	AnninneTailDeg = 45.0
	GravityFps2    = 32.174
)

type PoodleProfile uint8

const (
	PoodleAbigay PoodleProfile = iota
	PoodleAnninneAmelia
	PoodleDymond
	PoodleAbigail
	PoodleBabylonianIsolated
)

type GaitTier uint8

const (
	GaitIdle GaitTier = iota
	GaitVerySlowNyhabinghi
	GaitSlowNyhabinghi
	GaitWalk
	GaitTrot
	GaitGallop123
)

type QuadrupedPose struct {
	PoodleYOffset           float64
	HeadYOffset             float64
	FrontLeftPhase          float64
	FrontRightPhase         float64
	HindLeftPhase           float64
	HindRightPhase          float64
	TailAngleDeg            float64
	GallopBeat              uint8
	UsesCraftedArchitecture bool
}

type JumpArcSample struct {
	HeightFt       float64
	VerticalVelFps float64
	PitchRad       float64
	Progress       float64
	ForepawWindow  bool
	HindpawWindow  bool
	Landed         bool
}

func GallopPeriodMs(p PoodleProfile) float64 {
	switch p {
	case PoodleAbigail:
		return StdAAGallopMs
	case PoodleAbigay, PoodleAnninneAmelia, PoodleDymond:
		return StdAGallopMs
	default:
		return 0.0
	}
}

func EvaluateGaitPose(p PoodleProfile, gait GaitTier, elapsedMs, riderLeanRad float64) QuadrupedPose {
	_ = riderLeanRad
	if p == PoodleBabylonianIsolated {
		jerky := -0.09
		if int(elapsedMs/135.0)%2 == 0 {
			jerky = 0.12
		}
		return QuadrupedPose{
			PoodleYOffset:           jerky,
			HeadYOffset:             jerky,
			TailAngleDeg:            12.0,
			UsesCraftedArchitecture: false,
		}
	}

	tailDeg := 38.0
	if p == PoodleAnninneAmelia {
		tailDeg = AnninneTailDeg
	}
	if gait == GaitIdle {
		breathe := 0.025 * math.Sin(elapsedMs*0.0025)
		return QuadrupedPose{
			PoodleYOffset:           breathe,
			HeadYOffset:             breathe,
			TailAngleDeg:            tailDeg,
			UsesCraftedArchitecture: true,
		}
	}

	periodMs := 640.0
	bounce := 0.09
	switch gait {
	case GaitVerySlowNyhabinghi:
		periodMs, bounce = 1120.0, 0.05
	case GaitSlowNyhabinghi:
		periodMs, bounce = 860.0, 0.07
	case GaitWalk:
		periodMs, bounce = 640.0, 0.09
	case GaitTrot:
		periodMs, bounce = 480.0, 0.14
	case GaitGallop123:
		periodMs, bounce = GallopPeriodMs(p), 0.24
	}

	norm := math.Mod(math.Max(0.0, elapsedMs), periodMs) / periodMs
	rad := norm * 2.0 * math.Pi

	var fl, fr, hl, hr, yOff float64
	var beat uint8
	if gait == GaitGallop123 {
		hl = math.Sin(rad)
		hr = math.Sin(rad - 0.65)
		fl = math.Sin(rad - 1.55)
		fr = math.Sin(rad - 2.15)
		yOff = bounce * math.Abs(math.Sin(rad))
		if norm < 0.30 {
			beat = 1
		} else if norm < 0.60 {
			beat = 2
		} else {
			beat = 3
		}
	} else if gait == GaitVerySlowNyhabinghi || gait == GaitSlowNyhabinghi {
		pulse := 0.65*math.Sin(rad) + 0.35*math.Sin(2.0*rad)
		fl = math.Sin(rad)
		hr = math.Sin(rad + math.Pi*0.5)
		fr = math.Sin(rad + math.Pi)
		hl = math.Sin(rad + math.Pi*1.5)
		yOff = bounce * math.Abs(pulse)
	} else {
		fl = math.Sin(rad)
		hr = math.Sin(rad)
		fr = math.Sin(rad + math.Pi)
		hl = math.Sin(rad + math.Pi)
		yOff = bounce * math.Abs(math.Sin(rad))
	}

	return QuadrupedPose{
		PoodleYOffset:           yOff,
		HeadYOffset:             yOff,
		FrontLeftPhase:          fl,
		FrontRightPhase:         fr,
		HindLeftPhase:           hl,
		HindRightPhase:          hr,
		TailAngleDeg:            tailDeg,
		GallopBeat:              beat,
		UsesCraftedArchitecture: true,
	}
}

func EvaluateJumpArc(p PoodleProfile, initialVFps, forwardSpeedFps, timeSec float64) JumpArcSample {
	if p == PoodleBabylonianIsolated || initialVFps <= 0.0 {
		return JumpArcSample{Landed: true}
	}
	t := math.Max(0.0, timeSec)
	flightSec := (2.0 * initialVFps) / GravityFps2
	height := initialVFps*t - 0.5*GravityFps2*t*t
	vel := initialVFps - GravityFps2*t

	if height <= 0.0 && t > 0.0 {
		postMs := (t - flightSec) * 1000.0
		return JumpArcSample{
			Progress:      1.0,
			ForepawWindow: postMs >= 0.0 && postMs <= 28.0,
			HindpawWindow: postMs >= 42.0 && postMs <= 82.0,
			Landed:        true,
		}
	}

	prog := 0.0
	if flightSec > 1e-6 {
		prog = t / flightSec
	}
	return JumpArcSample{
		HeightFt:       math.Max(0.0, height),
		VerticalVelFps: vel,
		PitchRad:       math.Atan2(vel, math.Max(1.0, forwardSpeedFps)) * 0.35,
		Progress:       prog,
		Landed:         false,
	}
}

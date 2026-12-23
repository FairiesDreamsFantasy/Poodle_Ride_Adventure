// SPDX-License-Identifier: GPL-3.0-or-later
package animalbehavior

import "math"

type PoodleID uint8

const (
	PoodleAbigay         PoodleID = 0
	PoodleAnninneAmelia  PoodleID = 1
	PoodleDymond         PoodleID = 2
	PoodleAbigail        PoodleID = 3
	PoodleClassicWhiteA  PoodleID = 4
	PoodleClassicWhiteAA PoodleID = 5
	PoodleOlgaOlivia     PoodleID = 6
	PoodlePriscilla      PoodleID = 7
)

type PoodleLineage uint8

const (
	LineageCrafted    PoodleLineage = 0
	LineageClassic    PoodleLineage = 1
	LineageBabylonian PoodleLineage = 2
)

type NoseStandard uint8

const (
	NoseWarmDryStdA NoseStandard = 0
	NoseColdWetStdC NoseStandard = 1
)

type GaitAction uint8

const (
	GaitIdle               GaitAction = 0
	GaitNyhabinghiVerySlow GaitAction = 1
	GaitNyhabinghiSlow     GaitAction = 2
	GaitTrot               GaitAction = 3
	GaitGallop123          GaitAction = 4
	GaitStandingJump       GaitAction = 5
	GaitRunningJump        GaitAction = 6
	GaitBabylonianJerky    GaitAction = 7
)

type PoodleSpec struct {
	ID                PoodleID
	Lineage           PoodleLineage
	Nose              NoseStandard
	BarkBaseGain      float64
	PettingGain       float64
	GallopPeriodMs    float64
	EchoEarlyMs       float64
	EchoLateMs        float64
	TailAngleDeg      float64
	UsesCraftedGallop bool
	UsesCraftedJump   bool
	DefaultsToBowBark bool
	Valid             bool
}

type BehaviorInput struct {
	PoodleID      PoodleID
	SpeedFps      float64
	Stamina       float64
	JumpRequested bool
	CollarGrasped bool
	BeingPetted   bool
	BaseYPx       float64
	PoodleYOffset float64
	RiderYOffset  float64
	TickIndex     uint32
}

type BehaviorDecision struct {
	Gait                    GaitAction
	ActivePeriodMs          float64
	HeadYPx                 float64
	TorsoYPx                float64
	TailAngleDeg            float64
	PettingAudioGain        float64
	ChaoticJitterPx         float64
	AllowCraftedJumpSynth   bool
	AllowElegantGallopSynth bool
}

func IsBabylonian(id PoodleID) bool {
	return id == PoodleOlgaOlivia || id == PoodlePriscilla
}

func LookupSpec(id PoodleID) PoodleSpec {
	switch id {
	case PoodleAbigay:
		return PoodleSpec{id, LineageCrafted, NoseWarmDryStdA, 0.5125, 1.040, 400, 150, 300, 35, true, true, true, true}
	case PoodleAnninneAmelia:
		return PoodleSpec{id, LineageCrafted, NoseWarmDryStdA, 0.5000, 1.040, 400, 120, 250, 45, true, true, true, true}
	case PoodleDymond:
		return PoodleSpec{id, LineageCrafted, NoseWarmDryStdA, 0.5000, 1.040, 400, 150, 300, 38, true, true, true, true}
	case PoodleAbigail:
		return PoodleSpec{id, LineageCrafted, NoseWarmDryStdA, 0.5000, 1.050, 300, 150, 300, 36, true, true, true, true}
	case PoodleClassicWhiteA:
		return PoodleSpec{id, LineageClassic, NoseWarmDryStdA, 0.5000, 1.000, 400, 150, 300, 30, true, true, false, true}
	case PoodleClassicWhiteAA:
		return PoodleSpec{id, LineageClassic, NoseWarmDryStdA, 0.5000, 1.000, 300, 150, 300, 30, true, true, false, true}
	case PoodleOlgaOlivia, PoodlePriscilla:
		return PoodleSpec{id, LineageBabylonian, NoseColdWetStdC, 0.3500, 0.800, 0, 0, 0, 12, false, false, false, true}
	default:
		return PoodleSpec{ID: id, Valid: false}
	}
}

func HeadYStable(baseYPx, poodleYOffset, _ float64) float64 {
	if math.IsNaN(baseYPx) || math.IsInf(baseYPx, 0) {
		baseYPx = 0
	}
	if math.IsNaN(poodleYOffset) || math.IsInf(poodleYOffset, 0) {
		poodleYOffset = 0
	}
	return baseYPx + poodleYOffset
}

func babylonianJitter(tick uint32) float64 {
	x := tick*2654435761 ^ 0x9E3779B9
	x ^= x >> 16
	return float64(int32(x&15)-7) * 0.85
}

func DecideBehavior(in BehaviorInput) BehaviorDecision {
	spec := LookupSpec(in.PoodleID)
	if !spec.Valid {
		return BehaviorDecision{}
	}
	speed := in.SpeedFps
	if math.IsNaN(speed) || speed < 0 {
		speed = 0
	}
	petGain := 0.0
	if in.BeingPetted {
		petGain = spec.PettingGain
	}

	if spec.Lineage == LineageBabylonian {
		jitter := 0.0
		gait := GaitIdle
		if speed > 0.1 {
			jitter = babylonianJitter(in.TickIndex)
			gait = GaitBabylonianJerky
		}
		return BehaviorDecision{
			Gait:             gait,
			HeadYPx:          in.BaseYPx + in.PoodleYOffset + jitter,
			TorsoYPx:         in.BaseYPx + in.PoodleYOffset + in.RiderYOffset*0.5,
			TailAngleDeg:     spec.TailAngleDeg,
			PettingAudioGain: petGain,
			ChaoticJitterPx:  jitter,
		}
	}

	headY := HeadYStable(in.BaseYPx, in.PoodleYOffset, in.RiderYOffset)
	leanFactor := 0.20
	if in.CollarGrasped {
		leanFactor = 0.35
	}
	torsoY := in.BaseYPx + in.PoodleYOffset + in.RiderYOffset*leanFactor

	if in.JumpRequested && spec.UsesCraftedJump {
		gait := GaitStandingJump
		if speed >= 8.0 {
			gait = GaitRunningJump
		}
		return BehaviorDecision{
			Gait:                    gait,
			ActivePeriodMs:          spec.GallopPeriodMs,
			HeadYPx:                 headY,
			TorsoYPx:                torsoY,
			TailAngleDeg:            spec.TailAngleDeg,
			PettingAudioGain:        petGain,
			AllowCraftedJumpSynth:   true,
			AllowElegantGallopSynth: spec.UsesCraftedGallop,
		}
	}

	gait := GaitIdle
	period := 0.0
	switch {
	case speed < 0.25:
		gait, period = GaitIdle, 0.0
	case speed < 2.2:
		gait, period = GaitNyhabinghiVerySlow, 920.0
	case speed < 4.8:
		gait, period = GaitNyhabinghiSlow, 680.0
	case speed < 9.5 || in.Stamina < 0.12:
		gait, period = GaitTrot, 480.0
	default:
		gait, period = GaitGallop123, spec.GallopPeriodMs
	}

	return BehaviorDecision{
		Gait:                    gait,
		ActivePeriodMs:          period,
		HeadYPx:                 headY,
		TorsoYPx:                torsoY,
		TailAngleDeg:            spec.TailAngleDeg,
		PettingAudioGain:        petGain,
		AllowCraftedJumpSynth:   spec.UsesCraftedJump,
		AllowElegantGallopSynth: spec.UsesCraftedGallop,
	}
}

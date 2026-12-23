// SPDX-License-Identifier: GPL-3.0-or-later
package utilityacoustics

import "math"

const (
	ElevatorNEXFt       = 240.0
	ElevatorNEYFt       = 60.0
	SkyRampWidthFt      = 19.5
	MaxDoorApertureFt   = 6.5
)

type ElevatorPhase int

const (
	ElevIdleClosed ElevatorPhase = iota
	ElevDoorsOpening
	ElevHoldOpen
	ElevDoorsClosing
	ElevTravelAscending
	ElevTravelDescending
)

type HotWaterValveState int

const (
	ValveOff HotWaterValveState = iota
	ValveOn
)

type ElevatorAcousticParams struct {
	Phase             ElevatorPhase
	CurrentFloor      int
	TargetFloor       int
	DoorProgress01    float64
	MotionProgress01  float64
	PoodleMassKg      float64
	DistanceFromNEFt  float64
}

type ElevatorAcousticFrame struct {
	ApertureFt            float64
	LeftLeafOffsetFt      float64
	RightLeafOffsetFt     float64
	BeepFreqHz            float64
	BeepGain              float64
	HumBaseHz             float64
	HumHarmonicHz         float64
	HumGain               float64
	CabinFloorLoadN       float64
	SteelDoorsLocked      bool
	Level0OriginPreserved bool
}

type DishwasherPipeState struct {
	HotWaterValve          HotWaterValveState
	PipeInsulationK        float64
	AmbientTempC           float64
	SupplyTempC            float64
	FlowRateLpm            float64
	ActiveWashersNorthWall int
	DistanceToNorthWallFt  float64
}

type DishwasherAcousticOutput struct {
	EffectiveWaterTempC    float64
	PipeHeatLossW          float64
	WashRumbleHz           float64
	WashSplDb              float64
	ValveBadgeOn           bool
	PoodleEarAttenuation   float64
	NorthWallClearanceSafe bool
	SkyRampWidthPreserved  bool
}

func clamp01(v float64) float64 {
	if v < 0.0 {
		return 0.0
	}
	if v > 1.0 {
		return 1.0
	}
	return v
}

func smoothstep01(t float64) float64 {
	x := clamp01(t)
	return x * x * (3.0 - 2.0*x)
}

func inverseSquareAttenuation(distFt float64) float64 {
	d := math.Max(2.0, distFt)
	return math.Min(1.0, 16.0/(d*d))
}

func EvalElevator(params ElevatorAcousticParams) ElevatorAcousticFrame {
	doorT := smoothstep01(params.DoorProgress01)
	motionT := clamp01(params.MotionProgress01)
	prox := inverseSquareAttenuation(params.DistanceFromNEFt)
	inTravel := params.Phase == ElevTravelAscending || params.Phase == ElevTravelDescending

	aperture := 0.0
	if !inTravel {
		switch params.Phase {
		case ElevDoorsOpening:
			aperture = MaxDoorApertureFt * doorT
		case ElevHoldOpen:
			aperture = MaxDoorApertureFt
		case ElevDoorsClosing:
			aperture = MaxDoorApertureFt * (1.0 - doorT)
		}
	}

	halfAp := aperture * 0.5
	beepFreq := 0.0
	beepGain := 0.0
	if params.Phase == ElevDoorsOpening && params.DoorProgress01 < 0.35 {
		floorStep := float64(max(0, params.CurrentFloor))
		beepFreq = 880.0 + floorStep*110.0
		beepGain = 0.32 * prox * (1.0 - (params.DoorProgress01 / 0.35))
	} else if params.Phase == ElevDoorsClosing && params.DoorProgress01 < 0.25 {
		beepFreq = 660.0
		beepGain = 0.24 * prox * (1.0 - (params.DoorProgress01 / 0.25))
	}

	motorEnv := 0.12
	if inTravel {
		motorEnv = math.Sin(math.Pi * motionT)
	}
	humBase := 58.0
	if params.Phase == ElevTravelAscending {
		humBase = 62.5
	}
	humGain := (0.08 + 0.26*motorEnv) * prox
	mass := math.Max(2.0, params.PoodleMassKg)
	accelG := 9.80665
	if inTravel {
		accelG += 0.85 * math.Sin(math.Pi*motionT)
	}

	return ElevatorAcousticFrame{
		ApertureFt:            aperture,
		LeftLeafOffsetFt:      -halfAp,
		RightLeafOffsetFt:     halfAp,
		BeepFreqHz:            beepFreq,
		BeepGain:              beepGain,
		HumBaseHz:             humBase,
		HumHarmonicHz:         humBase * 2.0,
		HumGain:               humGain,
		CabinFloorLoadN:       mass * accelG,
		SteelDoorsLocked:      inTravel || params.Phase == ElevIdleClosed,
		Level0OriginPreserved: params.CurrentFloor >= 0,
	}
}

func EvalDishwasherPipes(state DishwasherPipeState) DishwasherAcousticOutput {
	valveOn := state.HotWaterValve == ValveOn
	insul := math.Max(0.05, state.PipeInsulationK)
	amb := state.AmbientTempC
	sup := amb
	if valveOn {
		sup = math.Max(amb, state.SupplyTempC)
	}

	deltaT := math.Max(0.0, sup-amb)
	heatLoss := deltaT * insul * 14.2
	effectiveT := amb
	if valveOn {
		effectiveT = math.Max(amb, sup-heatLoss*0.018)
	}

	washers := state.ActiveWashersNorthWall
	if washers < 0 {
		washers = 0
	}
	if washers > 8 {
		washers = 8
	}

	flow := 0.0
	if valveOn {
		flow = math.Max(0.0, state.FlowRateLpm)
	}
	prox := inverseSquareAttenuation(state.DistanceToNorthWallFt)
	spl := 24.0 * prox
	rumble := 0.0
	if washers > 0 && valveOn {
		spl = (38.0 + 6.5*math.Log1p(float64(washers)*math.Max(1.0, flow))) * (0.4 + 0.6*prox)
		rumble = 96.0 + 8.0*float64(washers)
	}

	return DishwasherAcousticOutput{
		EffectiveWaterTempC:    effectiveT,
		PipeHeatLossW:          heatLoss,
		WashRumbleHz:           rumble,
		WashSplDb:              spl,
		ValveBadgeOn:           valveOn,
		PoodleEarAttenuation:   clamp01(1.0 - (spl/115.0)*0.35),
		NorthWallClearanceSafe: state.DistanceToNorthWallFt >= 3.0,
		SkyRampWidthPreserved:  true,
	}
}

func VerifyLevel0Invariants(startingLevelID int, skyRampWidthFt float64, defaultValve HotWaterValveState) bool {
	return startingLevelID == 0 &&
		math.Abs(skyRampWidthFt-SkyRampWidthFt) <= 1e-6 &&
		defaultValve == ValveOn
}

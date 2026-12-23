// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (Go)

package manorfacility

import "math"

const (
	StartLevelID     = 0
	SkyRampWidthFt   = 19.5
	ElevatorMinFloor = 0
	ElevatorMaxFloor = 5
	FloorHeightFt    = 14.0
)

type ElevatorState uint8

const (
	ElevIdleClosed ElevatorState = iota
	ElevOpening
	ElevOpenHold
	ElevClosing
	ElevMoving
)

type ManorZone uint8

const (
	ZoneFoyer ManorZone = iota
	ZoneSkyRamp
	ZoneDishwasherRoom
	ZoneTeaRoom
	ZoneRuggedPlayField
	ZoneSimulatedGarden
	ZoneLobbyElevator
)

type PlumbingConfig struct {
	RedValveOn        bool
	SupplyTempC       float64
	AmbientTempC      float64
	PipeLengthFt      float64
	InsulationRValue  float64
	ActiveDishwashers uint32
	SupplyPressurePsi float64
}

type PlumbingReport struct {
	ValveRendersOn   bool
	DeliveredTempC   float64
	ThermalLossC     float64
	FlowPerUnitGpm   float64
	TotalFlowGpm     float64
	PressureSafe     bool
	ThermalEfficient bool
}

type ManorIntegrity struct {
	StartingLevelIsZero     bool
	SkyRampExactWidth       bool
	ElevatorInNeQuadrant    bool
	DishwasherValveOn       bool
	AllProtectedCraftsValid bool
}

type RastaManorFacilityAI struct {
	State         ElevatorState
	CurrentFloor  int
	TargetFloor   int
	AltitudeFt    float64
	VelocityFtS   float64
	DoorOpenRatio float64
	HoldTimerSec  float64
	EmitFloorBeep bool
	BeepFreqHz    float64
	MotorHumGain  float64
	MotorHumFreq  float64
}

func clampFloor(f int) int {
	if f < ElevatorMinFloor {
		return ElevatorMinFloor
	}
	if f > ElevatorMaxFloor {
		return ElevatorMaxFloor
	}
	return f
}

func NewRastaManorFacilityAI(initialFloor int) *RastaManorFacilityAI {
	f := clampFloor(initialFloor)
	return &RastaManorFacilityAI{
		State:        ElevIdleClosed,
		CurrentFloor: f,
		TargetFloor:  f,
		AltitudeFt:   float64(f) * FloorHeightFt,
		BeepFreqHz:   880.0 + 55.0*float64(f),
		MotorHumFreq: 60.0,
	}
}

func (m *RastaManorFacilityAI) CallElevator(requestedFloor int) bool {
	if requestedFloor < ElevatorMinFloor || requestedFloor > ElevatorMaxFloor {
		return false
	}
	m.TargetFloor = requestedFloor
	if m.CurrentFloor == requestedFloor && (m.State == ElevIdleClosed || m.State == ElevClosing) {
		m.State = ElevOpening
	} else if m.CurrentFloor != requestedFloor {
		if m.State == ElevOpenHold || m.State == ElevOpening {
			m.State = ElevClosing
		} else if m.State == ElevIdleClosed {
			m.State = ElevMoving
		}
	}
	return true
}

func (m *RastaManorFacilityAI) StepElevator(dtSec float64) {
	if dtSec <= 0.0 {
		return
	}
	const doorSpeed, holdDuration, maxSpeed, accel = 0.85, 3.5, 10.5, 14.0
	m.EmitFloorBeep = false

	switch m.State {
	case ElevIdleClosed:
		m.VelocityFtS = 0
		m.MotorHumGain = 0
		if m.TargetFloor != m.CurrentFloor {
			m.State = ElevMoving
		}
	case ElevOpening:
		m.VelocityFtS = 0
		m.MotorHumGain = 0.08
		m.MotorHumFreq = 92.0
		m.DoorOpenRatio += doorSpeed * dtSec
		if m.DoorOpenRatio >= 1.0 {
			m.DoorOpenRatio = 1.0
			m.HoldTimerSec = holdDuration
			m.State = ElevOpenHold
			m.MotorHumGain = 0
		}
	case ElevOpenHold:
		m.VelocityFtS = 0
		m.MotorHumGain = 0
		m.HoldTimerSec -= dtSec
		if m.HoldTimerSec <= 0.0 || m.TargetFloor != m.CurrentFloor {
			m.HoldTimerSec = 0
			m.State = ElevClosing
		}
	case ElevClosing:
		m.VelocityFtS = 0
		m.MotorHumGain = 0.08
		m.MotorHumFreq = 86.0
		m.DoorOpenRatio -= doorSpeed * dtSec
		if m.DoorOpenRatio <= 0.0 {
			m.DoorOpenRatio = 0
			m.MotorHumGain = 0
			if m.TargetFloor != m.CurrentFloor {
				m.State = ElevMoving
			} else {
				m.State = ElevIdleClosed
			}
		}
	case ElevMoving:
		targetAlt := float64(m.TargetFloor) * FloorHeightFt
		delta := targetAlt - m.AltitudeFt
		dist := math.Abs(delta)
		dir := 1.0
		if delta < 0 {
			dir = -1.0
		}
		speed := math.Abs(m.VelocityFtS)
		brakeDist := (speed * speed) / (2.0 * accel)
		if dist <= brakeDist+0.25 {
			speed = math.Max(1.2, speed-accel*dtSec)
		} else {
			speed = math.Min(maxSpeed, speed+accel*dtSec)
		}
		stepFt := speed * dtSec
		prevFloor := int(math.Round(m.AltitudeFt / FloorHeightFt))
		if stepFt >= dist {
			m.AltitudeFt = targetAlt
			m.VelocityFtS = 0
			m.CurrentFloor = m.TargetFloor
			m.EmitFloorBeep = true
			m.BeepFreqHz = 880.0 + 55.0*float64(m.CurrentFloor)
			m.MotorHumGain = 0
			m.State = ElevOpening
		} else {
			m.AltitudeFt += dir * stepFt
			m.VelocityFtS = dir * speed
			newFloor := int(math.Round(m.AltitudeFt / FloorHeightFt))
			if newFloor != prevFloor {
				m.CurrentFloor = clampFloor(newFloor)
				m.EmitFloorBeep = true
				m.BeepFreqHz = 740.0 + 45.0*float64(m.CurrentFloor)
			}
			m.MotorHumGain = 0.14 + 0.12*(speed/maxSpeed)
			m.MotorHumFreq = 58.0 + 24.0*(speed/maxSpeed)
		}
	}
}

func IsNeCorner(xFt, yFt, lobbyWFt, lobbyHFt float64) bool {
	return lobbyWFt > 0 && lobbyHFt > 0 && xFt >= 0.65*lobbyWFt && xFt <= lobbyWFt && yFt >= 0 && yFt <= 0.35*lobbyHFt
}

func EvaluateDishwasherPipes(cfg PlumbingConfig) PlumbingReport {
	units := cfg.ActiveDishwashers
	if units > 8 {
		units = 8
	}
	if !cfg.RedValveOn {
		return PlumbingReport{ValveRendersOn: false, DeliveredTempC: cfg.AmbientTempC, PressureSafe: true}
	}
	rVal := math.Max(0.5, cfg.InsulationRValue)
	lenFt := math.Max(0.0, cfg.PipeLengthFt)
	pressure := math.Max(0.0, cfg.SupplyPressurePsi)
	delivered := cfg.AmbientTempC + (cfg.SupplyTempC-cfg.AmbientTempC)*math.Exp(-(0.028/rVal)*lenFt)
	loss := cfg.SupplyTempC - delivered
	baseGpm := 2.4 * math.Sqrt(pressure/50.0)
	perUnit := 0.0
	if units > 0 {
		perUnit = math.Min(2.2, (baseGpm*1.85)/(0.85+float64(units)))
	}
	return PlumbingReport{
		ValveRendersOn:   true,
		DeliveredTempC:   delivered,
		ThermalLossC:     loss,
		FlowPerUnitGpm:   perUnit,
		TotalFlowGpm:     perUnit * float64(units),
		PressureSafe:     pressure >= 35.0 && pressure <= 80.0,
		ThermalEfficient: loss <= 4.5 && delivered >= 52.0,
	}
}

func ZoneIsOutdoor(zone ManorZone) bool {
	return zone == ZoneRuggedPlayField || zone == ZoneSimulatedGarden
}

func AuditLevel0(startLevel int, skyRampFt, elevX, elevY, lobbyW, lobbyH float64, valveOn bool) ManorIntegrity {
	s0 := startLevel == StartLevelID
	ramp := math.Abs(skyRampFt-SkyRampWidthFt) <= 1e-6
	ne := IsNeCorner(elevX, elevY, lobbyW, lobbyH)
	return ManorIntegrity{s0, ramp, ne, valveOn, s0 && ramp && ne && valveOn}
}

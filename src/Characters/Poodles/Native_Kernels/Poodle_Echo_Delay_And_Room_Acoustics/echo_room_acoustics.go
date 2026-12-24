// SPDX-License-Identifier: GPL-3.0-or-later
package echoacoustics

import "math"

const (
	AnninneTap1MS    = 120.0
	AnninneTap2MS    = 250.0
	CoreTap1MS       = 150.0
	CoreTap2MS       = 300.0
	SpeedOfSoundMPS  = 343.2
)

var OctaveFreqsHz = [8]float64{125, 250, 500, 1000, 2000, 4000, 8000, 16000}

type EchoPoodleID int

const (
	PoodleAbigay EchoPoodleID = iota
	PoodleAnninneAmelia
	PoodleDymond
	PoodleAbigail
	PoodleClassic
	PoodleBabylonian
)

type EchoAreaID int

const (
	AreaFoyer EchoAreaID = iota
	AreaGarden
	AreaPorch
	AreaTeaRoom
	AreaDishwasherRoom
	AreaLobbyElevator
	AreaRuggedField
	AreaStorybookHall
)

type RoomAcousticSpec struct {
	Area           EchoAreaID
	VolumeM3       float64
	SurfaceAreaM2  float64
	OpennessFactor float64
	EchoEnabled    bool
	BandAlpha      [8]float64
}

var RoomSpecs = [8]RoomAcousticSpec{
	{AreaFoyer, 1480, 790, 0.08, true, [8]float64{0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15}},
	{AreaGarden, 18000, 4200, 0.96, false, [8]float64{0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95}},
	{AreaPorch, 920, 510, 0.54, true, [8]float64{0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56}},
	{AreaTeaRoom, 410, 340, 0.05, true, [8]float64{0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37}},
	{AreaDishwasherRoom, 240, 232, 0.03, true, [8]float64{0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16}},
	{AreaLobbyElevator, 38, 68, 0.02, true, [8]float64{0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11}},
	{AreaRuggedField, 24000, 5600, 0.98, false, [8]float64{0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98}},
	{AreaStorybookHall, 840, 560, 0.06, true, [8]float64{0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40}},
}

type EchoTapProfile struct {
	Poodle          EchoPoodleID
	Area            EchoAreaID
	Active          bool
	Tap1MS          float64
	Tap2MS          float64
	Tap1Gain        float64
	Tap2Gain        float64
	FeedbackGain    float64
	LowpassCutoffHz float64
	Rt60_1kHzS      float64
	DirectWetMix    float64
}

func AirAttenuationDbPerM(freqHz, tempC, relHumidity float64) float64 {
	f := math.Max(60.0, freqHz)
	tk := math.Max(220.0, tempC+273.15)
	rh := math.Max(5.0, math.Min(100.0, relHumidity))
	tRel := tk / 293.15
	psat := math.Pow(10.0, -6.8346*math.Pow(273.16/tk, 1.261)+4.6151)
	h := rh * psat
	frO := 24.0 + 40400.0*h*((0.02+h)/(0.391+h))
	frN := math.Pow(tRel, -0.5) * (9.0 + 280.0*h*math.Exp(-4.17*(math.Pow(tRel, -1.0/3.0)-1.0)))
	f2 := f * f
	termO := 0.01275 * math.Exp(-2239.1/tk) / (frO + f2/frO)
	termN := 0.1068 * math.Exp(-3352.0/tk) / (frN + f2/frN)
	return 8.685889638 * f2 * (1.84e-11*math.Sqrt(tRel) + math.Pow(tRel, -2.5)*(termO+termN))
}

func ComputeEyringRT60(room RoomAcousticSpec, bandIndex int) float64 {
	if !room.EchoEnabled || bandIndex < 0 || bandIndex >= 8 {
		return 0.0
	}
	alpha := math.Max(0.005, math.Min(0.995, room.BandAlpha[bandIndex]))
	airNpM := AirAttenuationDbPerM(OctaveFreqsHz[bandIndex], 21.0, 48.0) / 4.342944819
	denom := room.SurfaceAreaM2*(-math.Log(1.0-alpha)) + 4.0*airNpM*room.VolumeM3
	if denom <= 1e-9 {
		return 0.0
	}
	return (0.161 * room.VolumeM3 / denom) * (1.0 - 0.65*math.Max(0.0, math.Min(1.0, room.OpennessFactor)))
}

func BuildProfile(poodle EchoPoodleID, area EchoAreaID, distanceM, tempC float64) EchoTapProfile {
	if poodle == PoodleBabylonian {
		return EchoTapProfile{Poodle: poodle, Area: area, LowpassCutoffHz: 1600.0}
	}
	room := RoomSpecs[int(area)]
	soundMPS := SpeedOfSoundMPS * math.Sqrt(math.Max(220.0, tempC+273.15)/293.15)
	tScale := SpeedOfSoundMPS / soundMPS
	t1, t2 := CoreTap1MS*tScale, CoreTap2MS*tScale
	if poodle == PoodleAnninneAmelia {
		t1, t2 = AnninneTap1MS*tScale, AnninneTap2MS*tScale
	}
	rt60 := ComputeEyringRT60(room, 3)
	if !room.EchoEnabled {
		return EchoTapProfile{Poodle: poodle, Area: area, Active: false, Tap1MS: t1, Tap2MS: t2, LowpassCutoffHz: 8000.0}
	}
	dist := math.Max(0.5, math.Min(60.0, distanceM))
	scale := 1.0 - 0.55*room.OpennessFactor
	g1 := math.Min(0.48, 0.34*(1.0-room.BandAlpha[3])*scale/(1.0+0.04*dist))
	g2 := math.Min(0.32, 0.62*g1)
	rtNorm := math.Max(0.15, math.Min(2.6, rt60))
	return EchoTapProfile{
		Poodle:          poodle,
		Area:            area,
		Active:          true,
		Tap1MS:          t1,
		Tap2MS:          t2,
		Tap1Gain:        g1,
		Tap2Gain:        g2,
		FeedbackGain:    math.Min(0.68, 0.14+0.20*rtNorm*scale),
		LowpassCutoffHz: 2800.0 + 3600.0*(1.0-room.BandAlpha[6]),
		Rt60_1kHzS:      rt60,
		DirectWetMix:    math.Min(0.42, 0.12+0.16*rtNorm*scale),
	}
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (Go)

package reverbai

import "math"

const (
	FtToMeters     float64 = 0.3048
	SpeedOfSoundMs float64 = 343.2
	EyringConstant float64 = 0.161
)

type ZoneClass uint8

const (
	ZoneEnclosedRoom ZoneClass = iota
	ZoneGrandFoyer
	ZonePorchOpen
	ZoneArchwayPortal
	ZoneOutdoorGarden
	ZoneMeditationHall
	ZoneCavernStone
)

type CraftedPoodleEcho uint8

const (
	PoodleAbigay CraftedPoodleEcho = iota
	PoodleAnninneAmelia
	PoodleDymond
	PoodleAbigail
)

type RoomGeometry struct {
	LengthFt          float64
	WidthFt           float64
	HeightFt          float64
	FloorAlpha        float64
	WallAlpha         float64
	CeilingAlpha      float64
	HumidityPct       float64
	OpenApertureRatio float64
	Zone              ZoneClass
}

type ReverbSolution struct {
	DryBypass     bool
	VolumeM3      float64
	SurfaceAreaM2 float64
	MeanAlpha     float64
	Rt60Sec       float64
	PredelayMs    float64
	WetGain       float64
	DampingHz     float64
	SchroederHz   float64
	CriticalDistM float64
}

type BarkEchoPlan struct {
	EchoActive       bool
	PrimaryDelayMs   float64
	SecondaryDelayMs float64
	PrimaryGain      float64
	SecondaryGain    float64
	FeedbackLimit    float64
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

func AirAttenuationM(humidityPct float64) float64 {
	rh := clamp(humidityPct, 10.0, 95.0)
	dryExcess := (100.0 - rh) / 90.0
	return 0.0012 + 0.0048*dryExcess*dryExcess
}

func IsDryBypass(g RoomGeometry) bool {
	if g.Zone == ZonePorchOpen || g.Zone == ZoneArchwayPortal || g.Zone == ZoneOutdoorGarden || g.Zone == ZoneMeditationHall {
		return true
	}
	return g.OpenApertureRatio >= 0.42
}

func SolveCavity(g RoomGeometry) ReverbSolution {
	lx := clamp(g.LengthFt, 6.0, 2000.0) * FtToMeters
	ly := clamp(g.WidthFt, 6.0, 2000.0) * FtToMeters
	lz := clamp(g.HeightFt, 7.0, 240.0) * FtToMeters

	vol := lx * ly * lz
	areaFloor := lx * ly
	areaWalls := 2.0 * (lx + ly) * lz
	totalArea := 2.0*areaFloor + areaWalls

	aFloor := clamp(g.FloorAlpha, 0.01, 0.98)
	aWall := clamp(g.WallAlpha, 0.01, 0.98)
	aCeil := clamp(g.CeilingAlpha, 0.01, 0.98)
	openR := clamp(g.OpenApertureRatio, 0.0, 0.95)

	closedAlpha := (areaFloor*aFloor + areaWalls*aWall + areaFloor*aCeil) / totalArea
	effAlpha := clamp((1.0-openR)*closedAlpha+openR*0.99, 0.02, 0.985)

	if IsDryBypass(g) {
		return ReverbSolution{
			DryBypass: true, VolumeM3: vol, SurfaceAreaM2: totalArea,
			MeanAlpha: effAlpha, DampingHz: 12000.0, CriticalDistM: 1e6,
		}
	}

	mAir := AirAttenuationM(g.HumidityPct)
	denom := (-totalArea * math.Log(1.0-effAlpha)) + 4.0*mAir*vol
	rt60 := 0.25
	if denom > 1e-6 {
		rt60 = (EyringConstant * vol) / denom
	}
	rt60 = clamp(rt60, 0.12, 4.80)
	meanFreePath := (4.0 * vol) / totalArea

	return ReverbSolution{
		DryBypass:     false,
		VolumeM3:      vol,
		SurfaceAreaM2: totalArea,
		MeanAlpha:     effAlpha,
		Rt60Sec:       rt60,
		PredelayMs:    clamp((meanFreePath/SpeedOfSoundMs)*1000.0, 4.0, 68.0),
		WetGain:       clamp((1.0-effAlpha)*(0.14+0.16*math.Log1p(rt60)), 0.04, 0.52),
		DampingHz:     clamp(8800.0-effAlpha*5400.0-mAir*320000.0, 1800.0, 9200.0),
		SchroederHz:   2000.0 * math.Sqrt(rt60/vol),
		CriticalDistM: 0.057 * math.Sqrt(vol/rt60),
	}
}

func ComputeBarkEcho(poodle CraftedPoodleEcho, sol ReverbSolution) BarkEchoPlan {
	d1, d2 := 150.0, 300.0
	if poodle == PoodleAnninneAmelia {
		d1, d2 = 120.0, 250.0
	}
	if sol.DryBypass || sol.Rt60Sec < 0.20 {
		return BarkEchoPlan{EchoActive: false, PrimaryDelayMs: d1, SecondaryDelayMs: d2}
	}
	scale := clamp((sol.Rt60Sec-0.15)/2.20, 0.10, 1.00)
	return BarkEchoPlan{
		EchoActive:       true,
		PrimaryDelayMs:   d1,
		SecondaryDelayMs: d2,
		PrimaryGain:      clamp(0.32*scale, 0.04, 0.36),
		SecondaryGain:    clamp(0.16*scale, 0.02, 0.20),
		FeedbackLimit:    clamp(0.28*scale, 0.05, 0.34),
	}
}

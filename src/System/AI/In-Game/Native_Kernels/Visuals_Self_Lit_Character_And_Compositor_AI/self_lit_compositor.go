// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (Go)

package compositorai

import "math"

const SelfLitBrightness float64 = 1.0

type LightingMode uint8

const (
	LightDay LightingMode = iota
	LightEvening
	LightNight
	LightDarkRoom
)

type RenderStage uint8

const (
	StageWorldBase RenderStage = iota
	StageAmbientShading
	StageSelfLitActors
)

type RgbGain struct {
	R, G, B float64
}

type CompositorPassPlan struct {
	StageOrder           [3]RenderStage
	WorldAmbientAlpha    float64
	CharacterBrightness  float64
	CharacterAmbientTint float64
	WorldTint            RgbGain
	BlueLightFilter      RgbGain
	PixelBlockSize       uint32
	ScanlineAlpha        float64
	NightWellnessActive  bool
}

func IsWellnessHour(hour24 uint32) bool {
	h := hour24 % 24
	return h >= 16 || h <= 3
}

func BlueLightGains(hour24 uint32, wellnessEnabled bool) RgbGain {
	if wellnessEnabled && IsWellnessHour(hour24) {
		return RgbGain{1.0, 0.92, 0.74}
	}
	return RgbGain{1.0, 1.0, 1.0}
}

func BuildPlan(mode LightingMode, hour24 uint32, wellnessEnabled, retroMode bool, dpr float64) CompositorPassPlan {
	alpha := 0.0
	tint := RgbGain{1.0, 1.0, 1.0}
	switch mode {
	case LightEvening:
		alpha = 0.24
		tint = RgbGain{1.00, 0.86, 0.74}
	case LightNight:
		alpha = 0.56
		tint = RgbGain{0.62, 0.68, 0.84}
	case LightDarkRoom:
		alpha = 0.72
		tint = RgbGain{0.55, 0.56, 0.64}
	}
	if dpr < 1.0 {
		dpr = 1.0
	}
	var blk uint32 = 1
	scan := 0.0
	if retroMode {
		blk = uint32(math.Round(2.0 * dpr))
		if blk < 2 {
			blk = 2
		}
		scan = 0.09
	}
	return CompositorPassPlan{
		StageOrder:           [3]RenderStage{StageWorldBase, StageAmbientShading, StageSelfLitActors},
		WorldAmbientAlpha:    alpha,
		CharacterBrightness:  SelfLitBrightness,
		CharacterAmbientTint: 0.0,
		WorldTint:            tint,
		BlueLightFilter:      BlueLightGains(hour24, wellnessEnabled),
		PixelBlockSize:       blk,
		ScanlineAlpha:        scan,
		NightWellnessActive:  wellnessEnabled && IsWellnessHour(hour24),
	}
}

func VerifySelfLitInvariant(p CompositorPassPlan) bool {
	return p.StageOrder[0] == StageWorldBase &&
		p.StageOrder[1] == StageAmbientShading &&
		p.StageOrder[2] == StageSelfLitActors &&
		math.Abs(p.CharacterBrightness-SelfLitBrightness) <= 1e-6 &&
		math.Abs(p.CharacterAmbientTint) <= 1e-6
}

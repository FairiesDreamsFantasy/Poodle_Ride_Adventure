// SPDX-License-Identifier: GPL-3.0-or-later
package alvitaequine

import "math"

const (
	ShoulderHeightFt = 5.25
	HeadHeightFt     = 7.0
	PonyColorRGB     = uint32(0xF48FB1)
	ManeColorRGB     = uint32(0xFFFFFF)
	EyeColorRGB      = uint32(0x03A9F4)
)

type EquinePose struct {
	ShoulderYFt            float64
	HeadYFt                float64
	NeckLiftFt             float64
	StridePhaseRad         float64
	CoatManeContrastRatio  float64
	EyeCoatDeltaLuma       float64
	DoorwayClearanceOk     bool
}

func channelToLinear(ch uint8) float64 {
	c := float64(ch) / 255.0
	if c <= 0.04045 {
		return c / 12.92
	}
	return math.Pow((c+0.055)/1.055, 2.4)
}

func RelativeLuminance(hexRGB uint32) float64 {
	r := channelToLinear(uint8((hexRGB >> 16) & 0xFF))
	g := channelToLinear(uint8((hexRGB >> 8) & 0xFF))
	b := channelToLinear(uint8(hexRGB & 0xFF))
	return 0.2126*r + 0.7152*g + 0.0722*b
}

func EvalPose(gaitPhaseRad, speedFps, overheadClearanceFt float64) EquinePose {
	amp := math.Min(0.22, math.Max(0.0, speedFps)*0.012)
	bob := math.Sin(gaitPhaseRad) * amp
	shoulderY := ShoulderHeightFt + bob
	headY := HeadHeightFt + bob*0.85

	lPony := RelativeLuminance(PonyColorRGB)
	lMane := RelativeLuminance(ManeColorRGB)
	lEye := RelativeLuminance(EyeColorRGB)
	hi := math.Max(lPony, lMane)
	lo := math.Min(lPony, lMane)

	return EquinePose{
		ShoulderYFt:           shoulderY,
		HeadYFt:               headY,
		NeckLiftFt:            headY - shoulderY,
		StridePhaseRad:        gaitPhaseRad,
		CoatManeContrastRatio: (hi + 0.05) / (lo + 0.05),
		EyeCoatDeltaLuma:      math.Abs(lPony - lEye),
		DoorwayClearanceOk:    headY <= overheadClearanceFt,
	}
}

func VerifyConstants() bool {
	return math.Abs(ShoulderHeightFt-5.25) <= 1e-9 &&
		math.Abs(HeadHeightFt-7.0) <= 1e-9 &&
		PonyColorRGB == 0xF48FB1 &&
		ManeColorRGB == 0xFFFFFF &&
		EyeColorRGB == 0x03A9F4
}

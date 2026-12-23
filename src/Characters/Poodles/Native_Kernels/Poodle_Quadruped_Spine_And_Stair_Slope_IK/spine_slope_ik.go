// SPDX-License-Identifier: GPL-3.0-or-later
package spineslopeik

import "math"

const SkyRampWidthFt = 19.5

type TerrainSample struct {
	GroundFrontYM       float64
	GroundRearYM        float64
	WheelbaseM          float64
	PoodleYM            float64
	RiderLeanYM         float64
	RiderLeanForwardRad float64
	XOffsetFt           float64
	IsSkyRampZone       bool
}

type SpinePose struct {
	ShoulderYM          float64
	HipYM               float64
	MidSpineYM          float64
	BodyPitchRad        float64
	NeckCompensationRad float64
	HeadYM              float64
	LimbExtensionFlM    float64
	LimbExtensionRlM    float64
	OnSkyRamp           bool
}

func IsInsideSkyRamp(xOffsetFt float64) bool {
	return math.Abs(xOffsetFt) <= 0.5*SkyRampWidthFt
}

func SolvePose(s TerrainSample, nominalLegLenM float64) SpinePose {
	wb := math.Max(0.25, s.WheelbaseM)
	leg := math.Max(0.18, nominalLegLenM)
	pitch := math.Max(-0.68, math.Min(0.68, math.Atan2(s.GroundFrontYM-s.GroundRearYM, wb)))
	midGround := 0.5 * (s.GroundFrontYM + s.GroundRearYM)
	leanSag := 0.06 * math.Sin(math.Max(0.0, s.RiderLeanForwardRad))
	shoulderY := s.GroundFrontYM + leg - 0.5*leanSag
	hipY := s.GroundRearYM + leg
	return SpinePose{
		ShoulderYM:          shoulderY,
		HipYM:               hipY,
		MidSpineYM:          midGround + leg - leanSag,
		BodyPitchRad:        pitch,
		NeckCompensationRad: -pitch,
		HeadYM:              s.PoodleYM,
		LimbExtensionFlM:    math.Max(0.10, shoulderY-s.GroundFrontYM),
		LimbExtensionRlM:    math.Max(0.10, hipY-s.GroundRearYM),
		OnSkyRamp:           s.IsSkyRampZone && IsInsideSkyRamp(s.XOffsetFt),
	}
}

func EvalBezierY(pose SpinePose, s01 float64) float64 {
	s := math.Max(0, math.Min(1, s01))
	u := 1.0 - s
	ctrlY := 2.0*pose.MidSpineYM - 0.5*(pose.HipYM+pose.ShoulderYM)
	return u*u*pose.HipYM + 2.0*u*s*ctrlY + s*s*pose.ShoulderYM
}

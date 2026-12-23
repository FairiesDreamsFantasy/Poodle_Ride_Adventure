// SPDX-License-Identifier: GPL-3.0-or-later
package primaryeight

import "math"

type PrimaryRiderID int

const (
	RiderFairyRider PrimaryRiderID = iota
	RiderMary
	RiderEdward
	RiderGeorgeBlake
	RiderAngelaBlake
	RiderSeanWhite
	RiderShannonWhite
	RiderFemmy
)

type PrimaryRiderSpec struct {
	ID                 PrimaryRiderID
	CanonicalID        string
	DisplayName        string
	HeightInches       float64
	CameraHeightOffset float64
	EyeLevelOffset     float64
	FieldOfViewDeg     float64
	IsCompactRider     bool
	IsBabylonFree      bool
}

type SaddleKinematicsInput struct {
	RiderID           PrimaryRiderID
	PoodleYOffset     float64
	PoodleHeadYBase   float64
	LeanForward01     float64
	GallopPhaseRad    float64
	SpeedFps          float64
}

type SaddleKinematicsFrame struct {
	RiderTorsoYOffset       float64
	RiderForwardPitchDeg    float64
	StirrupDropIn           float64
	PovCameraHeightWorld    float64
	PovFovDeg               float64
	CollarGraspTensionN     float64
	MountedPoodleHeadY      float64
	HeadStabilityPreserved  bool
	CompactProportionActive bool
}

var Specs = [8]PrimaryRiderSpec{
	{RiderFairyRider, "fairy-rider", "Fairy-Rider", 64.0, 64.0, 3.5, 95.0, false, true},
	{RiderMary, "mary", "Mary", 75.0, 74.0, 3.5, 95.0, false, true},
	{RiderEdward, "edward", "Edward", 73.0, 72.0, 3.5, 95.0, false, true},
	{RiderGeorgeBlake, "george", "George Blake", 52.0, 52.0, 3.5, 95.0, true, true},
	{RiderAngelaBlake, "angela", "Angela Blake", 80.0, 78.0, 3.5, 95.0, false, true},
	{RiderSeanWhite, "sean_white", "Sean White", 39.0, 42.0, 3.5, 95.0, true, true},
	{RiderShannonWhite, "shannon_white", "Shannon White", 71.5, 70.0, 3.5, 95.0, false, true},
	{RiderFemmy, "femmy", "Femmy", 47.0, 48.0, 3.5, 95.0, true, true},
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

func EvalKinematics(in SaddleKinematicsInput) SaddleKinematicsFrame {
	spec := Specs[int(in.RiderID)]
	lean := clamp01(in.LeanForward01)
	speed := math.Max(0.0, in.SpeedFps)
	strideBob := math.Sin(in.GallopPhaseRad) * math.Min(1.6, speed*0.065)

	dropScale := 3.8
	stirrupRatio := 0.28
	if spec.IsCompactRider {
		dropScale = 2.4
		stirrupRatio = 0.22
	}

	torsoDrop := lean * dropScale
	torsoY := in.PoodleYOffset + strideBob*0.45 - torsoDrop
	stirrupDrop := spec.HeightInches * stirrupRatio
	forwardPitch := lean*18.5 + math.Min(6.0, speed*0.22)
	camH := (spec.CameraHeightOffset + spec.EyeLevelOffset + torsoY) / 12.0

	graspN := 14.5 + lean*28.0 + speed*0.95
	lockedHeadY := in.PoodleHeadYBase + in.PoodleYOffset

	return SaddleKinematicsFrame{
		RiderTorsoYOffset:       torsoY,
		RiderForwardPitchDeg:    forwardPitch,
		StirrupDropIn:           stirrupDrop,
		PovCameraHeightWorld:    camH,
		PovFovDeg:               spec.FieldOfViewDeg + math.Min(4.5, speed*0.14),
		CollarGraspTensionN:     graspN,
		MountedPoodleHeadY:      lockedHeadY,
		HeadStabilityPreserved:  true,
		CompactProportionActive: spec.IsCompactRider,
	}
}

func VerifyAllEightBabylonFree() bool {
	for _, s := range Specs {
		if !s.IsBabylonFree {
			return false
		}
	}
	return Specs[RiderGeorgeBlake].IsCompactRider &&
		Specs[RiderSeanWhite].IsCompactRider &&
		Specs[RiderFemmy].IsCompactRider
}

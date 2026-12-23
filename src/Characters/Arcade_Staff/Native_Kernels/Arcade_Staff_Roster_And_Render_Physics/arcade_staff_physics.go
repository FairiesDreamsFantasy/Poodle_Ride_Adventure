// SPDX-License-Identifier: GPL-3.0-or-later
package arcadestaff

import "math"

type ArcadeStaffGender int

const (
	GenderFemale ArcadeStaffGender = iota
	GenderMale
)

type ArcadeStaffSpec struct {
	VariantID         int
	Name              string
	Gender            ArcadeStaffGender
	HeightFeet        float64
	IsBabylonFree     bool
	BobFreqRadPerMs   float64
	BobAmpPx          float64
	PrimaryHexRGB     uint32
	AccentHexRGB      uint32
}

type ArcadeStaffRenderPose struct {
	VariantID         int
	VerticalBobPx     float64
	ScaledHeightPx    float64
	ScaledWidthPx     float64
	PatrolClearanceFt float64
	FitsArcadeAlcove  bool
	IsBabylonFree     bool
}

var Roster = [8]ArcadeStaffSpec{
	{1, "Althea Rose", GenderFemale, 6.2, true, 0.005, 3.0, 0x4B0082, 0xFF0055},
	{2, "Zola Amelia", GenderFemale, 7.5, true, 0.005, 2.5, 0xFF8800, 0x00CCFF},
	{3, "Nesta Shoshana", GenderFemale, 5.8, true, 0.005, 2.5, 0x00A86B, 0xFF2244},
	{4, "Chandra Priya", GenderFemale, 6.9, true, 0.0045, 2.4, 0xB22222, 0xFFD700},
	{5, "Marcus Jah-B", GenderMale, 3.0, true, 0.006, 2.0, 0x2E8B57, 0xFFD700},
	{6, "Kenzo Shinto", GenderMale, 5.5, true, 0.005, 2.2, 0xFFFFFF, 0xD4AF37},
	{7, "Bhalendra Dev", GenderMale, 8.0, true, 0.004, 3.2, 0xFF9933, 0xFFD700},
	{8, "Little Rahula", GenderMale, 2.0, true, 0.008, 1.5, 0xA80000, 0xFFEA00},
}

func GetSpec(variantID int) (ArcadeStaffSpec, bool) {
	if variantID < 1 || variantID > len(Roster) {
		return ArcadeStaffSpec{}, false
	}
	return Roster[variantID-1], true
}

func EvalPose(variantID int, scale, timeMs, alcoveHeightFt float64) ArcadeStaffRenderPose {
	spec, ok := GetSpec(variantID)
	if !ok {
		return ArcadeStaffRenderPose{}
	}
	safeScale := math.Max(0.1, scale)
	phase := timeMs * spec.BobFreqRadPerMs
	bob := math.Sin(phase) * spec.BobAmpPx
	if spec.VariantID == 8 {
		bob = math.Cos(phase) * spec.bob_amp()
	}
	scaledH := spec.HeightFeet * 17.5 * safeScale
	ratio := 0.25
	if spec.VariantID == 8 {
		ratio = 0.37
	}
	return ArcadeStaffRenderPose{
		VariantID:         spec.VariantID,
		VerticalBobPx:     bob,
		ScaledHeightPx:    scaledH,
		ScaledWidthPx:     scaledH * ratio,
		PatrolClearanceFt: math.Max(1.5, spec.HeightFeet*0.45),
		FitsArcadeAlcove:  (spec.HeightFeet + 0.5) <= alcoveHeightFt,
		IsBabylonFree:     spec.IsBabylonFree,
	}
}

func (s ArcadeStaffSpec) bob_amp() float64 {
	return s.BobAmpPx
}

func VerifyRosterIntegrity() bool {
	for _, s := range Roster {
		if !s.IsBabylonFree || s.HeightFeet < 2.0 || s.HeightFeet > 8.0 {
			return false
		}
	}
	return true
}

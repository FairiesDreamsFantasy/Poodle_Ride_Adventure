// SPDX-License-Identifier: GPL-3.0-or-later
package kitchenstaff

import "math"

const CookCount = 8

type KitchenStaffRole int

const (
	RoleFemaleCook KitchenStaffRole = iota
	RoleGeneralStaff
)

type KitchenStaffRenderState struct {
	IdleBobPx              float64
	DressWidthPx           float64
	DressHeightPx          float64
	ApronWidthPx           float64
	ApronHeightPx          float64
	ApronHexRGB            uint32
	HasRastafarianHeadwrap bool
	IsBabylonFree          bool
	NorthWallPipeSafe      bool
}

func EvalPose(role KitchenStaffRole, scale, timeMs, distToDishwasherNorthWallFt float64) KitchenStaffRenderState {
	s := math.Max(0.1, scale)
	if role == RoleFemaleCook {
		return KitchenStaffRenderState{
			IdleBobPx:              math.Sin(timeMs*0.005) * 2.0,
			DressWidthPx:           40.0 * s,
			DressHeightPx:          50.0 * s,
			ApronWidthPx:           24.0 * s,
			ApronHeightPx:          40.0 * s,
			ApronHexRGB:            0x4B0082,
			HasRastafarianHeadwrap: true,
			IsBabylonFree:          true,
			NorthWallPipeSafe:      distToDishwasherNorthWallFt >= 3.0,
		}
	}
	return KitchenStaffRenderState{
		IdleBobPx:              math.Cos(timeMs*0.004) * 2.0,
		DressWidthPx:           30.0 * s,
		DressHeightPx:          45.0 * s,
		ApronWidthPx:           0.0,
		ApronHeightPx:          0.0,
		ApronHexRGB:            0xFFFFFF,
		HasRastafarianHeadwrap: false,
		IsBabylonFree:          true,
		NorthWallPipeSafe:      distToDishwasherNorthWallFt >= 3.0,
	}
}

func VerifyEightCooksCompliant() bool {
	for i := 0; i < CookCount; i++ {
		st := EvalPose(RoleFemaleCook, 1.0, float64(i)*125.0, 4.5)
		if !st.IsBabylonFree || !st.HasRastafarianHeadwrap || st.ApronHexRGB != 0x4B0082 {
			return false
		}
	}
	return true
}

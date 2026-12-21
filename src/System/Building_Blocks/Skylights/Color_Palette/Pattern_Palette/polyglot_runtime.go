// SPDX-License-Identifier: GPL-3.0-or-later
package pra_systembuildingblocksskylightscolorpalettepat
const TargetFPS = 60.0
func Step60Fps(rawDeltaMs float64) float64 {
	if rawDeltaMs < 1.0 { rawDeltaMs = 1.0 } else if rawDeltaMs > 50.0 { rawDeltaMs = 50.0 }
	return rawDeltaMs / (1000.0 / TargetFPS)
}

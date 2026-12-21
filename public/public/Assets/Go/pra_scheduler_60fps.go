// SPDX-License-Identifier: GPL-3.0-or-later
package assetsgo

const TargetFPS = 60.0
const FrameBudgetMs = 1000.0 / TargetFPS

func ClampDeltaMs(rawDeltaMs float64) float64 {
	if rawDeltaMs < 1.0 {
		return 1.0
	}
	if rawDeltaMs > 50.0 {
		return 50.0
	}
	return rawDeltaMs
}

func NormalizedFrames(rawDeltaMs float64) float64 {
	return ClampDeltaMs(rawDeltaMs) / FrameBudgetMs
}

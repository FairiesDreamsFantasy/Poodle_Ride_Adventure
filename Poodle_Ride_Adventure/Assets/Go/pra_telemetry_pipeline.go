// SPDX-License-Identifier: GPL-3.0-or-later
package assetsgo

import "math"

func RadialDistanceFeet(x1, y1, x2, y2 float64) float64 {
	return math.Hypot(x2-x1, y2-y1)
}

// SPDX-License-Identifier: GPL-3.0-or-later
// DiurnalLightingEngine.swift — Swift solar ephemeris & Storybook 16:00-03:00 Night Mode

import Foundation

public enum DiurnalLightingEngine {
    public static func isStorybookNightMode(hour24: Int, minute: Int) -> Bool {
        guard (0...23).contains(hour24), (0...59).contains(minute) else { return false }
        return hour24 >= 16 || hour24 < 3 || (hour24 == 3 && minute == 0)
    }

    public static func solarElevationDeg(dayOfYear: Int, localSolarHour: Double, latitudeDeg: Double) -> Double {
        let d = min(366, max(1, dayOfYear))
        let lat = min(89.9, max(-89.9, latitudeDeg))
        let deg2rad = Double.pi / 180.0
        let decl = 23.44 * sin(deg2rad * (360.0 / 365.0) * Double(284 + d))
        let ha = 15.0 * (localSolarHour - 12.0)
        let sinEl = max(-1.0, min(1.0,
            sin(lat * deg2rad) * sin(decl * deg2rad) + cos(lat * deg2rad) * cos(decl * deg2rad) * cos(ha * deg2rad)))
        return asin(sinEl) * (180.0 / Double.pi)
    }

    public static func fogVisibilityFactor(distanceFt: Double, densityPerFt: Double, squaredExp: Bool = true) -> Double {
        guard distanceFt > 0, densityPerFt > 0 else { return 1.0 }
        let x = distanceFt * densityPerFt
        return squaredExp ? exp(-(x * x)) : exp(-x)
    }
}

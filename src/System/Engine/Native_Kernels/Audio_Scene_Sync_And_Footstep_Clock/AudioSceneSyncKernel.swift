// SPDX-License-Identifier: GPL-3.0-or-later
// AudioSceneSyncKernel.swift — Swift crafted audio gain constants & landing scaler

import Foundation

public enum AudioSceneSyncKernel {
    public static let abigayBarkYipGain: Double = 0.5125
    public static let pettingGainStdA: Double = 1.040
    public static let pettingGainAbigail: Double = 1.050

    public static func pettingGainForPoodle(_ id: UInt32) -> Double {
        if id == 4 { return pettingGainAbigail }
        if id == 1 || id == 2 || id == 3 || id == 5 { return pettingGainStdA }
        return 0.0
    }

    public static func landingGain(impactVzFps: Double) -> Double {
        min(1.0, max(0.22, abs(impactVzFps) / 18.0))
    }
}

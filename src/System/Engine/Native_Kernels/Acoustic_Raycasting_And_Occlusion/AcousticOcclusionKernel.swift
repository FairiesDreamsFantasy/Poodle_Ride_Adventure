// SPDX-License-Identifier: GPL-3.0-or-later
// AcousticOcclusionKernel.swift — Swift acoustic occlusion & native echo delay resolver

import Foundation

public enum AcousticOcclusionKernel {
    public static let speedOfSoundFPS: Double = 1125.328084

    public static func wallStcDB(material: UInt8) -> Double {
        switch material {
        case 0: return 0.0
        case 1: return 9.5
        case 2: return 12.0
        case 3: return 15.5
        case 4: return 24.0
        case 5: return 28.0
        default: return 12.0
        }
    }

    public static func nativeEchoDelaysMs(poodleId: UInt32) -> (Double, Double) {
        poodleId == 2 ? (120.0, 250.0) : (150.0, 300.0)
    }
}

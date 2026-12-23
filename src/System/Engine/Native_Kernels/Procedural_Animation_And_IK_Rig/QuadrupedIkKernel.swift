// SPDX-License-Identifier: GPL-3.0-or-later
// QuadrupedIkKernel.swift — Swift analytical 2-bone IK & Anninne-Amelia 45-deg tail stance

import Foundation

public enum QuadrupedIkKernel {
    public static let anninneTailStanceDeg: Double = 45.0

    public static func tailAngleDeg(poodleId: UInt32, phase01: Double, excitement01: Double) -> Double {
        let exc = min(1.0, max(0.0, excitement01))
        if poodleId == 2 {
            return anninneTailStanceDeg + 3.5 * exc * sin(2.0 * Double.pi * phase01)
        }
        return 52.0 + (6.0 + 8.0 * exc) * sin(2.0 * Double.pi * phase01)
    }

    public static func isCraftedGaitPermitted(poodleId: UInt32) -> Bool {
        poodleId != 90 && poodleId != 91
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct AlvitaEquinePose {
    public let shoulderYFt: Double
    public let headYFt: Double
    public let neckLiftFt: Double
    public let stridePhaseRad: Double
    public let coatManeContrastRatio: Double
    public let eyeCoatDeltaLuma: Double
    public let doorwayClearanceOk: Bool
}

public enum AlvitaEquineKernel {
    public static let shoulderHeightFt = 5.25
    public static let headHeightFt = 7.0
    public static let ponyColorRgb: UInt32 = 0xF48FB1
    public static let maneColorRgb: UInt32 = 0xFFFFFF
    public static let eyeColorRgb: UInt32 = 0x03A9F4

    private static func channelToLinear(_ ch: UInt8) -> Double {
        let c = Double(ch) / 255.0
        return c <= 0.04045 ? (c / 12.92) : pow((c + 0.055) / 1.055, 2.4)
    }

    public static func relativeLuminance(_ hexRgb: UInt32) -> Double {
        let r = channelToLinear(UInt8((hexRgb >> 16) & 0xFF))
        let g = channelToLinear(UInt8((hexRgb >> 8) & 0xFF))
        let b = channelToLinear(UInt8(hexRgb & 0xFF))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    public static func evalPose(
        gaitPhaseRad: Double,
        speedFps: Double,
        overheadClearanceFt: Double
    ) -> AlvitaEquinePose {
        let amp = min(0.22, max(0.0, speedFps) * 0.012)
        let bob = sin(gaitPhaseRad) * amp
        let shoulderY = shoulderHeightFt + bob
        let headY = headHeightFt + bob * 0.85

        let lPony = relativeLuminance(ponyColorRgb)
        let lMane = relativeLuminance(maneColorRgb)
        let lEye = relativeLuminance(eyeColorRgb)
        let hi = max(lPony, lMane)
        let lo = min(lPony, lMane)

        return AlvitaEquinePose(
            shoulderYFt: shoulderY,
            headYFt: headY,
            neckLiftFt: headY - shoulderY,
            stridePhaseRad: gaitPhaseRad,
            coatManeContrastRatio: (hi + 0.05) / (lo + 0.05),
            eyeCoatDeltaLuma: abs(lPony - lEye),
            doorwayClearanceOk: headY <= overheadClearanceFt
        )
    }

    public static func verifyConstants() -> Bool {
        return abs(shoulderHeightFt - 5.25) <= 1e-9
            && abs(headHeightFt - 7.0) <= 1e-9
            && ponyColorRgb == 0xF48FB1
            && maneColorRgb == 0xFFFFFF
            && eyeColorRgb == 0x03A9F4
    }
}

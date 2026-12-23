// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleTerrainSample {
    public let groundFrontYM: Double
    public let groundRearYM: Double
    public let wheelbaseM: Double
    public let poodleYM: Double
    public let riderLeanYM: Double
    public let riderLeanForwardRad: Double
    public let xOffsetFt: Double
    public let isSkyRampZone: Bool
}

public struct PoodleSpinePose {
    public let shoulderYM: Double
    public let hipYM: Double
    public let midSpineYM: Double
    public let bodyPitchRad: Double
    public let neckCompensationRad: Double
    public let headYM: Double
    public let limbExtensionFlM: Double
    public let limbExtensionRlM: Double
    public let onSkyRamp: Bool
}

public enum PoodleSpineSlopeIk {
    public static let skyRampWidthFt = 19.5

    public static func isInsideSkyRamp(xOffsetFt: Double) -> Bool {
        abs(xOffsetFt) <= 0.5 * skyRampWidthFt
    }

    public static func solvePose(_ s: PoodleTerrainSample, nominalLegLenM: Double = 0.42) -> PoodleSpinePose {
        let wb = max(0.25, s.wheelbaseM)
        let leg = max(0.18, nominalLegLenM)
        let pitch = min(0.68, max(-0.68, atan2(s.groundFrontYM - s.groundRearYM, wb)))
        let midGround = 0.5 * (s.groundFrontYM + s.groundRearYM)
        let leanSag = 0.06 * sin(max(0.0, s.riderLeanForwardRad))
        let shoulderY = s.groundFrontYM + leg - 0.5 * leanSag
        let hipY = s.groundRearYM + leg
        return PoodleSpinePose(
            shoulderYM: shoulderY,
            hipYM: hipY,
            midSpineYM: midGround + leg - leanSag,
            bodyPitchRad: pitch,
            neckCompensationRad: -pitch,
            headYM: s.poodleYM,
            limbExtensionFlM: max(0.10, shoulderY - s.groundFrontYM),
            limbExtensionRlM: max(0.10, hipY - s.groundRearYM),
            onSkyRamp: s.isSkyRampZone && isInsideSkyRamp(xOffsetFt: s.xOffsetFt)
        )
    }

    public static func evalBezierY(_ pose: PoodleSpinePose, s01: Double) -> Double {
        let s = min(1.0, max(0.0, s01))
        let u = 1.0 - s
        let ctrlY = 2.0 * pose.midSpineYM - 0.5 * (pose.hipYM + pose.shoulderYM)
        return u * u * pose.hipYM + 2.0 * u * s * ctrlY + s * s * pose.shoulderYM
    }
}

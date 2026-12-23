// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum ArcadeStaffGender: Int {
    case female = 0
    case male = 1
}

public struct ArcadeStaffSpec {
    public let variantId: Int
    public let name: String
    public let gender: ArcadeStaffGender
    public let heightFeet: Double
    public let isBabylonFree: Bool
    public let bobFreqRadPerMs: Double
    public let bobAmpPx: Double
    public let primaryHexRgb: UInt32
    public let accentHexRgb: UInt32
}

public struct ArcadeStaffRenderPose {
    public let variantId: Int
    public let verticalBobPx: Double
    public let scaledHeightPx: Double
    public let scaledWidthPx: Double
    public let patrolClearanceFt: Double
    public let fitsArcadeAlcove: Bool
    public let isBabylonFree: Bool
}

public enum ArcadeStaffPhysicsKernel {
    public static let roster: [ArcadeStaffSpec] = [
        ArcadeStaffSpec(variantId: 1, name: "Althea Rose", gender: .female, heightFeet: 6.2, isBabylonFree: true, bobFreqRadPerMs: 0.005, bobAmpPx: 3.0, primaryHexRgb: 0x4B0082, accentHexRgb: 0xFF0055),
        ArcadeStaffSpec(variantId: 2, name: "Zola Amelia", gender: .female, heightFeet: 7.5, isBabylonFree: true, bobFreqRadPerMs: 0.005, bobAmpPx: 2.5, primaryHexRgb: 0xFF8800, accentHexRgb: 0x00CCFF),
        ArcadeStaffSpec(variantId: 3, name: "Nesta Shoshana", gender: .female, heightFeet: 5.8, isBabylonFree: true, bobFreqRadPerMs: 0.005, bobAmpPx: 2.5, primaryHexRgb: 0x00A86B, accentHexRgb: 0xFF2244),
        ArcadeStaffSpec(variantId: 4, name: "Chandra Priya", gender: .female, heightFeet: 6.9, isBabylonFree: true, bobFreqRadPerMs: 0.0045, bobAmpPx: 2.4, primaryHexRgb: 0xB22222, accentHexRgb: 0xFFD700),
        ArcadeStaffSpec(variantId: 5, name: "Marcus Jah-B", gender: .male, heightFeet: 3.0, isBabylonFree: true, bobFreqRadPerMs: 0.006, bobAmpPx: 2.0, primaryHexRgb: 0x2E8B57, accentHexRgb: 0xFFD700),
        ArcadeStaffSpec(variantId: 6, name: "Kenzo Shinto", gender: .male, heightFeet: 5.5, isBabylonFree: true, bobFreqRadPerMs: 0.005, bobAmpPx: 2.2, primaryHexRgb: 0xFFFFFF, accentHexRgb: 0xD4AF37),
        ArcadeStaffSpec(variantId: 7, name: "Bhalendra Dev", gender: .male, heightFeet: 8.0, isBabylonFree: true, bobFreqRadPerMs: 0.004, bobAmpPx: 3.2, primaryHexRgb: 0xFF9933, accentHexRgb: 0xFFD700),
        ArcadeStaffSpec(variantId: 8, name: "Little Rahula", gender: .male, heightFeet: 2.0, isBabylonFree: true, bobFreqRadPerMs: 0.008, bobAmpPx: 1.5, primaryHexRgb: 0xA80000, accentHexRgb: 0xFFEA00)
    ]

    public static func getSpec(_ variantId: Int) -> ArcadeStaffSpec? {
        guard variantId >= 1 && variantId <= roster.count else { return nil }
        return roster[variantId - 1]
    }

    public static func evalPose(
        variantId: Int,
        scale: Double,
        timeMs: Double,
        alcoveHeightFt: Double
    ) -> ArcadeStaffRenderPose {
        guard let spec = getSpec(variantId) else {
            return ArcadeStaffRenderPose(
                variantId: 0,
                verticalBobPx: 0.0,
                scaledHeightPx: 0.0,
                scaledWidthPx: 0.0,
                patrolClearanceFt: 0.0,
                fitsArcadeAlcove: false,
                isBabylonFree: false
            )
        }
        let safeScale = max(0.1, scale)
        let phase = timeMs * spec.bobFreqRadPerMs
        let bob = spec.variantId == 8 ? cos(phase) * spec.bobAmpPx : sin(phase) * spec.bobAmpPx
        let scaledH = spec.heightFeet * 17.5 * safeScale
        let ratio = spec.variantId == 8 ? 0.37 : 0.25
        return ArcadeStaffRenderPose(
            variantId: spec.variantId,
            verticalBobPx: bob,
            scaledHeightPx: scaledH,
            scaledWidthPx: scaledH * ratio,
            patrolClearanceFt: max(1.5, spec.heightFeet * 0.45),
            fitsArcadeAlcove: (spec.heightFeet + 0.5) <= alcoveHeightFt,
            isBabylonFree: spec.isBabylonFree
        )
    }

    public static func verifyRosterIntegrity() -> Bool {
        return roster.allSatisfy { $0.isBabylonFree && $0.heightFeet >= 2.0 && $0.heightFeet <= 8.0 }
    }
}

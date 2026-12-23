// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum KitchenStaffRole: Int {
    case femaleCook = 0
    case generalStaff = 1
}

public struct KitchenStaffRenderState {
    public let idleBobPx: Double
    public let dressWidthPx: Double
    public let dressHeightPx: Double
    public let apronWidthPx: Double
    public let apronHeightPx: Double
    public let apronHexRgb: UInt32
    public let hasRastafarianHeadwrap: Bool
    public let isBabylonFree: Bool
    public let northWallPipeSafe: Bool
}

public enum KitchenStaffPhysicsKernel {
    public static let cookCount = 8

    public static func evalPose(
        role: KitchenStaffRole,
        scale: Double,
        timeMs: Double,
        distToDishwasherNorthWallFt: Double
    ) -> KitchenStaffRenderState {
        let s = max(0.1, scale)
        if role == .femaleCook {
            return KitchenStaffRenderState(
                idleBobPx: sin(timeMs * 0.005) * 2.0,
                dressWidthPx: 40.0 * s,
                dressHeightPx: 50.0 * s,
                apronWidthPx: 24.0 * s,
                apronHeightPx: 40.0 * s,
                apronHexRgb: 0x4B0082,
                hasRastafarianHeadwrap: true,
                isBabylonFree: true,
                northWallPipeSafe: distToDishwasherNorthWallFt >= 3.0
            )
        }
        return KitchenStaffRenderState(
            idleBobPx: cos(timeMs * 0.004) * 2.0,
            dressWidthPx: 30.0 * s,
            dressHeightPx: 45.0 * s,
            apronWidthPx: 0.0,
            apronHeightPx: 0.0,
            apronHexRgb: 0xFFFFFF,
            hasRastafarianHeadwrap: false,
            isBabylonFree: true,
            northWallPipeSafe: distToDishwasherNorthWallFt >= 3.0
        )
    }

    public static func verifyEightCooksCompliant() -> Bool {
        for i in 0..<cookCount {
            let st = evalPose(
                role: .femaleCook,
                scale: 1.0,
                timeMs: Double(i) * 125.0,
                distToDishwasherNorthWallFt: 4.5
            )
            if !st.isBabylonFree || !st.hasRastafarianHeadwrap || st.apronHexRgb != 0x4B0082 {
                return false
            }
        }
        return true
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PabloBoundsReport {
    public let totalHeightFt: Double
    public let maxBrimDiameterFt: Double
    public let totalVolumeFt3: Double
    public let centerOfMassYFt: Double
    public let fitsUnderLintel: Bool
}

public enum PabloBoundsKernel {
    public static let bodyHeightFt = 4.0
    public static let hatCenterYFt = 4.2
    public static let hatHeightFt = 0.5
    public static let hatBrimRadiusFt = 1.2
    public static let skinColorRgb: UInt32 = 0x8D5524

    public static func computeBounds(
        uniformScale: Double,
        lintelHeightFt: Double
    ) -> PabloBoundsReport {
        let s = max(0.1, uniformScale)
        let totalH = (hatCenterYFt + hatHeightFt * 0.5) * s
        let brimD = (hatBrimRadiusFt * 2.0) * s

        let r1 = 0.8 * s
        let r2 = 1.2 * s
        let hh = 0.5 * s
        let hatV = (Double.pi * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2)
        let bodyV = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * s * s * s

        return PabloBoundsReport(
            totalHeightFt: totalH,
            maxBrimDiameterFt: brimD,
            totalVolumeFt3: bodyV + hatV,
            centerOfMassYFt: 1.98 * s,
            fitsUnderLintel: totalH <= lintelHeightFt
        )
    }

    public static func verifyConstants() -> Bool {
        return abs(bodyHeightFt - 4.0) <= 1e-9
            && abs(hatBrimRadiusFt - 1.2) <= 1e-9
            && skinColorRgb == 0x8D5524
    }
}

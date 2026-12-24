// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleNoseStandard { case rejected, stdAWarmDry, stdCColdWet }
public enum PoodleNoseBreed { case unknown, abigay, anninneAmelia, dymond, abigail, olgaOlivia }

public struct PoodleNoseBrdfSample {
    public let standard: PoodleNoseStandard
    public let surfaceTempC: Double
    public let moistureFilmUm: Double
    public let smithGgxSpecular: Double
    public let warmAndDry: Bool
}

public enum PoodleNoseHygrometrySolver {
    public static func classify(_ id: PoodleNoseBreed) -> PoodleNoseStandard {
        switch id {
        case .abigay, .anninneAmelia, .dymond, .abigail: return .stdAWarmDry
        case .olgaOlivia: return .stdCColdWet
        case .unknown: return .rejected
        }
    }

    public static func evaluate(id: PoodleNoseBreed, ndl: Double, ndv: Double, ndh: Double, hum: Double) -> PoodleNoseBrdfSample {
        let stdMode = classify(id)
        guard stdMode != .rejected else {
            return PoodleNoseBrdfSample(standard: .rejected, surfaceTempC: 0, moistureFilmUm: 0, smithGgxSpecular: 0, warmAndDry: false)
        }
        let dry = (stdMode == .stdAWarmDry)
        let rough = dry ? 0.140 : 0.032
        let h = min(max(ndh, 0), 1), v = min(max(ndv, 1e-3), 1), l = min(max(ndl, 1e-4), 1)
        let a2 = rough * rough * rough * rough
        let denom = (h * h) * (a2 - 1.0) + 1.0
        let ndf = a2 / (Double.pi * denom * denom + 1e-12)
        let k = ((rough + 1.0) * (rough + 1.0)) / 8.0
        let geom = (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k))
        let f0 = dry ? 0.048 : pow((1.333 - 1.0) / 2.333, 2.0)
        let fres = f0 + (1.0 - f0) * pow(1.0 - h, 5.0)
        let spec = (ndf * geom * fres) / (4.0 * v * max(l, 1e-3) + 1e-6)
        return PoodleNoseBrdfSample(
            standard: stdMode,
            surfaceTempC: dry ? 36.8 - 0.15 * hum : 26.4 - 1.8 * (1.0 - hum),
            moistureFilmUm: dry ? 0.0 : 14.0 + 18.0 * hum,
            smithGgxSpecular: spec,
            warmAndDry: dry
        )
    }
}

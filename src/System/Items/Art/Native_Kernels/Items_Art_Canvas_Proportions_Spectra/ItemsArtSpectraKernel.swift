// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_itm_artConstPrimary: Double = 1.6180339
public let pra_itm_artConstDenominator: Double = 3.5
public let pra_itm_artConstMarginBias: Double = 6.0

public struct PraItmArtMetrics {
    public let primaryScore: Double
    public let dampedResponse: Double
    public let normalizedMargin: Double
    public let signatureHash: UInt32
    public let compliant: Bool
}

private func fnvStep(_ hIn: UInt32, _ v: UInt32) -> UInt32 {
    var h = (hIn ^ (v & 0xFF)) &* 16777619
    h = (h ^ ((v >> 8) & 0xFF)) &* 16777619
    return h
}

public func pra_itm_artEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraItmArtMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_itm_artConstDenominator > 1e-9 ? pra_itm_artConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_itm_artConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_itm_artConstMarginBias) / (abs(pra_itm_artConstPrimary) + abs(pra_itm_artConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraItmArtMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_itm_artVerifyInvariants() -> Bool {
    let m = pra_itm_artEvaluate(pra_itm_artConstPrimary, pra_itm_artConstDenominator, pra_itm_artConstMarginBias)
    return m.compliant && m.signatureHash != 0
}

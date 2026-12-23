// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_aic_bblConstPrimary: Double = 19.5
public let pra_aic_bblConstDenominator: Double = 4.0
public let pra_aic_bblConstMarginBias: Double = 1.0

public struct PraAicBblMetrics {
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

public func pra_aic_bblEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraAicBblMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_aic_bblConstDenominator > 1e-9 ? pra_aic_bblConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_aic_bblConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_aic_bblConstMarginBias) / (abs(pra_aic_bblConstPrimary) + abs(pra_aic_bblConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraAicBblMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_aic_bblVerifyInvariants() -> Bool {
    let m = pra_aic_bblEvaluate(pra_aic_bblConstPrimary, pra_aic_bblConstDenominator, pra_aic_bblConstMarginBias)
    return m.compliant && m.signatureHash != 0
}

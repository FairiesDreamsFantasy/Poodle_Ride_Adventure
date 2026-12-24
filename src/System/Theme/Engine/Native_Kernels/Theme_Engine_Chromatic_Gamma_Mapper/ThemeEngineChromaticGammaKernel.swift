// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_thm_gamConstPrimary: Double = 2.2
public let pra_thm_gamConstDenominator: Double = 1.1
public let pra_thm_gamConstMarginBias: Double = 0.055

public struct PraThmGamMetrics {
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

public func pra_thm_gamEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraThmGamMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_thm_gamConstDenominator > 1e-9 ? pra_thm_gamConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_thm_gamConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_thm_gamConstMarginBias) / (abs(pra_thm_gamConstPrimary) + abs(pra_thm_gamConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraThmGamMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_thm_gamVerifyInvariants() -> Bool {
    let m = pra_thm_gamEvaluate(pra_thm_gamConstPrimary, pra_thm_gamConstDenominator, pra_thm_gamConstMarginBias)
    return m.compliant && m.signatureHash != 0
}

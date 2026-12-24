// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_utl_osdConstPrimary: Double = 3.0
public let pra_utl_osdConstDenominator: Double = 2.0
public let pra_utl_osdConstMarginBias: Double = 1.0

public struct PraUtlOsdMetrics {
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

public func pra_utl_osdEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraUtlOsdMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_utl_osdConstDenominator > 1e-9 ? pra_utl_osdConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_utl_osdConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_utl_osdConstMarginBias) / (abs(pra_utl_osdConstPrimary) + abs(pra_utl_osdConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraUtlOsdMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_utl_osdVerifyInvariants() -> Bool {
    let m = pra_utl_osdEvaluate(pra_utl_osdConstPrimary, pra_utl_osdConstDenominator, pra_utl_osdConstMarginBias)
    return m.compliant && m.signatureHash != 0
}

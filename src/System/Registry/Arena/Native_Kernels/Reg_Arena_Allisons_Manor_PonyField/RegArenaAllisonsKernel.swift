// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_reg_ar_alnConstPrimary: Double = 20000.0
public let pra_reg_ar_alnConstDenominator: Double = 10000.0
public let pra_reg_ar_alnConstMarginBias: Double = 1000.0

public struct PraRegArAlnMetrics {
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

public func pra_reg_ar_alnEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraRegArAlnMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_reg_ar_alnConstDenominator > 1e-9 ? pra_reg_ar_alnConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_reg_ar_alnConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_reg_ar_alnConstMarginBias) / (abs(pra_reg_ar_alnConstPrimary) + abs(pra_reg_ar_alnConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraRegArAlnMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_reg_ar_alnVerifyInvariants() -> Bool {
    let m = pra_reg_ar_alnEvaluate(20000.0, 10000.0, 1000.0)
    return m.compliant && m.signatureHash != 0
}

// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_reg_wld_bioConstPrimary: Double = 4.0
public let pra_reg_wld_bioConstDenominator: Double = 2.0
public let pra_reg_wld_bioConstMarginBias: Double = 1.0

public struct PraRegWldBioMetrics {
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

public func pra_reg_wld_bioEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraRegWldBioMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_reg_wld_bioConstDenominator > 1e-9 ? pra_reg_wld_bioConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_reg_wld_bioConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_reg_wld_bioConstMarginBias) / (abs(pra_reg_wld_bioConstPrimary) + abs(pra_reg_wld_bioConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraRegWldBioMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_reg_wld_bioVerifyInvariants() -> Bool {
    let m = pra_reg_wld_bioEvaluate(4.0, 2.0, 1.0)
    return m.compliant && m.signatureHash != 0
}

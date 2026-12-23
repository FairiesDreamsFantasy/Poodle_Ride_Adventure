// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PuzzleRhythmClass: UInt8 {
    case unknown = 0
    case stdAGallop400Ms = 1
    case stdAAGallop300Ms = 2
    case nyhabinghiSlow = 3
}

public enum CspRelation: UInt8 {
    case notEqual = 0
    case lessThan = 1
    case adjacent = 2
}

public struct CspEdge {
    public var varA: Int
    public var varB: Int
    public var relation: CspRelation
}

public struct CspResult {
    public var solvable: Bool
    public var iterations: UInt32
    public var prunedValues: UInt32
    public var assignment: [Int]
}

public struct SwitchEvaluation {
    public var complete: Bool
    public var remainingSwitches: UInt32
    public var progressRatio: Double
}

public struct PuzzleConstraintSolver {
    public let varCount: Int
    private var domains: [UInt16]
    private var edges: [CspEdge] = []

    public init(varCount: Int, initialDomain: UInt16) {
        self.varCount = max(0, min(16, varCount))
        self.domains = Array(repeating: initialDomain, count: self.varCount)
    }

    @discardableResult
    public mutating func addEdge(_ varA: Int, _ varB: Int, _ relation: CspRelation) -> Bool {
        guard varA >= 0, varA < varCount, varB >= 0, varB < varCount, varA != varB else { return false }
        edges.append(CspEdge(varA: varA, varB: varB, relation: relation))
        return true
    }

    private static func relOk(_ a: Int, _ b: Int, _ rel: CspRelation) -> Bool {
        switch rel {
        case .notEqual: return a != b
        case .lessThan: return a < b
        case .adjacent: return abs(a - b) == 1
        }
    }

    private static func revise(_ domA: inout UInt16, _ domB: UInt16, _ rel: CspRelation, reversed: Bool, pruned: inout UInt32) -> Bool {
        let orig = domA
        var kept: UInt16 = 0
        for va in 0..<16 {
            if ((orig >> UInt16(va)) & 1) == 0 { continue }
            var ok = false
            for vb in 0..<16 {
                if ((domB >> UInt16(vb)) & 1) == 0 { continue }
                if reversed ? relOk(vb, va, rel) : relOk(va, vb, rel) {
                    ok = true
                    break
                }
            }
            if ok { kept |= (UInt16(1) << UInt16(va)) } else { pruned += 1 }
        }
        domA = kept
        return kept != orig
    }

    private func runAc3(_ doms: inout [UInt16], iterations: inout UInt32, pruned: inout UInt32) -> Bool {
        var changed = true
        while changed && iterations < 256 {
            changed = false
            iterations += 1
            for e in edges {
                let bVal = doms[e.varB]
                if Self.revise(&doms[e.varA], bVal, e.relation, reversed: false, pruned: &pruned) {
                    changed = true
                    if doms[e.varA] == 0 { return false }
                }
                let aVal = doms[e.varA]
                if Self.revise(&doms[e.varB], aVal, e.relation, reversed: true, pruned: &pruned) {
                    changed = true
                    if doms[e.varB] == 0 { return false }
                }
            }
        }
        return true
    }

    private func backtrack(_ domsIn: [UInt16], assignment: inout [Int], iterations: inout UInt32, pruned: inout UInt32, depth: Int) -> Bool {
        if depth > 16 { return false }
        var doms = domsIn
        guard runAc3(&doms, iterations: &iterations, pruned: &pruned) else { return false }

        var bestVar = -1
        var bestSz = 99
        for i in 0..<varCount {
            let sz = doms[i].nonzeroBitCount
            if sz == 0 { return false }
            if sz > 1 && sz < bestSz {
                bestSz = sz
                bestVar = i
            }
        }
        if bestVar < 0 {
            for i in 0..<varCount { assignment[i] = doms[i].trailingZeroBitCount }
            return true
        }
        let d = doms[bestVar]
        for v in 0..<16 {
            if ((d >> UInt16(v)) & 1) == 0 { continue }
            var branch = doms
            branch[bestVar] = UInt16(1) << UInt16(v)
            if backtrack(branch, assignment: &assignment, iterations: &iterations, pruned: &pruned, depth: depth + 1) {
                return true
            }
        }
        return false
    }

    public func solve() -> CspResult {
        var assignment = Array(repeating: -1, count: varCount)
        var iters: UInt32 = 0
        var pruned: UInt32 = 0
        let ok = varCount > 0 && backtrack(domains, assignment: &assignment, iterations: &iters, pruned: &pruned, depth: 0)
        return CspResult(solvable: ok, iterations: iters, prunedValues: pruned, assignment: assignment)
    }

    public static func gridTransformD4(_ mask: UInt16, op: UInt8) -> UInt16 {
        var out: UInt16 = 0
        let mode = op & 7
        for r in 0..<4 {
            for c in 0..<4 {
                if ((mask >> UInt16(r * 4 + c)) & 1) == 0 { continue }
                let (nr, nc): (Int, Int)
                switch mode {
                case 0: (nr, nc) = (r, c)
                case 1: (nr, nc) = (c, 3 - r)
                case 2: (nr, nc) = (3 - r, 3 - c)
                case 3: (nr, nc) = (3 - c, r)
                case 4: (nr, nc) = (r, 3 - c)
                case 5: (nr, nc) = (3 - r, c)
                case 6: (nr, nc) = (c, r)
                default: (nr, nc) = (3 - c, 3 - r)
                }
                out |= UInt16(1) << UInt16(nr * 4 + nc)
            }
        }
        return out
    }

    public static func gridCanonicalD4(_ mask: UInt16) -> UInt16 {
        var best: UInt16 = 0xFFFF
        for op: UInt8 in 0..<8 { best = min(best, gridTransformD4(mask, op: op)) }
        return best
    }

    public static func classifyRhythm(_ intervalsMs: [Double], tolRatio: Double = 0.15) -> PuzzleRhythmClass {
        guard intervalsMs.count >= 3 else { return .unknown }
        let tol = (tolRatio.isFinite && tolRatio > 0.0 && tolRatio < 0.5) ? tolRatio : 0.15
        var sum = 0.0
        for ms in intervalsMs {
            guard ms.isFinite, ms > 0.0 else { return .unknown }
            sum += ms
        }
        let avg = sum / Double(intervalsMs.count)
        if abs(avg - 400.0) <= 400.0 * tol { return .stdAGallop400Ms }
        if abs(avg - 300.0) <= 300.0 * tol { return .stdAAGallop300Ms }
        if avg >= 550.0 && avg <= 1250.0 { return .nyhabinghiSlow }
        return .unknown
    }

    public static func evaluateSwitches(currentMask: UInt64, targetMask: UInt64) -> SwitchEvaluation {
        let total = UInt32(targetMask.nonzeroBitCount)
        if total == 0 { return SwitchEvaluation(complete: true, remainingSwitches: 0, progressRatio: 1.0) }
        let done = UInt32((currentMask & targetMask).nonzeroBitCount)
        let rem = total - done
        return SwitchEvaluation(complete: rem == 0, remainingSwitches: rem, progressRatio: Double(done) / Double(total))
    }
}

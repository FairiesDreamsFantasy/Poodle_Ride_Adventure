// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (Swift)

import Foundation

public enum CurveKind: UInt8 {
    case linear = 0
    case polynomial = 1
    case logistic = 2
    case exponential = 3
    case bell = 4
}

@inline(__always)
public func clamp01(_ x: Double) -> Double {
    min(1.0, max(0.0, x))
}

public struct ResponseCurve {
    public let kind: CurveKind
    public let slope: Double
    public let exponent: Double
    public let shiftX: Double
    public let shiftY: Double
    public let invert: Bool

    public func evaluate(_ normX: Double) -> Double {
        let x = clamp01(normX)
        let raw: Double
        switch kind {
        case .linear:
            raw = slope * (x - shiftX) + shiftY
        case .polynomial:
            let base = max(0.0, x - shiftX)
            let expK = exponent > 0.0 ? exponent : 1.0
            raw = slope * pow(base, expK) + shiftY
        case .logistic:
            let k = abs(slope) > 1e-6 ? slope : 8.0
            let arg = -k * (x - shiftX)
            if arg > 40.0 {
                raw = 0.0
            } else if arg < -40.0 {
                raw = 1.0
            } else {
                raw = (1.0 / (1.0 + exp(arg))) + shiftY
            }
        case .exponential:
            let rate = slope > 0.0 ? slope : 2.0
            raw = exp(-rate * max(0.0, x - shiftX)) + shiftY
        case .bell:
            let sigma = slope > 1e-4 ? slope : 0.2
            let d = (x - shiftX) / sigma
            raw = exp(-0.5 * d * d) + shiftY
        }
        let clamped = clamp01(raw)
        return invert ? (1.0 - clamped) : clamped
    }
}

public struct Consideration {
    public let blackboardKey: Int
    public let minInput: Double
    public let maxInput: Double
    public let weight: Double
    public let curve: ResponseCurve
}

public struct UtilityAction {
    public let actionId: UInt32
    public let basePriority: Double
    public let hysteresisBonus: Double
    public let considerations: [Consideration]
}

public final class Blackboard {
    private var values: [Double] = Array(repeating: 0.0, count: 64)
    private var present: [Bool] = Array(repeating: false, count: 64)
    public var activeActionId: UInt32 = 0
    public var tick: UInt64 = 0

    public func set(key: Int, value: Double) {
        guard key >= 0 && key < 64 else { return }
        values[key] = value
        present[key] = true
    }

    public func get(key: Int, fallback: Double = 0.0) -> Double {
        guard key >= 0 && key < 64 && present[key] else { return fallback }
        return values[key]
    }
}

public struct DecisionResult {
    public let chosenActionId: UInt32
    public let chosenScore: Double
    public let runnerUpScore: Double
    public let confidenceMargin: Double
    public let switched: Bool
}

public struct UtilityArbiter {
    public static func compensate(_ rawProduct: Double, count: Int) -> Double {
        let s = clamp01(rawProduct)
        guard count > 1 else { return s }
        let modFactor = 1.0 - (1.0 / Double(count))
        return clamp01(s + ((1.0 - s) * modFactor * s))
    }

    public func scoreAction(_ action: UtilityAction, blackboard bb: Blackboard) -> Double {
        if action.considerations.isEmpty {
            return clamp01(action.basePriority)
        }
        var prod = 1.0
        for c in action.considerations {
            let raw = bb.get(key: c.blackboardKey, fallback: c.minInput)
            let span = c.maxInput - c.minInput
            let norm = abs(span) > 1e-9 ? ((raw - c.minInput) / span) : 0.0
            let sc = c.curve.evaluate(norm)
            let w = c.weight > 0.0 ? c.weight : 1.0
            prod *= pow(clamp01(sc), w)
            if prod <= 1e-9 { return 0.0 }
        }
        var total = Self.compensate(prod, count: action.considerations.count)
            * (action.basePriority > 0.0 ? action.basePriority : 1.0)
        if bb.activeActionId == action.actionId && action.hysteresisBonus > 0.0 {
            total += action.hysteresisBonus
        }
        return total
    }

    public func selectAction(_ actions: [UtilityAction], blackboard bb: Blackboard) -> DecisionResult {
        var best = -1.0
        var second = -1.0
        var bestId: UInt32 = 0

        for act in actions {
            let sc = scoreAction(act, blackboard: bb)
            if sc > best {
                second = best
                best = sc
                bestId = act.actionId
            } else if sc > second {
                second = sc
            }
        }
        let chosen = max(0.0, best)
        let runner = max(0.0, second)
        let switched = bb.activeActionId != bestId
        bb.activeActionId = bestId
        bb.tick += 1
        return DecisionResult(
            chosenActionId: bestId,
            chosenScore: chosen,
            runnerUpScore: runner,
            confidenceMargin: chosen - runner,
            switched: switched
        )
    }
}

public final class MarkovPredictor {
    private let states: Int
    private var matrix: [[Double]]
    public private(set) var distribution: [Double]

    public init(stateCount: Int = 8) {
        let n = max(1, stateCount)
        self.states = n
        self.matrix = (0..<n).map { i in (0..<n).map { j in i == j ? 1.0 : 0.0 } }
        self.distribution = Array(repeating: 1.0 / Double(n), count: n)
    }

    public func setRow(_ row: Int, probabilities probs: [Double]) {
        guard row >= 0 && row < states && probs.count >= states else { return }
        var sum = 0.0
        for j in 0..<states {
            let p = max(0.0, probs[j])
            matrix[row][j] = p
            sum += p
        }
        if sum > 1e-12 {
            for j in 0..<states { matrix[row][j] /= sum }
        } else {
            matrix[row][row] = 1.0
        }
    }

    public func step(_ steps: Int = 1) {
        var next = Array(repeating: 0.0, count: states)
        for _ in 0..<steps {
            var norm = 0.0
            for j in 0..<states {
                var acc = 0.0
                for i in 0..<states { acc += distribution[i] * matrix[i][j] }
                next[j] = acc
                norm += acc
            }
            if norm > 1e-12 {
                for j in 0..<states { distribution[j] = next[j] / norm }
            }
        }
    }

    public func argmax() -> Int {
        var best = 0
        for i in 1..<states where distribution[i] > distribution[best] {
            best = i
        }
        return best
    }
}

public final class BayesianBeliefTracker {
    public private(set) var posterior: [Double]
    private let epsilon: Double

    public init(hypothesisCount: Int, laplaceEpsilon: Double = 1e-6) {
        let n = max(1, hypothesisCount)
        self.posterior = Array(repeating: 1.0 / Double(n), count: n)
        self.epsilon = laplaceEpsilon > 0.0 ? laplaceEpsilon : 1e-6
    }

    @discardableResult
    public func update(likelihoods: [Double]) -> Bool {
        guard likelihoods.count >= posterior.count else { return false }
        var denom = 0.0
        var unnorm = Array(repeating: 0.0, count: posterior.count)
        for i in 0..<posterior.count {
            unnorm[i] = posterior[i] * (max(0.0, likelihoods[i]) + epsilon)
            denom += unnorm[i]
        }
        guard denom > 1e-18 else { return false }
        for i in 0..<posterior.count { posterior[i] = unnorm[i] / denom }
        return true
    }

    public func entropyBits() -> Double {
        posterior.reduce(0.0) { acc, p in
            p > 1e-15 ? acc - p * log2(p) : acc
        }
    }
}

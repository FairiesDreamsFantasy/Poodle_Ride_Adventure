// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (Swift)

import Foundation

public enum LightingMode: UInt8 { case day = 0, evening, night, darkRoom }
public enum RenderStage: UInt8 { case worldBase = 0, ambientShading, selfLitActors }

public struct RgbGain {
    public let r: Double
    public let g: Double
    public let b: Double
}

public struct CompositorPassPlan {
    public let stageOrder: [RenderStage]
    public let worldAmbientAlpha: Double
    public let characterBrightness: Double
    public let characterAmbientTint: Double
    public let worldTint: RgbGain
    public let blueLightFilter: RgbGain
    public let pixelBlockSize: Int
    public let scanlineAlpha: Double
    public let nightWellnessActive: Bool
}

public enum SelfLitCompositorPlanner {
    public static let selfLitBrightness: Double = 1.0

    public static func isWellnessHour(_ hour24: Int) -> Bool {
        let h = ((hour24 % 24) + 24) % 24
        return h >= 16 || h <= 3
    }

    public static func blueLightGains(hour24: Int, wellnessEnabled: Bool = true) -> RgbGain {
        (wellnessEnabled && isWellnessHour(hour24)) ? RgbGain(r: 1.0, g: 0.92, b: 0.74) : RgbGain(r: 1.0, g: 1.0, b: 1.0)
    }

    public static func buildPlan(mode: LightingMode, hour24: Int, wellnessEnabled: Bool = true, retroMode: Bool = false, dpr: Double = 1.0) -> CompositorPassPlan {
        let (alpha, tint): (Double, RgbGain)
        switch mode {
        case .day:      (alpha, tint) = (0.0,  RgbGain(r: 1.00, g: 1.00, b: 1.00))
        case .evening:  (alpha, tint) = (0.24, RgbGain(r: 1.00, g: 0.86, b: 0.74))
        case .night:    (alpha, tint) = (0.56, RgbGain(r: 0.62, g: 0.68, b: 0.84))
        case .darkRoom: (alpha, tint) = (0.72, RgbGain(r: 0.55, g: 0.56, b: 0.64))
        }
        let safeDpr = max(1.0, dpr)
        let blk = retroMode ? max(2, Int(round(2.0 * safeDpr))) : 1
        let scan = retroMode ? 0.09 : 0.0
        return CompositorPassPlan(
            stageOrder: [.worldBase, .ambientShading, .selfLitActors],
            worldAmbientAlpha: alpha,
            characterBrightness: selfLitBrightness,
            characterAmbientTint: 0.0,
            worldTint: tint,
            blueLightFilter: blueLightGains(hour24: hour24, wellnessEnabled: wellnessEnabled),
            pixelBlockSize: blk,
            scanlineAlpha: scan,
            nightWellnessActive: wellnessEnabled && isWellnessHour(hour24)
        )
    }

    public static func verifySelfLitInvariant(_ plan: CompositorPassPlan) -> Bool {
        plan.stageOrder == [.worldBase, .ambientShading, .selfLitActors]
            && abs(plan.characterBrightness - selfLitBrightness) <= 1e-6
            && abs(plan.characterAmbientTint) <= 1e-6
    }
}

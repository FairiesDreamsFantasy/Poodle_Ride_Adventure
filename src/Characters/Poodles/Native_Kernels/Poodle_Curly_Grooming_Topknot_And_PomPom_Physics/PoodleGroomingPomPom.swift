// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleCoatStyle: Int {
    case classicContinental = 0, longWavyAnninne, teddyCurl, slenderMarigold
}

public struct PoodlePomPomSpec {
    public let restRadiusCm: Double
    public let curlFrequencyHz: Double
    public let waveAmplitudeCm: Double
    public let springKNPerM: Double
    public let dampingRatio: Double
    public let restVolumeCm3: Double
}

public struct PoodleSquashDeformation {
    public let scaleX: Double
    public let scaleY: Double
    public let scaleZ: Double
    public let volumeCm3: Double
    public let volumeErrorRel: Double
}

public enum PoodleGroomingPomPom {
    public static func getSpec(style: PoodleCoatStyle, baseRadiusCm: Double) -> PoodlePomPomSpec {
        let r = min(28.0, max(1.5, baseRadiusCm))
        let v = (4.0 / 3.0) * Double.pi * r * r * r
        switch style {
        case .longWavyAnninne: return PoodlePomPomSpec(restRadiusCm: r, curlFrequencyHz: 2.4, waveAmplitudeCm: 1.65, springKNPerM: 42.0, dampingRatio: 0.28, restVolumeCm3: v)
        case .teddyCurl: return PoodlePomPomSpec(restRadiusCm: r, curlFrequencyHz: 5.6, waveAmplitudeCm: 0.95, springKNPerM: 68.0, dampingRatio: 0.36, restVolumeCm3: v)
        case .slenderMarigold: return PoodlePomPomSpec(restRadiusCm: r, curlFrequencyHz: 4.2, waveAmplitudeCm: 0.78, springKNPerM: 60.0, dampingRatio: 0.32, restVolumeCm3: v)
        case .classicContinental: return PoodlePomPomSpec(restRadiusCm: r, curlFrequencyHz: 6.0, waveAmplitudeCm: 1.10, springKNPerM: 74.0, dampingRatio: 0.38, restVolumeCm3: v)
        }
    }

    public static func conserveVolume(restRadiusCm: Double, verticalSquash: Double) -> PoodleSquashDeformation {
        let r = min(28.0, max(1.5, restRadiusCm))
        let sy = min(1.45, max(0.55, verticalSquash))
        let lat = 1.0 / sqrt(sy)
        let vRest = (4.0 / 3.0) * Double.pi * r * r * r
        let vDef = (4.0 / 3.0) * Double.pi * (r * lat) * (r * sy) * (r * lat)
        return PoodleSquashDeformation(scaleX: lat, scaleY: sy, scaleZ: lat, volumeCm3: vDef, volumeErrorRel: abs(vDef - vRest) / vRest)
    }
}

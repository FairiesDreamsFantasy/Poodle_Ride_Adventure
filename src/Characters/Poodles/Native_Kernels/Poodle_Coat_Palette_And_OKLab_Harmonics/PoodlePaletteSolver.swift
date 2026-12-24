// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleRgb { public let r: Double; public let g: Double; public let b: Double }
public struct PoodleOklab { public let l: Double; public let a: Double; public let b: Double }

public enum PoodlePaletteSolver {
    public static func srgbToLinear(_ c: Double) -> Double {
        let x = min(max(c, 0.0), 1.0)
        return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4)
    }

    public static func toOklab(_ srgb: PoodleRgb) -> PoodleOklab {
        let r = srgbToLinear(srgb.r), g = srgbToLinear(srgb.g), b = srgbToLinear(srgb.b)
        let l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
        let m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
        let s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
        return PoodleOklab(
            l: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
        )
    }

    public static func isNightWellnessHour(_ hour24: Int) -> Bool {
        let h = ((hour24 % 24) + 24) % 24
        return h >= 16 || h < 3
    }
}

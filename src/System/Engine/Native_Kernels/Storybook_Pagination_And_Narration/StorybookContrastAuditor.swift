// SPDX-License-Identifier: GPL-3.0-or-later
// StorybookContrastAuditor.swift — Swift WCAG 2.1 contrast & Night Mode verifier

import Foundation

public enum StorybookContrastAuditor {
    public static func srgbToLinear(_ ch: UInt8) -> Double {
        let s = Double(ch) / 255.0
        return s <= 0.04045 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4)
    }

    public static func relativeLuminance(r: UInt8, g: UInt8, b: UInt8) -> Double {
        0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
    }

    public static func contrastRatio(bg: (UInt8, UInt8, UInt8), fg: (UInt8, UInt8, UInt8)) -> Double {
        let l1 = relativeLuminance(r: bg.0, g: bg.1, b: bg.2)
        let l2 = relativeLuminance(r: fg.0, g: fg.1, b: fg.2)
        return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
    }
}

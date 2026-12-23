// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleCompassOctant: Int {
    case n = 0, ne, e, se, s, sw, w, nw
}

public final class PoodleCedellaJoystick {
    public static let rotDegPerSec = 180.0
    public static let octantDeg = 45.0

    public private(set) var posX: Double
    public private(set) var posY: Double
    public private(set) var headingDeg: Double
    public private(set) var lastAnnouncedOctant: PoodleCompassOctant

    public init(x: Double = 0, y: Double = 0, headingDeg: Double = 0) {
        self.posX = x
        self.posY = y
        let w = PoodleCedellaJoystick.wrapDeg(headingDeg)
        self.headingDeg = w
        self.lastAnnouncedOctant = PoodleCedellaJoystick.octantOf(w)
    }

    public static func wrapDeg(_ deg: Double) -> Double {
        let w = deg.truncatingRemainder(dividingBy: 360.0)
        return w < 0 ? w + 360.0 : w
    }

    public static func octantOf(_ deg: Double) -> PoodleCompassOctant {
        let idx = Int(floor(wrapDeg(deg + 22.5) / octantDeg)) & 7
        return PoodleCompassOctant(rawValue: idx) ?? .n
    }

    public func stepNumpad(digitsMask: UInt8, speedUps: Double, dtS: Double) -> (octantCrossed: Bool, bypassedGridSnap: Bool) {
        guard dtS > 0 else { return (false, true) }
        let dt = min(0.1, dtS)
        let rot = ((digitsMask & (1 << 4)) != 0 ? -1.0 : 0.0) + ((digitsMask & (1 << 6)) != 0 ? 1.0 : 0.0)
        headingDeg = PoodleCedellaJoystick.wrapDeg(headingDeg + rot * Self.rotDegPerSec * dt)
        let oct = PoodleCedellaJoystick.octantOf(headingDeg)
        let crossed = oct != lastAnnouncedOctant
        lastAnnouncedOctant = oct

        var fwd = ((digitsMask & (1 << 8)) != 0 ? 1.0 : 0.0) - ((digitsMask & (1 << 2)) != 0 ? 1.0 : 0.0)
        var strafe = 0.0
        let d = 0.7071067811865475
        if (digitsMask & (1 << 7)) != 0 { fwd += d; strafe -= d }
        if (digitsMask & (1 << 9)) != 0 { fwd += d; strafe += d }
        if (digitsMask & (1 << 1)) != 0 { fwd -= d; strafe -= d }
        if (digitsMask & (1 << 3)) != 0 { fwd -= d; strafe += d }
        let mag = hypot(fwd, strafe)
        if mag > 1.0 { fwd /= mag; strafe /= mag }
        let rad = headingDeg * (.pi / 180.0)
        posX += (fwd * sin(rad) + strafe * cos(rad)) * speedUps * dt
        posY += (fwd * cos(rad) - strafe * sin(rad)) * speedUps * dt
        return (crossed, true)
    }
}

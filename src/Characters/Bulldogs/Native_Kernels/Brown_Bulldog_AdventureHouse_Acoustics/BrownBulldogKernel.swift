// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let praBldHeightInches: Double = 15.0
public let praBldTeaRoomCorridorYFt: Double = 200.0
public let praBldDoorThresholdMinFt: Double = 30.0
public let praBldDoorThresholdMaxFt: Double = 40.0

public struct PraBldNpcAcousticProfile {
    public let shoulderHeightFt: Double
    public let chestBarkF0Hz: Double
    public let throatFormantHz: Double
    public let noseMoistureWet01: Double
    public let noseSpecularGlint: Double
    public let teaRoomY200PathClear: Bool
    public let separateFromPoodleBow: Bool
}

public func praBldBrownEvalNpc(
    npcYFt: Double,
    excitation01: Double,
    roomAbsorptionAlpha: Double
) -> PraBldNpcAcousticProfile {
    let exc = min(1.0, max(0.0, excitation01))
    let alpha = min(0.98, max(0.05, roomAbsorptionAlpha))

    return PraBldNpcAcousticProfile(
        shoulderHeightFt: praBldHeightInches / 12.0,
        chestBarkF0Hz: 320.0 + exc * 45.0,
        throatFormantHz: 640.0 + exc * 90.0,
        noseMoistureWet01: 0.88,
        noseSpecularGlint: 0.82 * (1.0 - alpha * 0.15),
        teaRoomY200PathClear: abs(npcYFt - praBldTeaRoomCorridorYFt) >= 18.0,
        separateFromPoodleBow: true
    )
}

public func praBldBrownVerifyInvariants() -> Bool {
    let sample = praBldBrownEvalNpc(npcYFt: 150.0, excitation01: 0.5, roomAbsorptionAlpha: 0.25)
    return abs(praBldHeightInches - 15.0) <= 1e-9
        && sample.separateFromPoodleBow
        && sample.teaRoomY200PathClear
        && sample.noseMoistureWet01 >= 0.8
}

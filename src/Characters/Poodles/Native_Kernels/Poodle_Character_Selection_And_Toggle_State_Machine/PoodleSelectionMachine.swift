// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleMountId: Int {
    case abigay = 0, anninneAmelia, dymond, abigail, classicWhite, classicSmall, classicYellow, olgaOlivia
}

public enum PoodleBarkSetting: Int {
    case bow = 0, classicA, classicAA, babylonNoise
}

public enum PoodleZoneScreen: Int {
    case playArea = 0, selectionMenu, storybookDecision, storybookCourse, wandasWarpHouse, inventory
}

public final class PoodleSelectionMachine {
    public private(set) var activePoodle: PoodleMountId
    public private(set) var savedPriorPoodle: PoodleMountId
    public private(set) var hasSavedPrior: Bool = false
    public private(set) var zone: PoodleZoneScreen = .playArea
    public private(set) var userPrefersClassicBark: Bool = false
    public private(set) var focusedCardIndex: Int
    public let cardCount: Int = 8

    public init(initial: PoodleMountId = .abigay) {
        self.activePoodle = initial
        self.savedPriorPoodle = initial
        self.focusedCardIndex = initial.rawValue
    }

    public func resolveBark() -> PoodleBarkSetting {
        switch activePoodle {
        case .olgaOlivia: return .babylonNoise
        case .classicWhite, .classicSmall: return .classicA
        case .classicYellow: return .classicAA
        case .dymond: return userPrefersClassicBark ? .classicAA : .bow
        case .abigay, .anninneAmelia, .abigail: return userPrefersClassicBark ? .classicA : .bow
        }
    }

    public func toggleBarkPreference() {
        if activePoodle.rawValue <= PoodleMountId.abigail.rawValue {
            userPrefersClassicBark.toggle()
        }
    }

    public func transitionZone(_ next: PoodleZoneScreen) {
        switch next {
        case .storybookDecision:
            zone = next
        case .storybookCourse:
            if !hasSavedPrior {
                savedPriorPoodle = activePoodle
                hasSavedPrior = true
            }
            activePoodle = .dymond
            zone = next
        case .wandasWarpHouse:
            if hasSavedPrior {
                activePoodle = savedPriorPoodle
                hasSavedPrior = false
            }
            zone = next
        default:
            zone = next
        }
    }

    public func routeArrowKey(delta: Int) -> (movePoodle: Bool, navigateUi: Bool, focusedCard: Int) {
        if zone == .selectionMenu || zone == .storybookDecision || zone == .inventory {
            focusedCardIndex = ((focusedCardIndex + delta) % cardCount + cardCount) % cardCount
            return (false, true, focusedCardIndex)
        }
        return (true, false, focusedCardIndex)
    }
}

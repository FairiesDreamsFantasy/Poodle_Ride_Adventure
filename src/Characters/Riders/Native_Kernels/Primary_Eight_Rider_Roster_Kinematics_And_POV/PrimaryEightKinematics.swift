// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PrimaryRiderId: Int, CaseIterable {
    case fairyRider = 0
    case mary = 1
    case edward = 2
    case georgeBlake = 3
    case angelaBlake = 4
    case seanWhite = 5
    case shannonWhite = 6
    case femmy = 7
}

public struct PrimaryRiderSpec {
    public let id: PrimaryRiderId
    public let canonicalId: String
    public let displayName: String
    public let heightInches: Double
    public let cameraHeightOffset: Double
    public let eyeLevelOffset: Double
    public let fieldOfViewDeg: Double
    public let isCompactRider: Bool
    public let isBabylonFree: Bool
}

public struct SaddleKinematicsInput {
    public let riderId: PrimaryRiderId
    public let poodleYOffset: Double
    public let poodleHeadYBase: Double
    public let leanForward01: Double
    public let gallopPhaseRad: Double
    public let speedFps: Double
}

public struct SaddleKinematicsFrame {
    public let riderTorsoYOffset: Double
    public let riderForwardPitchDeg: Double
    public let stirrupDropIn: Double
    public let povCameraHeightWorld: Double
    public let povFovDeg: Double
    public let collarGraspTensionN: Double
    public let mountedPoodleHeadY: Double
    public let headStabilityPreserved: Bool
    public let compactProportionActive: Bool
}

public enum PrimaryEightKinematics {
    public static let specs: [PrimaryRiderSpec] = [
        PrimaryRiderSpec(id: .fairyRider, canonicalId: "fairy-rider", displayName: "Fairy-Rider", heightInches: 64.0, cameraHeightOffset: 64.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: false, isBabylonFree: true),
        PrimaryRiderSpec(id: .mary, canonicalId: "mary", displayName: "Mary", heightInches: 75.0, cameraHeightOffset: 74.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: false, isBabylonFree: true),
        PrimaryRiderSpec(id: .edward, canonicalId: "edward", displayName: "Edward", heightInches: 73.0, cameraHeightOffset: 72.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: false, isBabylonFree: true),
        PrimaryRiderSpec(id: .georgeBlake, canonicalId: "george", displayName: "George Blake", heightInches: 52.0, cameraHeightOffset: 52.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: true, isBabylonFree: true),
        PrimaryRiderSpec(id: .angelaBlake, canonicalId: "angela", displayName: "Angela Blake", heightInches: 80.0, cameraHeightOffset: 78.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: false, isBabylonFree: true),
        PrimaryRiderSpec(id: .seanWhite, canonicalId: "sean_white", displayName: "Sean White", heightInches: 39.0, cameraHeightOffset: 42.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: true, isBabylonFree: true),
        PrimaryRiderSpec(id: .shannonWhite, canonicalId: "shannon_white", displayName: "Shannon White", heightInches: 71.5, cameraHeightOffset: 70.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: false, isBabylonFree: true),
        PrimaryRiderSpec(id: .femmy, canonicalId: "femmy", displayName: "Femmy", heightInches: 47.0, cameraHeightOffset: 48.0, eyeLevelOffset: 3.5, fieldOfViewDeg: 95.0, isCompactRider: true, isBabylonFree: true)
    ]

    public static func getSpec(_ id: PrimaryRiderId) -> PrimaryRiderSpec {
        return specs[id.rawValue]
    }

    public static func evalKinematics(_ input: SaddleKinematicsInput) -> SaddleKinematicsFrame {
        let spec = getSpec(input.riderId)
        let lean = max(0.0, min(1.0, input.leanForward01))
        let speed = max(0.0, input.speedFps)
        let strideBob = sin(input.gallopPhaseRad) * min(1.6, speed * 0.065)

        let torsoDrop = lean * (spec.isCompactRider ? 2.4 : 3.8)
        let torsoY = input.poodleYOffset + strideBob * 0.45 - torsoDrop
        let stirrupDrop = spec.heightInches * (spec.isCompactRider ? 0.22 : 0.28)
        let forwardPitch = lean * 18.5 + min(6.0, speed * 0.22)
        let camH = (spec.cameraHeightOffset + spec.eyeLevelOffset + torsoY) / 12.0

        let graspN = 14.5 + lean * 28.0 + speed * 0.95
        let lockedHeadY = input.poodleHeadYBase + input.poodleYOffset

        return SaddleKinematicsFrame(
            riderTorsoYOffset: torsoY,
            riderForwardPitchDeg: forwardPitch,
            stirrupDropIn: stirrupDrop,
            povCameraHeightWorld: camH,
            povFovDeg: spec.fieldOfViewDeg + min(4.5, speed * 0.14),
            collarGraspTensionN: graspN,
            mountedPoodleHeadY: lockedHeadY,
            headStabilityPreserved: true,
            compactProportionActive: spec.isCompactRider
        )
    }

    public static func verifyAllEightBabylonFree() -> Bool {
        return specs.allSatisfy { $0.isBabylonFree }
            && getSpec(.georgeBlake).isCompactRider
            && getSpec(.seanWhite).isCompactRider
            && getSpec(.femmy).isCompactRider
    }
}

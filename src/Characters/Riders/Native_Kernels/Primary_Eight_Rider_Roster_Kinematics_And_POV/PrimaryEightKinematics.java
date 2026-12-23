// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.riders.primary;

import java.util.List;

public final class PrimaryEightKinematics {
    public enum PrimaryRiderId {
        FAIRY_RIDER,
        MARY,
        EDWARD,
        GEORGE_BLAKE,
        ANGELA_BLAKE,
        SEAN_WHITE,
        SHANNON_WHITE,
        FEMMY
    }

    public record PrimaryRiderSpec(
        PrimaryRiderId id,
        String canonicalId,
        String displayName,
        double heightInches,
        double cameraHeightOffset,
        double eyeLevelOffset,
        double fieldOfViewDeg,
        boolean isCompactRider,
        boolean isBabylonFree
    ) {}

    public record SaddleKinematicsInput(
        PrimaryRiderId riderId,
        double poodleYOffset,
        double poodleHeadYBase,
        double leanForward01,
        double gallopPhaseRad,
        double speedFps
    ) {}

    public record SaddleKinematicsFrame(
        double riderTorsoYOffset,
        double riderForwardPitchDeg,
        double stirrupDropIn,
        double povCameraHeightWorld,
        double povFovDeg,
        double collarGraspTensionN,
        double mountedPoodleHeadY,
        boolean headStabilityPreserved,
        boolean compactProportionActive
    ) {}

    public static final List<PrimaryRiderSpec> SPECS = List.of(
        new PrimaryRiderSpec(PrimaryRiderId.FAIRY_RIDER, "fairy-rider", "Fairy-Rider", 64.0, 64.0, 3.5, 95.0, false, true),
        new PrimaryRiderSpec(PrimaryRiderId.MARY, "mary", "Mary", 75.0, 74.0, 3.5, 95.0, false, true),
        new PrimaryRiderSpec(PrimaryRiderId.EDWARD, "edward", "Edward", 73.0, 72.0, 3.5, 95.0, false, true),
        new PrimaryRiderSpec(PrimaryRiderId.GEORGE_BLAKE, "george", "George Blake", 52.0, 52.0, 3.5, 95.0, true, true),
        new PrimaryRiderSpec(PrimaryRiderId.ANGELA_BLAKE, "angela", "Angela Blake", 80.0, 78.0, 3.5, 95.0, false, true),
        new PrimaryRiderSpec(PrimaryRiderId.SEAN_WHITE, "sean_white", "Sean White", 39.0, 42.0, 3.5, 95.0, true, true),
        new PrimaryRiderSpec(PrimaryRiderId.SHANNON_WHITE, "shannon_white", "Shannon White", 71.5, 70.0, 3.5, 95.0, false, true),
        new PrimaryRiderSpec(PrimaryRiderId.FEMMY, "femmy", "Femmy", 47.0, 48.0, 3.5, 95.0, true, true)
    );

    private PrimaryEightKinematics() {}

    public static PrimaryRiderSpec getSpec(PrimaryRiderId id) {
        return SPECS.get(id.ordinal());
    }

    public static SaddleKinematicsFrame evalKinematics(SaddleKinematicsInput in) {
        PrimaryRiderSpec spec = getSpec(in.riderId());
        double lean = Math.max(0.0, Math.min(1.0, in.leanForward01()));
        double speed = Math.max(0.0, in.speedFps());
        double strideBob = Math.sin(in.gallopPhaseRad()) * Math.min(1.6, speed * 0.065);

        double torsoDrop = lean * (spec.isCompactRider() ? 2.4 : 3.8);
        double torsoY = in.poodleYOffset() + strideBob * 0.45 - torsoDrop;
        double stirrupDrop = spec.heightInches() * (spec.isCompactRider() ? 0.22 : 0.28);
        double forwardPitch = lean * 18.5 + Math.min(6.0, speed * 0.22);
        double camH = (spec.cameraHeightOffset() + spec.eyeLevelOffset() + torsoY) / 12.0;

        double graspN = 14.5 + lean * 28.0 + speed * 0.95;
        double lockedHeadY = in.poodleHeadYBase() + in.poodleYOffset();

        return new SaddleKinematicsFrame(
            torsoY,
            forwardPitch,
            stirrupDrop,
            camH,
            spec.fieldOfViewDeg() + Math.min(4.5, speed * 0.14),
            graspN,
            lockedHeadY,
            true,
            spec.isCompactRider()
        );
    }

    public static boolean verifyAllEightBabylonFree() {
        for (PrimaryRiderSpec spec : SPECS) {
            if (!spec.isBabylonFree()) return false;
        }
        return getSpec(PrimaryRiderId.GEORGE_BLAKE).isCompactRider()
            && getSpec(PrimaryRiderId.SEAN_WHITE).isCompactRider()
            && getSpec(PrimaryRiderId.FEMMY).isCompactRider();
    }
}

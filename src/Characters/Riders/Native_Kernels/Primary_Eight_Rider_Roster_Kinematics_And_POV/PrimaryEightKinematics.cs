// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Characters.Riders.Primary
{
    public enum PrimaryRiderId
    {
        FairyRider = 0,
        Mary = 1,
        Edward = 2,
        GeorgeBlake = 3,
        AngelaBlake = 4,
        SeanWhite = 5,
        ShannonWhite = 6,
        Femmy = 7
    }

    public readonly record struct PrimaryRiderSpec(
        PrimaryRiderId Id,
        string CanonicalId,
        string DisplayName,
        double HeightInches,
        double CameraHeightOffset,
        double EyeLevelOffset,
        double FieldOfViewDeg,
        bool IsCompactRider,
        bool IsBabylonFree
    );

    public readonly record struct SaddleKinematicsInput(
        PrimaryRiderId RiderId,
        double PoodleYOffset,
        double PoodleHeadYBase,
        double LeanForward01,
        double GallopPhaseRad,
        double SpeedFps
    );

    public readonly record struct SaddleKinematicsFrame(
        double RiderTorsoYOffset,
        double RiderForwardPitchDeg,
        double StirrupDropIn,
        double PovCameraHeightWorld,
        double PovFovDeg,
        double CollarGraspTensionN,
        double MountedPoodleHeadY,
        bool HeadStabilityPreserved,
        bool CompactProportionActive
    );

    public static class PrimaryEightKinematics
    {
        public static readonly IReadOnlyList<PrimaryRiderSpec> Specs = new[]
        {
            new PrimaryRiderSpec(PrimaryRiderId.FairyRider, "fairy-rider", "Fairy-Rider", 64.0, 64.0, 3.5, 95.0, false, true),
            new PrimaryRiderSpec(PrimaryRiderId.Mary, "mary", "Mary", 75.0, 74.0, 3.5, 95.0, false, true),
            new PrimaryRiderSpec(PrimaryRiderId.Edward, "edward", "Edward", 73.0, 72.0, 3.5, 95.0, false, true),
            new PrimaryRiderSpec(PrimaryRiderId.GeorgeBlake, "george", "George Blake", 52.0, 52.0, 3.5, 95.0, true, true),
            new PrimaryRiderSpec(PrimaryRiderId.AngelaBlake, "angela", "Angela Blake", 80.0, 78.0, 3.5, 95.0, false, true),
            new PrimaryRiderSpec(PrimaryRiderId.SeanWhite, "sean_white", "Sean White", 39.0, 42.0, 3.5, 95.0, true, true),
            new PrimaryRiderSpec(PrimaryRiderId.ShannonWhite, "shannon_white", "Shannon White", 71.5, 70.0, 3.5, 95.0, false, true),
            new PrimaryRiderSpec(PrimaryRiderId.Femmy, "femmy", "Femmy", 47.0, 48.0, 3.5, 95.0, true, true)
        };

        public static PrimaryRiderSpec GetSpec(PrimaryRiderId id) => Specs[(int)id];

        public static SaddleKinematicsFrame Evaluate(SaddleKinematicsInput input)
        {
            PrimaryRiderSpec spec = GetSpec(input.RiderId);
            double lean = Math.Clamp(input.LeanForward01, 0.0, 1.0);
            double speed = Math.Max(0.0, input.SpeedFps);
            double strideBob = Math.Sin(input.GallopPhaseRad) * Math.Min(1.6, speed * 0.065);

            double torsoDrop = lean * (spec.IsCompactRider ? 2.4 : 3.8);
            double torsoY = input.PoodleYOffset + strideBob * 0.45 - torsoDrop;
            double stirrupDrop = spec.HeightInches * (spec.IsCompactRider ? 0.22 : 0.28);
            double forwardPitch = lean * 18.5 + Math.Min(6.0, speed * 0.22);
            double camH = (spec.CameraHeightOffset + spec.EyeLevelOffset + torsoY) / 12.0;

            double graspN = 14.5 + lean * 28.0 + speed * 0.95;
            double lockedHeadY = input.PoodleHeadYBase + input.PoodleYOffset;

            return new SaddleKinematicsFrame(
                RiderTorsoYOffset: torsoY,
                RiderForwardPitchDeg: forwardPitch,
                StirrupDropIn: stirrupDrop,
                PovCameraHeightWorld: camH,
                PovFovDeg: spec.FieldOfViewDeg + Math.Min(4.5, speed * 0.14),
                CollarGraspTensionN: graspN,
                MountedPoodleHeadY: lockedHeadY,
                HeadStabilityPreserved: true,
                CompactProportionActive: spec.IsCompactRider
            );
        }

        public static bool VerifyAllEightBabylonFree()
        {
            foreach (PrimaryRiderSpec spec in Specs)
            {
                if (!spec.IsBabylonFree) return false;
            }
            return GetSpec(PrimaryRiderId.GeorgeBlake).IsCompactRider
                && GetSpec(PrimaryRiderId.SeanWhite).IsCompactRider
                && GetSpec(PrimaryRiderId.Femmy).IsCompactRider;
        }
    }
}

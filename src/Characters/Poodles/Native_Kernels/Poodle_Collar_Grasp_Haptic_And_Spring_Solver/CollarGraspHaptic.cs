// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Haptics
{
    public readonly record struct CollarStrapSpec(double StiffnessNPerM, double DampingNsPerM, double RestSlackM, double YieldLoadN);

    public readonly record struct GraspSolution(
        double TensileForceN, double SafetyFactor, double HapticLowFreq01, double HapticHighFreq01,
        double HeadYM, double RiderLeanYM, bool GraspEngaged, bool OverYieldWarning
    );

    public static class CollarGraspHapticKernel
    {
        public static CollarStrapSpec DefaultStrap(bool leather) =>
            leather ? new(640.0, 26.0, 0.045, 780.0) : new(480.0, 19.0, 0.055, 620.0);

        public static GraspSolution Solve(
            in CollarStrapSpec strap,
            double displacementM,
            double velocityMps,
            double poodleYM,
            double riderLeanYM,
            bool isCraftedPoodle,
            bool grasping
        )
        {
            if (!isCraftedPoodle || !grasping)
                return new(0.0, 99.0, 0.0, 0.0, poodleYM, riderLeanYM, false, false);

            double stretch = Math.Max(0.0, displacementM - strap.RestSlackM);
            double force = stretch > 0.0
                ? Math.Max(0.0, strap.StiffnessNPerM * stretch + strap.DampingNsPerM * velocityMps)
                : 0.0;
            double yLoad = Math.Max(50.0, strap.YieldLoadN);
            double ratio = Math.Min(1.5, force / yLoad);
            return new(
                force,
                force > 1e-6 ? yLoad / force : 99.0,
                Math.Clamp(0.85 * ratio, 0.0, 1.0),
                Math.Clamp(0.45 * ratio + 0.12 * Math.Min(1.0, Math.Abs(velocityMps)), 0.0, 1.0),
                poodleYM,
                riderLeanYM,
                true,
                force > yLoad
            );
        }
    }
}

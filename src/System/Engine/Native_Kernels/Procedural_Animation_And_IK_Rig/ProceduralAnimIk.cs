// SPDX-License-Identifier: GPL-3.0-or-later
// ProceduralAnimIk.cs — C# 12 Law-of-Cosines 2-Bone IK & Crafted Quadruped Rig

using System;

namespace PoodleRideAdventure.Engine.Animation
{
    public readonly record struct TwoBoneIkResult(
        double UpperAngleRad, double LowerAngleRad,
        double JointX, double JointY, double EndX, double EndY, bool Clamped);

    public static class QuadrupedIkSolver
    {
        public const double AnninneTailStanceDeg = 45.0;

        public static TwoBoneIkResult SolveTwoBone(
            double rootX, double rootY, double targetX, double targetY,
            double lenUpper, double lenLower, int bendDirection = 1)
        {
            double dx = targetX - rootX, dy = targetY - rootY;
            double rawDist = Math.Hypot(dx, dy);
            double minReach = Math.Abs(lenUpper - lenLower) + 1e-5;
            double maxReach = (lenUpper + lenLower) - 1e-5;
            double dist = Math.Clamp(rawDist, minReach, maxReach);
            bool clamped = Math.Abs(dist - rawDist) > 1e-9;

            double baseAngle = rawDist > 1e-9 ? Math.Atan2(dy, dx) : -0.5 * Math.PI;
            double cosA = Math.Clamp((lenUpper * lenUpper + dist * dist - lenLower * lenLower) / (2.0 * lenUpper * dist), -1.0, 1.0);
            double cosB = Math.Clamp((lenUpper * lenUpper + lenLower * lenLower - dist * dist) / (2.0 * lenUpper * lenLower), -1.0, 1.0);
            double alpha = Math.Acos(cosA), beta = Math.Acos(cosB);

            double sign = bendDirection >= 0 ? 1.0 : -1.0;
            double upperAng = baseAngle + sign * alpha;
            double lowerAng = upperAng - sign * (Math.PI - beta);

            double jx = rootX + lenUpper * Math.Cos(upperAng);
            double jy = rootY + lenUpper * Math.Sin(upperAng);
            double ex = jx + lenLower * Math.Cos(lowerAng);
            double ey = jy + lenLower * Math.Sin(lowerAng);
            return new TwoBoneIkResult(upperAng, lowerAng, jx, jy, ex, ey, clamped);
        }

        public static double TailAngleDeg(uint poodleId, double phase01, double excitement01)
        {
            double exc = Math.Clamp(excitement01, 0.0, 1.0);
            if (poodleId == 2)
                return AnninneTailStanceDeg + 3.5 * exc * Math.Sin(2.0 * Math.PI * phase01);
            return 52.0 + (6.0 + 8.0 * exc) * Math.Sin(2.0 * Math.PI * phase01);
        }

        public static bool IsCraftedGaitPermitted(uint poodleId) => poodleId != 90 && poodleId != 91;
    }
}

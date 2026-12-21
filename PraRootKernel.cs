// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Root;

public static class PraRootKernel
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;

    public static double NormalizeDeltaMs(double rawDeltaMs)
    {
        double clamped = Math.Clamp(rawDeltaMs, 1.0, 50.0);
        return clamped / FrameBudgetMs;
    }
}

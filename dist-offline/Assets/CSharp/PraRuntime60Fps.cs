// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Assets.CSharp;

public readonly record struct FrameTick60Fps(double BudgetMs, double NormalizedSteps, bool VsyncAccepted);

public static class PraRuntime60Fps
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;
    public const double VsyncToleranceMs = 1.5;

    public static FrameTick60Fps EvaluateTick(double deltaMs)
    {
        double clamped = Math.Clamp(deltaMs, 1.0, 50.0);
        bool accepted = clamped >= (FrameBudgetMs - VsyncToleranceMs);
        return new FrameTick60Fps(FrameBudgetMs, clamped / FrameBudgetMs, accepted);
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.CharactersPoodlesAnninneAmeliaRoseJulisusDescription;

public readonly record struct ModuleKernelState(double TargetFps, double FrameBudgetMs, double NormalizedStep);

public static class CharactersPoodlesAnninneAmeliaRoseJulisusDescriptionPolyglotKernel
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;

    public static ModuleKernelState Step60Fps(double rawDeltaMs)
    {
        double clamped = Math.Clamp(rawDeltaMs, 1.0, 50.0);
        return new ModuleKernelState(TargetFps, FrameBudgetMs, clamped / FrameBudgetMs);
    }
}

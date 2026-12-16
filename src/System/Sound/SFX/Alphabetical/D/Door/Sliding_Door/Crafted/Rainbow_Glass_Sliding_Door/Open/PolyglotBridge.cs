namespace PoodleRideAdventure.SystemSoundSfxAlphabeticalDDoorSlidingDoorCraftedRainbowGlassSlidingDoorOpen;

public static class SystemSoundSfxAlphabeticalDDoorSlidingDoorCraftedRainbowGlassSlidingDoorOpenPolyglotKernel
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;
    public static double Step60Fps(double rawDeltaMs) => Math.Clamp(rawDeltaMs, 1.0, 50.0) / FrameBudgetMs;
}

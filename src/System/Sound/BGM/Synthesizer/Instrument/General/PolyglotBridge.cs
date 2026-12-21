// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.SystemSoundBgmSynthesizerInstrumentGeneral;

public static class SystemSoundBgmSynthesizerInstrumentGeneralPolyglotKernel
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;
    public static double Step60Fps(double rawDeltaMs) => Math.Clamp(rawDeltaMs, 1.0, 50.0) / FrameBudgetMs;
}

// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Assets.CSharp;

public enum InterstitialTriggerKind
{
    PreGameplay,
    BetweenMainGameLevels,
    ExemptArenaMode,
    ExemptCourseSegment,
    ExemptIntraLevelRoom
}

public static class PraAdPolicyBridge
{
    public static InterstitialTriggerKind ClassifyTransition(
        bool isPreGameplay,
        bool isArenaBasedMode,
        bool isCourseSegment,
        bool crossesMainLevelBoundary)
    {
        if (isPreGameplay) return InterstitialTriggerKind.PreGameplay;
        if (isArenaBasedMode) return InterstitialTriggerKind.ExemptArenaMode;
        if (isCourseSegment) return InterstitialTriggerKind.ExemptCourseSegment;
        return crossesMainLevelBoundary
            ? InterstitialTriggerKind.BetweenMainGameLevels
            : InterstitialTriggerKind.ExemptIntraLevelRoom;
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Assets.CSharp;

public enum InterstitialTriggerKind
{
    PreGameplay,
    BetweenMainGameLevels,
    BetweenAIGeneratedEightLevelMilestone,
    ExemptAIGeneratedIntraCycle,
    ExemptArenaMode,
    ExemptCourseSegment,
    ExemptIntraLevelRoom
}

public static class PraAdPolicyBridge
{
    public const int AiGeneratedLevelAdInterval = 8;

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

    public static InterstitialTriggerKind ClassifyAIGeneratedTransition(
        bool isAIGeneratedLevelAdvance,
        int aiGeneratedCompletedLevels)
    {
        if (isAIGeneratedLevelAdvance
            && aiGeneratedCompletedLevels > 0
            && aiGeneratedCompletedLevels % AiGeneratedLevelAdInterval == 0)
        {
            return InterstitialTriggerKind.BetweenAIGeneratedEightLevelMilestone;
        }
        return InterstitialTriggerKind.ExemptAIGeneratedIntraCycle;
    }
}

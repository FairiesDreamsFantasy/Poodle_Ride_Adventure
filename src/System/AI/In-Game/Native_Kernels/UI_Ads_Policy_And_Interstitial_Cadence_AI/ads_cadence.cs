// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Ads
{
    public enum AdSessionState : byte
    {
        Idle = 0,
        LockedPlay = 1,
        Skippable = 2,
        Completed = 3
    }

    public enum AdTriggerKind : byte
    {
        None = 0,
        InitialRide = 1,
        Level8Step = 2,
        ReviveZone13 = 3
    }

    public readonly record struct Rgb8(byte R, byte G, byte B);

    public sealed class AdsCadenceController
    {
        public const uint LevelInterval = 8U;
        public const double SkipUnlockSec = 30.0;
        public const double AutoContinueSec = 120.0;
        public const uint ReviveZoneId = 13U;
        public const double WcagAaRatio = 4.5;

        public AdSessionState State { get; private set; } = AdSessionState.Idle;
        public AdTriggerKind Trigger { get; private set; } = AdTriggerKind.None;
        public double ElapsedSec { get; private set; }
        public bool SkipUnlocked { get; private set; }
        public bool GameplayAudioMuted { get; private set; }
        public uint CompletedCount { get; private set; }
        public uint SkippedCount { get; private set; }
        public uint ReviveZ13Uses { get; private set; }

        public static bool ShouldTriggerLevelBreak(uint fromLevel, uint toLevel) =>
            fromLevel > 0U && toLevel == (fromLevel + 1U) && (fromLevel % LevelInterval) == 0U;

        public bool CanReviveZone13(uint zoneId, uint maxRevives = 1U) =>
            zoneId == ReviveZoneId && ReviveZ13Uses < (maxRevives > 0U ? maxRevives : 1U);

        public bool Begin(AdTriggerKind trigger)
        {
            if (trigger == AdTriggerKind.None) return false;
            State = AdSessionState.LockedPlay;
            Trigger = trigger;
            ElapsedSec = 0.0;
            SkipUnlocked = false;
            GameplayAudioMuted = true;
            if (trigger == AdTriggerKind.ReviveZone13) ReviveZ13Uses++;
            return true;
        }

        public bool Tick(double dtSec)
        {
            if (dtSec < 0.0 || (State != AdSessionState.LockedPlay && State != AdSessionState.Skippable))
            {
                return false;
            }
            ElapsedSec += dtSec;
            if (ElapsedSec >= SkipUnlockSec)
            {
                SkipUnlocked = true;
                State = AdSessionState.Skippable;
            }
            if (ElapsedSec >= AutoContinueSec)
            {
                State = AdSessionState.Completed;
                GameplayAudioMuted = false;
                CompletedCount++;
                return true;
            }
            return false;
        }

        public bool RequestSkip()
        {
            if (State != AdSessionState.Skippable || !SkipUnlocked) return false;
            State = AdSessionState.Completed;
            GameplayAudioMuted = false;
            SkippedCount++;
            CompletedCount++;
            return true;
        }

        public double SecondsUntilSkip() => SkipUnlocked ? 0.0 : Math.Max(0.0, SkipUnlockSec - ElapsedSec);
        public double SecondsUntilAuto() =>
            State is AdSessionState.Completed or AdSessionState.Idle ? 0.0 : Math.Max(0.0, AutoContinueSec - ElapsedSec);

        private static double Linearize(byte ch)
        {
            double c = ch / 255.0;
            return c <= 0.03928 ? (c / 12.92) : Math.Pow((c + 0.055) / 1.055, 2.4);
        }

        public static double RelativeLuminance(Rgb8 c) =>
            (0.2126 * Linearize(c.R)) + (0.7152 * Linearize(c.G)) + (0.0722 * Linearize(c.B));

        public static double ContrastRatio(Rgb8 a, Rgb8 b)
        {
            double la = RelativeLuminance(a);
            double lb = RelativeLuminance(b);
            return (Math.Max(la, lb) + 0.05) / (Math.Min(la, lb) + 0.05);
        }

        public static (Rgb8 Ink, double Ratio) ChooseAccessibleInk(Rgb8 bg)
        {
            var white = new Rgb8(255, 255, 255);
            var dark = new Rgb8(16, 18, 22);
            double rw = ContrastRatio(bg, white);
            double rd = ContrastRatio(bg, dark);
            return rw >= rd ? (white, rw) : (dark, rd);
        }
    }
}

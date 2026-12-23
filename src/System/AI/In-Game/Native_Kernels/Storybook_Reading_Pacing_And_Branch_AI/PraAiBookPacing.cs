// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.SystemAI.StorybookPacing
{
    public enum BookTheme
    {
        White = 0,
        Cream = 1,
        Night = 2
    }

    public readonly record struct ThemeSpec(
        BookTheme Theme,
        uint BgRgb,
        uint FgRgb,
        double ContrastRatio,
        double BlueLightReductionPct,
        bool AutoNightEnforced,
        bool WcagAaaPass);

    public readonly record struct StoryBranch(
        uint BranchId,
        uint FromPage,
        uint ToPage,
        ulong RequiredFlags,
        ulong ForbiddenFlags,
        ulong GrantFlags);

    public sealed class StoryProgress
    {
        public uint CurrentPage { get; set; }
        public uint WordsRead { get; set; }
        public ulong StoryFlags { get; set; }
        public ulong BookmarkHash { get; set; }
    }

    public readonly record struct PacingReport(
        double EstimatedReadSec,
        double TtsCursorRatio,
        bool PageTurnReady,
        double RecommendedLineHeight);

    public static class StorybookPacingDirector
    {
        public const int NightStartHour = 16;
        public const int NightEndHour = 3;

        private static double LinearizeChannel(byte c)
        {
            double s = c / 255.0;
            return s <= 0.03928 ? s / 12.92 : Math.Pow((s + 0.055) / 1.055, 2.4);
        }

        private static ulong FnvMix(ulong h, ulong v) => (h ^ v) * 1099511628211UL;

        public static bool IsNightWellnessHour(int localHour24)
        {
            int h = ((localHour24 % 24) + 24) % 24;
            return h >= NightStartHour || h < NightEndHour;
        }

        public static double RelativeLuminance(uint rgb)
        {
            byte r = (byte)((rgb >> 16) & 0xFF);
            byte g = (byte)((rgb >> 8) & 0xFF);
            byte b = (byte)(rgb & 0xFF);
            return 0.2126 * LinearizeChannel(r) + 0.7152 * LinearizeChannel(g) + 0.0722 * LinearizeChannel(b);
        }

        public static double ContrastRatio(uint fgRgb, uint bgRgb)
        {
            double l1 = RelativeLuminance(fgRgb);
            double l2 = RelativeLuminance(bgRgb);
            return (Math.Max(l1, l2) + 0.05) / (Math.Min(l1, l2) + 0.05);
        }

        public static ThemeSpec ResolveTheme(BookTheme userPref, int localHour24)
        {
            bool night = IsNightWellnessHour(localHour24);
            BookTheme active = night ? BookTheme.Night : userPref;
            (uint bg, uint fg, double blueRed) = active switch
            {
                BookTheme.White => (0xFFFFFFu, 0x1A1A1Au, 0.0),
                BookTheme.Cream => (0xFDF6E3u, 0x2B2118u, 24.0),
                _ => (0x121016u, 0xF3E6C8u, 78.0)
            };
            double cr = ContrastRatio(fg, bg);
            return new ThemeSpec(active, bg, fg, cr, blueRed, night, cr >= 7.0);
        }

        public static PacingReport EstimatePacing(uint wordCount, uint sentenceCount, double wpm, double elapsedSec, double fontScale)
        {
            double safeWpm = Math.Clamp(wpm, 60.0, 400.0);
            double safeElapsed = Math.Max(0.0, elapsedSec);
            double safeScale = Math.Clamp(fontScale, 0.75, 2.5);
            double baseSec = (wordCount / safeWpm) * 60.0 + sentenceCount * 0.35;
            if (baseSec < 1.0 && wordCount > 0) baseSec = 1.0;
            double ratio = baseSec <= 1e-6 ? 1.0 : Math.Min(1.0, safeElapsed / baseSec);
            double lh = Math.Max(1.50, 1.55 + 0.12 * (safeScale - 1.0));
            return new PacingReport(baseSec, ratio, ratio >= 0.85, lh);
        }

        public static bool IsBranchUnlocked(StoryBranch branch, uint currentPage, ulong storyFlags) =>
            branch.FromPage == currentPage
            && (storyFlags & branch.RequiredFlags) == branch.RequiredFlags
            && (storyFlags & branch.ForbiddenFlags) == 0UL;

        public static bool ApplyBranch(StoryProgress progress, StoryBranch branch)
        {
            if (!IsBranchUnlocked(branch, progress.CurrentPage, progress.StoryFlags)) return false;
            progress.CurrentPage = branch.ToPage;
            progress.StoryFlags |= branch.GrantFlags;
            progress.BookmarkHash = ComputeBookmarkHash(progress.CurrentPage, progress.WordsRead, progress.StoryFlags);
            return true;
        }

        public static bool DetectCycle(IReadOnlyList<StoryBranch> branches, uint startPage)
        {
            var adj = new Dictionary<uint, List<uint>>();
            foreach (var b in branches)
            {
                if (!adj.TryGetValue(b.FromPage, out var list))
                {
                    list = new List<uint>();
                    adj[b.FromPage] = list;
                }
                list.Add(b.ToPage);
            }
            var state = new Dictionary<uint, int>();
            bool Dfs(uint u)
            {
                state[u] = 1;
                if (adj.TryGetValue(u, out var neighbors))
                {
                    foreach (uint v in neighbors)
                    {
                        state.TryGetValue(v, out int st);
                        if (st == 1) return true;
                        if (st == 0 && Dfs(v)) return true;
                    }
                }
                state[u] = 2;
                return false;
            }
            return Dfs(startPage);
        }

        public static ulong ComputeBookmarkHash(uint currentPage, uint wordsRead, ulong storyFlags)
        {
            ulong h = 14695981039346656037UL;
            h = FnvMix(h, currentPage);
            h = FnvMix(h, wordsRead);
            h = FnvMix(h, storyFlags);
            h = FnvMix(h, 0x505241424F4F4BUL);
            return h;
        }

        public static bool VerifyBookmark(StoryProgress progress) =>
            progress.BookmarkHash == ComputeBookmarkHash(progress.CurrentPage, progress.WordsRead, progress.StoryFlags);
    }
}

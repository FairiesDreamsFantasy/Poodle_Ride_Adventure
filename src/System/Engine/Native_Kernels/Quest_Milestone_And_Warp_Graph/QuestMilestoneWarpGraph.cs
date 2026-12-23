// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Engine.WarpGraph
{
    public enum WarpAreaId : uint
    {
        RastaManorFoyer = 0,
        DishwasherRoom = 1,
        TeaRoom = 2,
        LobbyElevator = 3,
        SkyRamp = 4,
        PorterManorFoyer = 5,
        RuggedPlayField = 6,
        SimulatedGarden = 7,
        WandasWarpHouse = 8,
        StoryBookDecisionZone = 9,
        StoryBookCourse = 10,
        UpperTapestryGallery = 11
    }

    public readonly record struct StorybookRideState(
        WarpAreaId CurrentArea,
        uint ActivePoodleId,
        uint SavedReturnPoodleId,
        bool AutoSwitchedToDymond
    );

    public readonly record struct MilestoneRule(
        byte Bit,
        ulong RequiredMask,
        uint RewardCoins
    );

    public readonly record struct MilestoneSummary(
        uint CompletedCount,
        uint UnlockableCount,
        ulong UnlockableMask,
        double CompletionRatio
    );

    public static class QuestMilestoneWarpGraphKernel
    {
        public const int AreaCount = 12;
        public const uint DymondPoodleId = 2u;

        private static ushort Bit(WarpAreaId area) => (ushort)(1 << (int)area);

        public static WarpAreaId OfficialStartArea() => WarpAreaId.RastaManorFoyer;

        public static ushort AdjacencyMask(WarpAreaId area) => area switch
        {
            WarpAreaId.RastaManorFoyer => (ushort)(
                Bit(WarpAreaId.DishwasherRoom) | Bit(WarpAreaId.TeaRoom) |
                Bit(WarpAreaId.LobbyElevator) | Bit(WarpAreaId.SkyRamp) |
                Bit(WarpAreaId.PorterManorFoyer)),
            WarpAreaId.DishwasherRoom => Bit(WarpAreaId.RastaManorFoyer),
            WarpAreaId.TeaRoom => (ushort)(Bit(WarpAreaId.RastaManorFoyer) | Bit(WarpAreaId.SimulatedGarden)),
            WarpAreaId.LobbyElevator => (ushort)(Bit(WarpAreaId.RastaManorFoyer) | Bit(WarpAreaId.UpperTapestryGallery)),
            WarpAreaId.SkyRamp => (ushort)(Bit(WarpAreaId.RastaManorFoyer) | Bit(WarpAreaId.WandasWarpHouse)),
            WarpAreaId.PorterManorFoyer => (ushort)(
                Bit(WarpAreaId.RastaManorFoyer) | Bit(WarpAreaId.RuggedPlayField) |
                Bit(WarpAreaId.SimulatedGarden)),
            WarpAreaId.RuggedPlayField => (ushort)(Bit(WarpAreaId.PorterManorFoyer) | Bit(WarpAreaId.SimulatedGarden)),
            WarpAreaId.SimulatedGarden => (ushort)(
                Bit(WarpAreaId.PorterManorFoyer) | Bit(WarpAreaId.RuggedPlayField) |
                Bit(WarpAreaId.TeaRoom)),
            WarpAreaId.WandasWarpHouse => (ushort)(Bit(WarpAreaId.SkyRamp) | Bit(WarpAreaId.StoryBookDecisionZone)),
            WarpAreaId.StoryBookDecisionZone => (ushort)(Bit(WarpAreaId.WandasWarpHouse) | Bit(WarpAreaId.StoryBookCourse)),
            WarpAreaId.StoryBookCourse => (ushort)(Bit(WarpAreaId.StoryBookDecisionZone) | Bit(WarpAreaId.WandasWarpHouse)),
            WarpAreaId.UpperTapestryGallery => Bit(WarpAreaId.LobbyElevator),
            _ => 0
        };

        public static WarpAreaId[] ShortestPath(WarpAreaId start, WarpAreaId goal, ulong unlockedMask)
        {
            ulong mask = unlockedMask | 1ul;
            int s = (int)start;
            int g = (int)goal;
            if (s < 0 || s >= AreaCount || g < 0 || g >= AreaCount) return Array.Empty<WarpAreaId>();
            if (((mask >> s) & 1ul) == 0ul || ((mask >> g) & 1ul) == 0ul) return Array.Empty<WarpAreaId>();
            if (s == g) return new[] { start };

            var parent = new int[AreaCount];
            Array.Fill(parent, -1);
            var visited = new bool[AreaCount];
            var queue = new Queue<int>();
            queue.Enqueue(s);
            visited[s] = true;

            bool found = false;
            while (queue.Count > 0)
            {
                int u = queue.Dequeue();
                if (u == g) { found = true; break; }
                ushort adj = AdjacencyMask((WarpAreaId)u);
                for (int v = 0; v < AreaCount; v++)
                {
                    if (((adj >> v) & 1) != 0 && !visited[v] && (((mask >> v) & 1ul) != 0ul))
                    {
                        visited[v] = true;
                        parent[v] = u;
                        queue.Enqueue(v);
                    }
                }
            }
            if (!found) return Array.Empty<WarpAreaId>();

            var path = new List<WarpAreaId>();
            for (int cur = g; cur >= 0; cur = parent[cur])
            {
                path.Add((WarpAreaId)cur);
            }
            path.Reverse();
            return path.ToArray();
        }

        public static StorybookRideState ApplyTransition(StorybookRideState state, WarpAreaId target)
        {
            WarpAreaId prev = state.CurrentArea;
            if (target == WarpAreaId.StoryBookDecisionZone)
            {
                return state with { CurrentArea = target };
            }
            if (prev == WarpAreaId.StoryBookDecisionZone && target == WarpAreaId.StoryBookCourse)
            {
                uint saved = state.AutoSwitchedToDymond ? state.SavedReturnPoodleId : state.ActivePoodleId;
                return new StorybookRideState(target, DymondPoodleId, saved, true);
            }
            if ((prev == WarpAreaId.StoryBookCourse || prev == WarpAreaId.StoryBookDecisionZone)
                && target == WarpAreaId.WandasWarpHouse)
            {
                if (state.AutoSwitchedToDymond)
                {
                    return new StorybookRideState(target, state.SavedReturnPoodleId, state.SavedReturnPoodleId, false);
                }
                return state with { CurrentArea = target };
            }
            return state with { CurrentArea = target };
        }

        public static MilestoneSummary EvaluateMilestones(ulong completedMask, ReadOnlySpan<MilestoneRule> rules)
        {
            if (rules.Length == 0) return new MilestoneSummary(0, 0, 0ul, 0.0);
            uint completed = 0;
            uint unlockable = 0;
            ulong unlockMask = 0ul;
            foreach (var r in rules)
            {
                if (r.Bit >= 64) continue;
                ulong bitMask = 1ul << r.Bit;
                if ((completedMask & bitMask) != 0ul)
                {
                    completed++;
                }
                else if ((completedMask & r.RequiredMask) == r.RequiredMask)
                {
                    unlockable++;
                    unlockMask |= bitMask;
                }
            }
            return new MilestoneSummary(completed, unlockable, unlockMask, (double)completed / rules.Length);
        }
    }
}

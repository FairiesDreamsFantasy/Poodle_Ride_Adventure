// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRide.Characters.Poodles.Selection
{
    public enum MountId
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        ClassicWhite = 4,
        ClassicSmall = 5,
        ClassicYellow = 6,
        OlgaOlivia = 7
    }

    public enum BarkSetting
    {
        Bow = 0,
        ClassicA = 1,
        ClassicAA = 2,
        BabylonNoise = 3
    }

    public enum ZoneScreen
    {
        PlayArea = 0,
        SelectionMenu = 1,
        StorybookDecision = 2,
        StorybookCourse = 3,
        WandasWarpHouse = 4,
        Inventory = 5
    }

    public sealed class PoodleSelectionMachine
    {
        public MountId ActivePoodle { get; private set; }
        public MountId SavedPriorPoodle { get; private set; }
        public bool HasSavedPrior { get; private set; }
        public ZoneScreen Zone { get; private set; } = ZoneScreen.PlayArea;
        public bool UserPrefersClassicBark { get; private set; }
        public uint FocusedCardIndex { get; private set; }
        public uint CardCount { get; } = 8u;

        public PoodleSelectionMachine(MountId initial = MountId.Abigay)
        {
            ActivePoodle = initial;
            SavedPriorPoodle = initial;
            FocusedCardIndex = (uint)initial;
        }

        public BarkSetting ResolveBark() => ActivePoodle switch
        {
            MountId.OlgaOlivia => BarkSetting.BabylonNoise,
            MountId.ClassicWhite or MountId.ClassicSmall => BarkSetting.ClassicA,
            MountId.ClassicYellow => BarkSetting.ClassicAA,
            MountId.Dymond => UserPrefersClassicBark ? BarkSetting.ClassicAA : BarkSetting.Bow,
            _ => UserPrefersClassicBark ? BarkSetting.ClassicA : BarkSetting.Bow
        };

        public void ToggleBarkPreference()
        {
            if (ActivePoodle <= MountId.Abigail)
            {
                UserPrefersClassicBark = !UserPrefersClassicBark;
            }
        }

        public void TransitionZone(ZoneScreen next)
        {
            if (next == ZoneScreen.StorybookDecision)
            {
                Zone = next;
                return;
            }
            if (next == ZoneScreen.StorybookCourse)
            {
                if (!HasSavedPrior)
                {
                    SavedPriorPoodle = ActivePoodle;
                    HasSavedPrior = true;
                }
                ActivePoodle = MountId.Dymond;
                Zone = next;
                return;
            }
            if (next == ZoneScreen.WandasWarpHouse)
            {
                if (HasSavedPrior)
                {
                    ActivePoodle = SavedPriorPoodle;
                    HasSavedPrior = false;
                }
                Zone = next;
                return;
            }
            Zone = next;
        }

        public (bool MovePoodle, bool NavigateUi, uint FocusedCard) RouteArrowKey(int delta)
        {
            bool uiLocked = Zone is ZoneScreen.SelectionMenu or ZoneScreen.StorybookDecision or ZoneScreen.Inventory;
            if (uiLocked)
            {
                int n = (int)CardCount;
                int idx = (((int)FocusedCardIndex + delta) % n + n) % n;
                FocusedCardIndex = (uint)idx;
                return (false, true, FocusedCardIndex);
            }
            return (true, false, FocusedCardIndex);
        }
    }
}

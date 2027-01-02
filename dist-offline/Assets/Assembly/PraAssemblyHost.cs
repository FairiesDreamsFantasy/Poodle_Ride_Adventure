// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Assets.Assembly;

public static class PraAssemblyHost
{
    public const int TargetFps = 60;
    public static int ScaleQ16(int whole) => whole << 16;
}

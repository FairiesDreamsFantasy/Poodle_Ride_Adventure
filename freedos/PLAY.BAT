@ECHO OFF
REM @license SPDX-License-Identifier: GPL-3.0-or-later
REM Poodle Ride Adventure — Pure C FreeDOS Launcher (LFN Poodle_Ride_Adventure.exe + 8.3 PRA.EXE)
REM Zero HTML, Zero JavaScript, Zero Browser dependencies.
ECHO Poodle Ride Adventure (Pure C FreeDOS Edition)
ECHO Zero Interstitial Ads ^| HUD Above Canvas ^| Alt+Shift+F Menu ^| Shift-Z-Z TTS ^| Ctrl+W Exit

IF EXIST A:\DOSLFN.COM A:\DOSLFN.COM
IF EXIST C:\FDOS\BIN\DOSLFN.COM C:\FDOS\BIN\DOSLFN.COM
IF EXIST A:\SBEMU.EXE A:\SBEMU.EXE /OPL3
IF EXIST C:\FDOS\BIN\SBEMU.EXE C:\FDOS\BIN\SBEMU.EXE /OPL3
IF EXIST A:\CWSDPMI.EXE A:\CWSDPMI.EXE -p
IF EXIST C:\FDOS\BIN\CWSDPMI.EXE C:\FDOS\BIN\CWSDPMI.EXE -p

IF EXIST Poodle_Ride_Adventure.exe (
  Poodle_Ride_Adventure.exe
  GOTO :END
)

IF EXIST PRA.EXE (
  PRA.EXE
  GOTO :END
)

ECHO ERROR: Neither Poodle_Ride_Adventure.exe nor PRA.EXE found in current directory.

:END

@ECHO OFF
REM @license SPDX-License-Identifier: GPL-3.0-or-later
REM Poodle Ride Adventure — FreeDOS Launcher (LFN Poodle_Ride_Adventure.exe + 8.3 PRA.EXE)
ECHO Poodle Ride Adventure (FreeDOS Offline Distro)
ECHO Zero Interstitial Ads ^| Alt+Shift+F Menu ^| Shift-Z-Z TTS / Screen Reader

IF EXIST C:\FDOS\BIN\DOSLFN.COM C:\FDOS\BIN\DOSLFN.COM
IF EXIST C:\FDOS\BIN\SBEMU.EXE C:\FDOS\BIN\SBEMU.EXE /OPL3
IF EXIST C:\FDOS\BIN\CWSDPMI.EXE C:\FDOS\BIN\CWSDPMI.EXE -p

IF EXIST Poodle_Ride_Adventure.exe (
  Poodle_Ride_Adventure.exe
  GOTO :END
)

IF EXIST PRA.EXE (
  PRA.EXE
  GOTO :END
)

IF NOT "%PRA_BROWSER%"=="" (
  IF EXIST dist-offline\index.html (
    %PRA_BROWSER% dist-offline\index.html
    GOTO :END
  )
)

ECHO Run Poodle_Ride_Adventure.exe (with DOSLFN) or PRA.EXE (8.3 fallback).

:END

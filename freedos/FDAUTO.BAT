@ECHO OFF
REM @license SPDX-License-Identifier: GPL-3.0-or-later
REM Poodle Ride Adventure — Official Pure-C FreeDOS Live & Installed Startup Script
REM Loads Long File Names (DOSLFN), Sound Blaster (SBEMU), and 32-bit DPMI (CWSDPMI)
REM Supports booting directly from El Torito Floppy (A:\) or Hard Drive (C:\)
ECHO Poodle Ride Adventure — Pure C FreeDOS Boot Sequence
IF EXIST A:\DOSLFN.COM A:\DOSLFN.COM
IF EXIST C:\FDOS\BIN\DOSLFN.COM C:\FDOS\BIN\DOSLFN.COM
IF EXIST A:\SBEMU.EXE A:\SBEMU.EXE /OPL3
IF EXIST C:\FDOS\BIN\SBEMU.EXE C:\FDOS\BIN\SBEMU.EXE /OPL3
IF EXIST A:\CWSDPMI.EXE A:\CWSDPMI.EXE -p
IF EXIST C:\FDOS\BIN\CWSDPMI.EXE C:\FDOS\BIN\CWSDPMI.EXE -p
IF EXIST A:\POODLE\PRA.EXE (
  A:
  CD \POODLE
  IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
  IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE
  GOTO :DONE
)
IF EXIST C:\POODLE\PRA.EXE (
  C:
  CD \POODLE
  IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
  IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE
  GOTO :DONE
)
CD \POODLE
IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE
:DONE

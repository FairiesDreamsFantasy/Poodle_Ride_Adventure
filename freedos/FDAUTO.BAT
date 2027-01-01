@ECHO OFF
REM @license SPDX-License-Identifier: GPL-3.0-or-later
REM Poodle Ride Adventure — Official FreeDOS Live & Installed Startup Script
REM Loads Long File Names (DOSLFN), Sound Blaster (SBEMU), and Large RAM (CWSDPMI)
IF EXIST C:\FDOS\BIN\DOSLFN.COM C:\FDOS\BIN\DOSLFN.COM
IF EXIST C:\FDOS\BIN\SBEMU.EXE C:\FDOS\BIN\SBEMU.EXE /OPL3
IF EXIST C:\FDOS\BIN\CWSDPMI.EXE C:\FDOS\BIN\CWSDPMI.EXE -p
CD \POODLE
IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE

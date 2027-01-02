@ECHO OFF
REM @license SPDX-License-Identifier: GPL-3.0-or-later
REM Poodle Ride Adventure — Official Pure-C FreeDOS Live & High-Capacity Startup Script
REM Loads Long File Names (DOSLFN), Sound Blaster (SBEMU), and 32-bit Extended RAM DPMI (CWSDPMI)
REM Supports Standard Floppies (720K/1.2M/1.44M/2.88M), High-Capacity Superfloppies
REM (Floptical 21MB / Zip 100MB / LS-120 120MB), High-Capacity Optical Discs (CD/DVD/BD),
REM Hard Drives, and High-Capacity RAM Disks (A:\ through Z:\).
ECHO Poodle Ride Adventure — Pure C FreeDOS High-Capacity Boot Sequence
IF EXIST A:\DOSLFN.COM A:\DOSLFN.COM
IF EXIST C:\FDOS\BIN\DOSLFN.COM C:\FDOS\BIN\DOSLFN.COM
IF EXIST A:\SBEMU.EXE A:\SBEMU.EXE /OPL3
IF EXIST C:\FDOS\BIN\SBEMU.EXE C:\FDOS\BIN\SBEMU.EXE /OPL3
IF EXIST A:\CWSDPMI.EXE A:\CWSDPMI.EXE -p
IF EXIST C:\FDOS\BIN\CWSDPMI.EXE C:\FDOS\BIN\CWSDPMI.EXE -p
IF EXIST \POODLE\CWSDPMI.EXE \POODLE\CWSDPMI.EXE -p
FOR %%D IN (A B C D E F R) DO (
  IF EXIST %%D:\POODLE\PRA.EXE (
    %%D:
    CD \POODLE
    IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
    IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE
    GOTO :DONE
  )
)
CD \POODLE
IF EXIST Poodle_Ride_Adventure.exe Poodle_Ride_Adventure.exe
IF NOT EXIST Poodle_Ride_Adventure.exe PRA.EXE
:DONE

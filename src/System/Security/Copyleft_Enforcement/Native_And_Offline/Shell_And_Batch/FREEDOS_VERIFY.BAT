@echo off
REM SPDX-License-Identifier: GPL-3.0-or-later
REM FREEDOS_VERIFY.BAT - FreeDOS / DOS Offline Media & Copyleft Check
REM Ensures writable CD-R/DVD-R backups and OEM FreeDOS discs run DRM-Free.

echo Fairies Dreams ^& Fantasy - FreeDOS Offline Copyleft Check
set FDF_DRM_FOUND=0

if exist $SYS$* set FDF_DRM_FOUND=1
if exist SECDRV.SYS set FDF_DRM_FOUND=1
if exist UA80.SYS set FDF_DRM_FOUND=1
if exist SFDRV01.SYS set FDF_DRM_FOUND=1

if "%FDF_DRM_FOUND%"=="1" goto DRM_BLOCKED

echo Verified clean DRM-Free FreeDOS / writable optical disc medium.
echo Official URL: https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure
goto DONE

:DRM_BLOCKED
echo WARNING: Unauthorized DRM driver detected on this disc/medium.
echo Do not run proprietary DRM/rootkit wrappers. Play DRM-Free for free!

:DONE

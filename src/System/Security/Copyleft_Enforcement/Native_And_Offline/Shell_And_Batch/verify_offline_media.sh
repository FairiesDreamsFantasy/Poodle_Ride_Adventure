#!/usr/bin/env sh
# SPDX-License-Identifier: GPL-3.0-or-later
# verify_offline_media.sh — Portable POSIX Offline Physical Disc & Folder Auditor
# Usage: ./verify_offline_media.sh <mount_or_directory_path> [--oem-skipped]

set -eu

TARGET_DIR="${1:-.}"
OEM_MODE="${2:-}"

if [ ! -d "$TARGET_DIR" ]; then
  echo "ERROR: Directory not found: $TARGET_DIR" >&2
  exit 1
fi

FOUND_DRM=""
for pattern in '$sys$' 'aries.sys' 'secdrv.sys' 'ua80.sys' 'sfdrv' 'sfsync' 'mediamax' 'sbcself' 'denuvo'; do
  MATCH=$(find "$TARGET_DIR" -iname "*$pattern*" 2>/dev/null | head -n 1 || true)
  if [ -n "$MATCH" ]; then
    FOUND_DRM="$FOUND_DRM $MATCH"
  fi
done

if [ -n "$FOUND_DRM" ]; then
  echo "BLOCKED: Unauthorized software/rootkit DRM detected in $TARGET_DIR:$FOUND_DRM" >&2
  echo "Official DRM-Free Source: https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure" >&2
  exit 2
fi

if [ "$OEM_MODE" = "--oem-skipped" ]; then
  echo "OK: OEM Homebrew Disc (protection skipped) verified DRM-Free."
else
  echo "OK: Writable/Offline medium in $TARGET_DIR verified DRM-Free."
fi
exit 0

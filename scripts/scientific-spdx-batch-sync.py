#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Scientific SPDX GPL-3.0-or-later & CC-BY-SA-4.0 Batch Sync Utility
Fairies Dreams & Fantasy

Purpose:
  Closes Apache-2.0 / MIT / unstamped-source loopholes safely without hitting
  GitHub REST API or AI Studio single-push file-count ceilings, and without
  risking runtime stalls. Partitions SPDX `GPL-3.0-or-later` stamping and
  permissive-header replacement into deterministic, cryptographically auditable
  batches (default 350 files per wave).

Usage:
  python3 scripts/scientific-spdx-batch-sync.py status [--batch-size 350]
  python3 scripts/scientific-spdx-batch-sync.py apply [--batch-size 350]
  python3 scripts/scientific-spdx-batch-sync.py apply-all
  python3 scripts/scientific-spdx-batch-sync.py verify
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parent.parent

EXCLUDED_DIRS = {
    "node_modules",
    "dist",
    "Poodle_Ride_Adventure",
    "Poodle_Ride_Adventure_Build",
    "qooble-ryde-epuamtvju",
    ".git",
    ".aistudio",
    "__pycache__",
    ".vite",
}

CODE_EXTENSIONS = {
    ".ts",
    ".tsx",
    ".js",
    ".mjs",
    ".cjs",
    ".c",
    ".h",
    ".cpp",
    ".hpp",
    ".cs",
    ".go",
    ".rs",
    ".py",
    ".sh",
    ".wat",
}

HEADER_SCAN_LINES = 20
TARGET_SPDX = "SPDX-License-Identifier: GPL-3.0-or-later"
BAD_SPDX_PATTERN = re.compile(
    r"SPDX-License-Identifier:\s*(Apache-2\.0|MIT|BSD-[^\s*]+|ISC|Unlicense|GPL-3\.0-only)\b",
    re.IGNORECASE,
)
DEFAULT_BATCH_SIZE = 350

MANIFEST_CHECKS = [
    ("package.json", '"license": "GPL-3.0-or-later"'),
    ("LICENSE", "GNU GENERAL PUBLIC LICENSE"),
    ("LICENSE-CC-BY-SA-4.0", "Attribution-ShareAlike 4.0 International"),
    ("LICENSE.md", "GPL-3.0-or-later"),
    ("LICENSE.md", "CC-BY-SA-4.0"),
    ("vite.config.ts", "SPDX-License-Identifier: GPL-3.0-or-later"),
    (
        "src/System/Security/Copyleft_Enforcement/Native_And_Offline/Rust/Cargo.toml",
        'license = "GPL-3.0-or-later"',
    ),
    (
        "src/System/Security/Copyleft_Enforcement/Native_And_Offline/CSharp/FdfCopyleftCore.csproj",
        "<PackageLicenseExpression>GPL-3.0-or-later</PackageLicenseExpression>",
    ),
]

FORBIDDEN_MANIFEST_SUBSTRINGS = [
    ("LICENSE.md", "Licensed under the MIT License"),
    ("LICENSE.md", "All rights reserved"),
]


def iter_code_files() -> List[Path]:
    """Deterministic, lexicographically sorted walk of project source files."""
    files: List[Path] = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDED_DIRS)
        for name in sorted(filenames):
            p = Path(dirpath) / name
            if p.suffix.lower() in CODE_EXTENSIONS:
                files.append(p)
    return files


def scan_headers() -> Tuple[List[Path], List[Path], List[Path]]:
    """Return (gpl3_aligned, bad_permissive_headers, unstamped_files)."""
    gpl3_aligned: List[Path] = []
    bad_permissive: List[Path] = []
    unstamped: List[Path] = []

    for path in iter_code_files():
        try:
            with path.open("r", encoding="utf-8", errors="strict") as handle:
                head = [handle.readline() for _ in range(HEADER_SCAN_LINES)]
        except (UnicodeDecodeError, OSError):
            continue
        joined = "".join(head)
        if BAD_SPDX_PATTERN.search(joined):
            bad_permissive.append(path)
        elif TARGET_SPDX in joined or "SPDX-License-Identifier: GPL-3.0+" in joined:
            gpl3_aligned.append(path)
        else:
            unstamped.append(path)

    return gpl3_aligned, bad_permissive, unstamped


def format_header_for_extension(ext: str) -> str:
    ext = ext.lower()
    if ext in {".py", ".sh"}:
        return f"# {TARGET_SPDX}\n"
    if ext == ".wat":
        return f";; {TARGET_SPDX}\n"
    if ext == ".rs":
        return f"//! {TARGET_SPDX}\n"
    if ext in {".cs", ".go"}:
        return f"// {TARGET_SPDX}\n"
    return f"/**\n * @license\n * {TARGET_SPDX}\n */\n"


def align_header_in_file(path: Path) -> bool:
    """Upgrade bad SPDX or prepend GPL-3.0-or-later header cleanly (preserving shebangs)."""
    raw = path.read_text(encoding="utf-8")
    lines = raw.splitlines(keepends=True)
    limit = min(HEADER_SCAN_LINES, len(lines))
    changed = False

    for i in range(limit):
        if BAD_SPDX_PATTERN.search(lines[i]):
            lines[i] = BAD_SPDX_PATTERN.sub(TARGET_SPDX, lines[i])
            changed = True

    if changed:
        path.write_text("".join(lines), encoding="utf-8")
        return True

    joined_head = "".join(lines[:limit])
    if TARGET_SPDX in joined_head or "SPDX-License-Identifier: GPL-3.0+" in joined_head:
        return False

    header = format_header_for_extension(path.suffix)
    if lines and lines[0].startswith("#!"):
        new_content = lines[0] + header + "".join(lines[1:])
    else:
        new_content = header + raw
    path.write_text(new_content, encoding="utf-8")
    return True


def compute_path_digest(paths: List[Path]) -> str:
    h = hashlib.sha256()
    for p in paths:
        h.update(p.relative_to(ROOT).as_posix().encode("utf-8"))
        h.update(b"\n")
    return h.hexdigest()[:16]


def get_git_dirty_count() -> int:
    try:
        out = subprocess.check_output(
            ["git", "status", "--porcelain=v1", "-uall"],
            cwd=str(ROOT),
            text=True,
        )
        return sum(1 for line in out.splitlines() if line.strip())
    except Exception:
        return -1


def check_manifests() -> Tuple[bool, List[str]]:
    issues: List[str] = []
    for rel, expected in MANIFEST_CHECKS:
        target = ROOT / rel
        if not target.exists():
            issues.append(f"MISSING manifest: {rel}")
            continue
        text = target.read_text(encoding="utf-8")
        if expected not in text:
            issues.append(f"MISMATCH in {rel}: expected {expected}")
    for rel, forbidden in FORBIDDEN_MANIFEST_SUBSTRINGS:
        target = ROOT / rel
        if target.exists():
            text = target.read_text(encoding="utf-8")
            if forbidden in text:
                issues.append(f"FORBIDDEN loophole in {rel}: found '{forbidden}'")
    return len(issues) == 0, issues


def cmd_status(batch_size: int) -> int:
    gpl3_aligned, bad_permissive, unstamped = scan_headers()
    manifests_ok, manifest_issues = check_manifests()
    pending = bad_permissive + unstamped
    total = len(gpl3_aligned) + len(pending)
    waves = math.ceil(len(pending) / batch_size) if pending else 0
    report = {
        "repository": "Poodle_Ride_Adventure",
        "code_license_target": "GPL-3.0-or-later",
        "asset_license_target": "CC-BY-SA-4.0",
        "spdx_gpl3_aligned": len(gpl3_aligned),
        "spdx_permissive_bad": len(bad_permissive),
        "spdx_unstamped_pending": len(unstamped),
        "spdx_total_code_files": total,
        "alignment_percent": round((len(gpl3_aligned) / total) * 100.0, 2) if total else 100.0,
        "git_dirty_files": get_git_dirty_count(),
        "recommended_batch_size": batch_size,
        "waves_remaining_at_batch_size": waves,
        "pending_manifest_sha256_16": compute_path_digest(pending),
        "package_manifests_aligned": manifests_ok,
        "manifest_issues": manifest_issues,
    }
    print(json.dumps(report, indent=2))
    return 0


def cmd_apply(batch_size: int, apply_all: bool) -> int:
    _, bad_permissive, unstamped = scan_headers()
    pending = bad_permissive + unstamped
    if not pending:
        print("OK: 0 pending permissive/unstamped headers remain. Repository is 100% GPL-3.0-or-later aligned.")
        return 0
    target_batch = pending if apply_all else pending[:batch_size]
    updated: List[Path] = []
    for path in target_batch:
        if align_header_in_file(path):
            updated.append(path)
    remaining_after = len(pending) - len(updated)
    summary = {
        "mode": "apply-all" if apply_all else f"batch-{batch_size}",
        "updated_files": len(updated),
        "first_file": updated[0].relative_to(ROOT).as_posix() if updated else None,
        "last_file": updated[-1].relative_to(ROOT).as_posix() if updated else None,
        "batch_sha256_16": compute_path_digest(updated),
        "remaining_pending_files": remaining_after,
        "git_dirty_files_now": get_git_dirty_count(),
    }
    print(json.dumps(summary, indent=2))
    return 0


def cmd_verify() -> int:
    gpl3_aligned, bad_permissive, unstamped = scan_headers()
    manifests_ok, manifest_issues = check_manifests()
    ok = len(bad_permissive) == 0 and manifests_ok
    result = {
        "verified_no_permissive_loopholes": ok,
        "verified_100pct_files_stamped": ok and len(unstamped) == 0,
        "spdx_gpl3_aligned": len(gpl3_aligned),
        "spdx_permissive_bad": len(bad_permissive),
        "spdx_unstamped_pending": len(unstamped),
        "package_manifests_aligned": manifests_ok,
        "manifest_issues": manifest_issues,
    }
    print(json.dumps(result, indent=2))
    return 0 if ok else 1


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Scientific deterministic SPDX GPL-3.0-or-later batch sync for Poodle Ride Adventure."
    )
    sub = parser.add_subparsers(dest="command", required=True)
    p_status = sub.add_parser("status", help="Inspect exact SPDX alignment and manifest status.")
    p_status.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    p_apply = sub.add_parser("apply", help="Stamp/upgrade the next deterministic batch of GPL-3.0-or-later headers.")
    p_apply.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    sub.add_parser("apply-all", help="Stamp/upgrade all remaining source files (ideal for native local git push).")
    sub.add_parser("verify", help="Exit 0 only if zero permissive SPDX loopholes exist and all manifests are aligned.")
    args = parser.parse_args()

    if args.command == "status":
        return cmd_status(max(1, args.batch_size))
    if args.command == "apply":
        return cmd_apply(max(1, args.batch_size), apply_all=False)
    if args.command == "apply-all":
        return cmd_apply(DEFAULT_BATCH_SIZE, apply_all=True)
    if args.command == "verify":
        return cmd_verify()
    return 2


if __name__ == "__main__":
    sys.exit(main())

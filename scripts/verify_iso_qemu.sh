#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Automated Headless QEMU BIOS & UEFI Boot Verifier
#
# Actually boots every generated ISO inside qemu-system-x86_64 under BOTH:
#   1. Legacy BIOS (SeaBIOS)
#   2. UEFI (OVMF — GNOME Boxes default firmware!)
# Confirms the bootloader, kernel, init, and compiled pure C/C++ game start cleanly
# and emit the verified accessibility & boot markers over the serial console.

set -euo pipefail

ISO_PATH="${1:?Usage: $0 <iso_path> [linux|freedos]}"
ISO_KIND="${2:-linux}"
TIMEOUT_SEC="${3:-120}"

if [ ! -s "${ISO_PATH}" ]; then
  echo "ERROR: ISO not found or empty: ${ISO_PATH}" >&2
  exit 1
fi

OVMF_CODE=""
OVMF_VARS=""
if [ -r /usr/share/OVMF/OVMF_CODE_4M.fd ] && [ -r /usr/share/OVMF/OVMF_VARS_4M.fd ]; then
  OVMF_CODE="/usr/share/OVMF/OVMF_CODE_4M.fd"
  OVMF_VARS="/usr/share/OVMF/OVMF_VARS_4M.fd"
elif [ -r /usr/share/OVMF/OVMF_CODE.fd ] && [ -r /usr/share/OVMF/OVMF_VARS.fd ]; then
  OVMF_CODE="/usr/share/OVMF/OVMF_CODE.fd"
  OVMF_VARS="/usr/share/OVMF/OVMF_VARS.fd"
elif [ -r /usr/share/ovmf/OVMF.fd ]; then
  OVMF_CODE="/usr/share/ovmf/OVMF.fd"
fi

run_qemu_boot_check() {
  local mode="$1"
  local expected_marker="$2"
  local log_file
  local err_file
  local vars_tmp=""
  log_file="$(mktemp "${TMPDIR:-/tmp}/pra-qemu-${mode}.XXXXXX.log")"
  err_file="$(mktemp "${TMPDIR:-/tmp}/pra-qemu-${mode}.XXXXXX.err")"

  local accel_label="TCG"
  local accel_args=(-accel tcg)
  if [ -r /dev/kvm ] && [ -w /dev/kvm ]; then
    accel_label="KVM+TCG"
    accel_args=(-accel kvm -accel tcg)
  fi

  local qemu_args=(
    "${accel_args[@]}"
    -m 1024
    -smp 2
    -cdrom "${ISO_PATH}"
    -boot d
    -display none
    -serial "file:${log_file}"
    -monitor none
    -no-reboot
  )

  if [ "${mode}" = "uefi" ]; then
    if [ -z "${OVMF_CODE}" ]; then
      echo "ERROR: OVMF UEFI firmware not found for UEFI boot verification!" >&2
      rm -f "${log_file}" "${err_file}"
      return 1
    fi
    if [ -n "${OVMF_VARS}" ]; then
      vars_tmp="$(mktemp "${TMPDIR:-/tmp}/pra-ovmf-vars.XXXXXX.fd")"
      cp -f "${OVMF_VARS}" "${vars_tmp}"
      qemu_args+=(
        -drive "if=pflash,format=raw,readonly=on,file=${OVMF_CODE}"
        -drive "if=pflash,format=raw,file=${vars_tmp}"
      )
    else
      qemu_args+=(-bios "${OVMF_CODE}")
    fi
  fi

  echo "=== Booting $(basename "${ISO_PATH}") in QEMU (${mode^^}, accel=${accel_label}) expecting '${expected_marker}' (timeout ${TIMEOUT_SEC}s) ==="
  qemu-system-x86_64 "${qemu_args[@]}" >/dev/null 2>"${err_file}" &
  local qpid=$!

  local elapsed=0
  local matched=0
  while [ "${elapsed}" -lt "${TIMEOUT_SEC}" ]; do
    if grep -q "${expected_marker}" "${log_file}" 2>/dev/null; then
      matched=1
      break
    fi
    if ! kill -0 "${qpid}" 2>/dev/null; then
      break
    fi
    sleep 1
    elapsed=$((elapsed + 1))
  done

  kill -TERM "${qpid}" 2>/dev/null || true
  wait "${qpid}" 2>/dev/null || true
  [ -n "${vars_tmp}" ] && rm -f "${vars_tmp}"

  echo "--- QEMU ${mode^^} Serial Boot Output (last 35 lines) ---"
  tail -n 35 "${log_file}" || true
  echo "-------------------------------------------------------"

  if [ "${matched}" -ne 1 ]; then
    echo "--- QEMU ${mode^^} Diagnostics (stderr) ---" >&2
    cat "${err_file}" >&2 || true
    echo "❌ FAIL: $(basename "${ISO_PATH}") failed to emit '${expected_marker}' under QEMU ${mode^^} within ${TIMEOUT_SEC}s!" >&2
    rm -f "${log_file}" "${err_file}"
    return 1
  fi

  if ! grep -q "PRA_A11Y_OK" "${log_file}" 2>/dev/null; then
    echo "❌ FAIL: $(basename "${ISO_PATH}") booted under ${mode^^} but missed PRA_A11Y_OK accessibility check!" >&2
    rm -f "${log_file}" "${err_file}"
    return 1
  fi

  echo "✅ PASS: $(basename "${ISO_PATH}") booted cleanly under QEMU ${mode^^} in ${elapsed}s with verified accessibility!"
  rm -f "${log_file}" "${err_file}"
  return 0
}

if [ "${ISO_KIND}" = "freedos" ]; then
  run_qemu_boot_check "bios" "PRA_FREEDOS_BOOT_OK"
  run_qemu_boot_check "uefi" "PRA_LIVE_ISO_READY"
else
  run_qemu_boot_check "bios" "PRA_LIVE_ISO_READY"
  run_qemu_boot_check "uefi" "PRA_LIVE_ISO_READY"
fi

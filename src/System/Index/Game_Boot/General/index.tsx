/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Game Boot Core
 * Ultra-scientific initialization sequence and firmware emulation metadata.
 */

import { warmAllCanonicalKernels } from '../../../Polyglot/CanonicalKernelHub';
import { cpu } from '../../../Hardware_Virtualization/CPU';
import { ram } from '../../../Hardware_Virtualization/RAM';
import { gpu } from '../../../Hardware_Virtualization/GPU';
import { videoCard } from '../../../Hardware_Virtualization/Video_Card';
import { soundCard } from '../../../Hardware_Virtualization/Sound_Card';
import { hdmiCard } from '../../../Hardware_Virtualization/HDMI_Card';

export enum BootPhase {
  FIRMWARE_CHECK = 'FIRMWARE_CHECK',
  HARDWARE_VIRTUALIZATION = 'HARDWARE_VIRTUALIZATION',
  REGISTRY_MOUNT = 'REGISTRY_MOUNT',
  ENGINE_IGNITION = 'ENGINE_IGNITION',
  READY = 'READY'
}

export const GAME_BOOT_METADATA = {
  biosVersion: '4.2.0-SCIENTIFIC',
  secureBoot: true,
  hardwareAcceleration: 'ENABLED',
  virtualizationLayer: 'ULTRA_BROAD'
};

/**
 * Validates the scientific integrity of the system environment,
 * warms all 4 canonical WebAssembly micro-kernels, and initializes
 * hardware virtualization singletons.
 */
export function executeScientificBootSequence(): BootPhase {
  // Phase 1: Warm all 4 canonical WebAssembly kernels (single-flight)
  void warmAllCanonicalKernels();

  // Phase 2: Verify & prime Hardware Virtualization singletons (zero-fallback)
  if (!cpu || !ram || !gpu || !videoCard || !soundCard || !hdmiCard) {
    throw new Error('[Game Boot] Critical Hardware Virtualization subsystem missing.');
  }
  ram.monitorUsage();
  cpu.getTelemetry();
  gpu.getTelemetry();
  videoCard.getTelemetry();
  soundCard.getTelemetry();
  hdmiCard.getTelemetry();

  return BootPhase.READY;
}

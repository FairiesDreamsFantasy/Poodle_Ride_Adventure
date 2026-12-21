/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ShannonWhiteRegistryGeneral } from "./General";
export * from "./General";
export * from "./POV";

export const ShannonWhiteRiderRegistry = {
  ...ShannonWhiteRegistryGeneral,
};
export const ShannonRiderRegistry = ShannonWhiteRiderRegistry;

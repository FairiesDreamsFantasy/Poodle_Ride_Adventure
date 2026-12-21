/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SeanWhiteRegistryGeneral } from "./General";
export * from "./General";
export * from "./POV";

export const SeanWhiteRiderRegistry = {
  ...SeanWhiteRegistryGeneral,
};
export const SeanRiderRegistry = SeanWhiteRiderRegistry;

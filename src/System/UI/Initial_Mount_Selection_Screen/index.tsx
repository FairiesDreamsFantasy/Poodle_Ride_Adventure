/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import {
  CRAFTED_INITIAL_MOUNTS,
  CLASSIC_INITIAL_MOUNTS,
  UNCATEGORIZED_INITIAL_MOUNTS,
  CUSTOM_INITIAL_MOUNTS,
} from './Animal';
import { InitialMountSelectionHeader } from './Header';
import { InitialMountSelectionMain } from './Main';
import { InitialMountSelectionFooter } from './Footer';

export * from './Header';
export * from './Tabs';
export * from './Animal';
export * from './Pagination';
export * from './Description';
export * from './Main';
export * from './Footer';

export const ALL_INITIAL_MOUNTS: MountSelectionDescriptor[] = [
  ...CRAFTED_INITIAL_MOUNTS,
  ...CLASSIC_INITIAL_MOUNTS,
  ...UNCATEGORIZED_INITIAL_MOUNTS,
  ...CUSTOM_INITIAL_MOUNTS,
];

export function findInitialMountByName(nameOrId?: string): MountSelectionDescriptor {
  const normalized = String(nameOrId || '').trim().toLowerCase();
  if (normalized === 'white poodle' || normalized === 'classic white poodle' || normalized === 'white_poodle') {
    return CLASSIC_INITIAL_MOUNTS[0];
  }
  return (
    ALL_INITIAL_MOUNTS.find(
      (m) => m.name.toLowerCase() === normalized || m.id.toLowerCase() === normalized
    ) || CRAFTED_INITIAL_MOUNTS[0]
  );
}

export interface InitialMountSelectionScreenProps {
  selectedMountNameOrId: string;
  selectedRiderName?: string;
  audio: any;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
  onGoBack: () => void;
  onRideNow: () => void;
  onBackToLanding: () => void;
}

/**
 * Silent, screen-reader-friendly Initial Mount Selection Screen adopted from Opossum Ride Adventure.
 * Uses exact HTML layout structure: <header id="header"> -> <main id="Main"> -> <footer id="Footer">.
 * Never auto-speaks via TTS; activating a poodle button plays its authentic bark (BOW for modern crafted, Classic_A for classic).
 */
export const InitialMountSelectionScreen: React.FC<InitialMountSelectionScreenProps> = ({
  selectedMountNameOrId,
  selectedRiderName,
  audio,
  onSelectMount,
  onGoBack,
  onRideNow,
  onBackToLanding,
}) => {
  const selectedMount = findInitialMountByName(selectedMountNameOrId);

  return (
    <div
      id="Initial_Mount_Selection_Screen"
      className="min-h-screen w-full bg-black text-stone-100 flex flex-col p-4 md:p-8 font-sans overflow-y-auto"
    >
      <InitialMountSelectionHeader onBackToLanding={onBackToLanding} />
      <InitialMountSelectionMain
        selectedMount={selectedMount}
        selectedRiderName={selectedRiderName}
        audio={audio}
        onSelectMount={onSelectMount}
        onGoBack={onGoBack}
        onRideNow={onRideNow}
      />
      <InitialMountSelectionFooter />
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { RiderCharacter } from '@/src/types';
import { ALL_SELECTABLE_RIDERS, FAIRY_RIDER, findRiderByNameOrId } from '@/src/Characters/Riders';
import { RiderSelectionHeader } from './Header';
import { RiderSelectionMain } from './Main';
import { RiderSelectionFooter } from './Footer';

export * from './Header';
export * from './Tabs';
export * from './Babylon-Free';
export * from './Uncategorized';
export * from './Pagination';
export * from './Description';
export * from './Main';
export * from './Footer';

export interface RiderSelectionScreenProps {
  selectedRiderNameOrId: string;
  onSelectRider: (rider: RiderCharacter) => void;
  onNext: () => void;
  onBackToLanding: () => void;
}

/**
 * Silent, screen-reader-friendly Rider Selection Screen adopted from Opossum Ride Adventure.
 * Uses exact HTML layout structure: <header id="header"> -> <main id="Main"> -> <footer id="Footer">.
 * Never auto-speaks via TTS.
 */
export const RiderSelectionScreen: React.FC<RiderSelectionScreenProps> = ({
  selectedRiderNameOrId,
  onSelectRider,
  onNext,
  onBackToLanding,
}) => {
  const selectedRider =
    findRiderByNameOrId(selectedRiderNameOrId) ||
    ALL_SELECTABLE_RIDERS[0] ||
    FAIRY_RIDER;

  return (
    <div
      id="Rider_Selection_Screen"
      className="min-h-screen w-full bg-black text-stone-100 flex flex-col p-4 md:p-8 font-sans overflow-y-auto"
    >
      <RiderSelectionHeader onBackToLanding={onBackToLanding} />
      <RiderSelectionMain
        selectedRider={selectedRider}
        onSelectRider={onSelectRider}
        onNext={onNext}
      />
      <RiderSelectionFooter />
    </div>
  );
};

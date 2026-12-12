/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RiderCharacter } from '@/src/types';
import { RIDER_CHARACTERS, FAIRY_RIDER } from '@/src/Characters/Riders/Index';
import { RiderFilterAI } from '@/src/System/AI/In-Game/Category/UI/Rider_Selection_Screen/RiderFilterAI';
import { RiderSelectionHeader } from './Header';
import { RiderSelectionMain } from './Main';
import { RiderSelectionFooter } from './Footer';

export * from './Header';
export * from './Main';
export * from './Footer';
export * from './Tab_Control';
export * from './Babylon-Free';
export * from './Not_Yet_Categorized';

export interface RiderSelectionScreenProps {
  onSelectRider: (rider: RiderCharacter) => void;
  onBack: () => void;
  initialSelectedRider?: RiderCharacter | null;
}

/**
 * Rider Selection Screen
 * Enforces SILENT SCREENS policy (does NOT auto-speak TTS).
 * Features Babylon-Free sorted riders in an 8x6 checked quilt grid.
 */
export const RiderSelectionScreen: React.FC<RiderSelectionScreenProps> = ({
  onSelectRider,
  onBack,
  initialSelectedRider
}) => {
  const babylonFreeRiders = RiderFilterAI.getBabylonFreeRiders();
  const uncategorizedRiders = RiderFilterAI.getNotYetCategorizedRiders();

  const [selectedRider, setSelectedRider] = useState<RiderCharacter>(
    initialSelectedRider || babylonFreeRiders[0] || FAIRY_RIDER
  );

  const handleNext = () => {
    onSelectRider(selectedRider);
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-black via-neutral-950 to-stone-950 text-white font-sans flex flex-col p-4 md:p-8 relative overflow-hidden"
      id="Rider_Selection_Screen"
    >
      <div className="relative z-10 flex flex-col flex-grow">
        <RiderSelectionHeader onBack={onBack} />
        <RiderSelectionMain
          babylonFreeRiders={babylonFreeRiders}
          uncategorizedRiders={uncategorizedRiders}
          selectedRider={selectedRider}
          onSelectRider={setSelectedRider}
          onNext={handleNext}
        />
        <RiderSelectionFooter />
      </div>
    </div>
  );
};

export default RiderSelectionScreen;

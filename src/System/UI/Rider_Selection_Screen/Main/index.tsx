/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useMemo, useState } from 'react';
import type { RiderCharacter } from '@/src/types';
import {
  ALL_SELECTABLE_RIDERS,
  RIDER_CHARACTERS,
  UNCATEGORIZED_RIDER_CHARACTERS,
} from '@/src/Characters/Riders';
import {
  RiderSelectionTab,
  RIDER_SELECTION_QUILT_CONFIG,
  filterRidersByTab,
  paginateSelectionItems,
} from '@/src/System/AI/Category/UI/RiderSelectionAI';
import { RiderSelectionTabs } from '../Tabs';
import { BabylonFreeRiderGrid } from '../Babylon-Free';
import { UncategorizedRiderGrid } from '../Uncategorized';
import { RiderSelectionPagination } from '../Pagination';
import { RiderDescriptionPanel } from '../Description';

export interface RiderSelectionMainProps {
  selectedRider: RiderCharacter;
  onSelectRider: (rider: RiderCharacter) => void;
  onNext: () => void;
}

export const RiderSelectionMain: React.FC<RiderSelectionMainProps> = ({
  selectedRider,
  onSelectRider,
  onNext,
}) => {
  const initialTab: RiderSelectionTab = selectedRider.isBabylonFree
    ? 'Babylon-Free'
    : 'Uncategorized';
  const [activeTab, setActiveTab] = useState<RiderSelectionTab>(initialTab);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filteredRiders = useMemo(
    () => filterRidersByTab(ALL_SELECTABLE_RIDERS, activeTab),
    [activeTab]
  );

  const { pageItems, totalPages, safePage, visiblePages } = useMemo(
    () =>
      paginateSelectionItems(
        filteredRiders,
        currentPage,
        RIDER_SELECTION_QUILT_CONFIG.pageSize
      ),
    [filteredRiders, currentPage]
  );

  const handleTabChange = (nextTab: RiderSelectionTab) => {
    setActiveTab(nextTab);
    setCurrentPage(1);
    const nextList = filterRidersByTab(ALL_SELECTABLE_RIDERS, nextTab);
    if (nextList.length > 0 && !nextList.some((r) => r.id === selectedRider.id)) {
      onSelectRider(nextList[0]);
    }
  };

  return (
    <main id="Main" className="w-full max-w-6xl mx-auto flex-1 space-y-6">
      <h2 className="text-3xl font-black text-center uppercase tracking-tight text-pink-300">
        Choose Your Rider
      </h2>

      <RiderSelectionTabs
        activeTab={activeTab}
        babylonFreeCount={RIDER_CHARACTERS.length}
        uncategorizedCount={UNCATEGORIZED_RIDER_CHARACTERS.length}
        onTabChange={handleTabChange}
      />

      {activeTab === 'Babylon-Free' ? (
        <BabylonFreeRiderGrid
          riders={pageItems}
          selectedRiderId={selectedRider.id}
          onSelect={onSelectRider}
        />
      ) : (
        <UncategorizedRiderGrid
          riders={pageItems}
          selectedRiderId={selectedRider.id}
          onSelect={onSelectRider}
        />
      )}

      <RiderSelectionPagination
        currentPage={safePage}
        totalPages={totalPages}
        visiblePages={visiblePages}
        onPageChange={setCurrentPage}
      />

      <RiderDescriptionPanel rider={selectedRider} />

      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-pink-600 hover:bg-pink-500 text-white font-black uppercase tracking-wider rounded-full text-lg shadow-lg shadow-pink-600/25 transition-all active:scale-95 cursor-pointer"
        >
          Next&gt;
        </button>
      </div>
    </main>
  );
};

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useMemo, useState } from 'react';
import {
  MOUNT_SELECTION_PAGE_SIZE,
  MountSelectionDescriptor,
  MountSelectionTab,
  buildMountBarkRequest,
  filterMountsByTab,
} from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import { paginateSelectionItems } from '@/src/System/AI/Category/UI/RiderSelectionAI';
import {
  CRAFTED_INITIAL_MOUNTS,
  CLASSIC_INITIAL_MOUNTS,
  UNCATEGORIZED_INITIAL_MOUNTS,
  CUSTOM_INITIAL_MOUNTS,
  CraftedMountGrid,
  ClassicMountGrid,
  UncategorizedMountGrid,
  CustomMountGrid,
} from '../Animal';
import { InitialMountSelectionTabs } from '../Tabs';
import { InitialMountSelectionPagination } from '../Pagination';
import { MountDescriptionPanel } from '../Description';

export interface InitialMountSelectionMainProps {
  selectedMount: MountSelectionDescriptor;
  selectedRiderName?: string;
  audio: any;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
  onGoBack: () => void;
  onRideNow: () => void;
}

export const InitialMountSelectionMain: React.FC<InitialMountSelectionMainProps> = ({
  selectedMount,
  selectedRiderName,
  audio,
  onSelectMount,
  onGoBack,
  onRideNow,
}) => {
  const [activeTab, setActiveTab] = useState<MountSelectionTab>(selectedMount.category);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const allMounts = useMemo(
    () => [
      ...CRAFTED_INITIAL_MOUNTS,
      ...CLASSIC_INITIAL_MOUNTS,
      ...UNCATEGORIZED_INITIAL_MOUNTS,
      ...CUSTOM_INITIAL_MOUNTS,
    ],
    []
  );

  const filteredMounts = useMemo(
    () => filterMountsByTab(allMounts, activeTab),
    [allMounts, activeTab]
  );

  const { pageItems, totalPages, safePage, visiblePages } = useMemo(
    () => paginateSelectionItems(filteredMounts, currentPage, MOUNT_SELECTION_PAGE_SIZE),
    [filteredMounts, currentPage]
  );

  const handleMountButtonActivate = (mount: MountSelectionDescriptor) => {
    onSelectMount(mount);
    const barkRequest = buildMountBarkRequest(mount);
    if (barkRequest.canPlayOrdinaryBark && audio) {
      try {
        audio.unlock?.();
        audio.init?.();
        audio.playOlgaOrdinaryBark?.(0, 0, 0, 'Foyer');
      } catch (err) {
        console.error('Initial mount ordinary bark preview failed:', err);
      }
    } else if (barkRequest.canPlayElegantBark && audio) {
      try {
        audio.unlock?.();
        audio.init?.();
        audio.playPoodleBark?.(0, 0, 0, 'Foyer', barkRequest.animalKey, barkRequest.barkType);
      } catch (err) {
        console.error('Initial mount bark preview failed:', err);
      }
    }
  };

  const handleRideNowClick = () => {
    try {
      audio?.unlock?.();
    } catch {
      // Non-fatal
    }
    onRideNow();
  };

  const handleTabChange = (nextTab: MountSelectionTab) => {
    setActiveTab(nextTab);
    setCurrentPage(1);
    const nextList = filterMountsByTab(allMounts, nextTab);
    if (nextList.length > 0 && !nextList.some((m) => m.id === selectedMount.id)) {
      onSelectMount(nextList[0]);
    }
  };

  return (
    <main id="Main" className="w-full max-w-6xl mx-auto flex-1 space-y-4 md:space-y-6 pb-4">
      <h2 className="text-2xl sm:text-3xl font-black text-center uppercase tracking-tight text-pink-300">
        Pick A Mount To Ride
      </h2>

      <InitialMountSelectionTabs
        activeTab={activeTab}
        craftedCount={CRAFTED_INITIAL_MOUNTS.length}
        classicCount={CLASSIC_INITIAL_MOUNTS.length}
        uncategorizedCount={UNCATEGORIZED_INITIAL_MOUNTS.length}
        customCount={CUSTOM_INITIAL_MOUNTS.length}
        onTabChange={handleTabChange}
      />

      {activeTab === 'Crafted' && (
        <CraftedMountGrid
          mounts={pageItems}
          selectedMountId={selectedMount.id}
          onSelectMount={handleMountButtonActivate}
        />
      )}

      {activeTab === 'Classic' && (
        <ClassicMountGrid
          mounts={pageItems}
          selectedMountId={selectedMount.id}
          onSelectMount={handleMountButtonActivate}
        />
      )}

      {activeTab === 'Uncategorized' && (
        <UncategorizedMountGrid
          mounts={pageItems}
          selectedMountId={selectedMount.id}
          onSelectMount={handleMountButtonActivate}
        />
      )}

      {activeTab === 'Custom' && (
        <CustomMountGrid
          mounts={pageItems}
          selectedMountId={selectedMount.id}
          onSelectMount={handleMountButtonActivate}
        />
      )}

      <InitialMountSelectionPagination
        currentPage={safePage}
        totalPages={totalPages}
        visiblePages={visiblePages}
        onPageChange={setCurrentPage}
      />

      <MountDescriptionPanel mount={selectedMount} selectedRiderName={selectedRiderName} />

      <div className="sticky bottom-0 z-20 -mx-4 px-4 py-3 bg-black/95 backdrop-blur-md border-t border-pink-900/40 flex items-center justify-between gap-3 md:static md:mx-0 md:px-0 md:py-0 md:pt-4 md:bg-transparent md:border-0">
        <button
          type="button"
          onClick={onGoBack}
          className="min-h-[48px] px-5 sm:px-7 py-3 bg-zinc-900 hover:bg-zinc-800 text-stone-100 border border-pink-900/60 font-bold uppercase tracking-wider rounded-full text-sm sm:text-base transition-all active:scale-95 cursor-pointer"
        >
          &lt; Go Back
        </button>
        <button
          type="button"
          onClick={handleRideNowClick}
          className="flex-1 sm:flex-initial min-h-[48px] px-7 sm:px-9 py-3 bg-pink-600 hover:bg-pink-500 text-white font-black uppercase tracking-wider rounded-full text-base sm:text-lg shadow-lg shadow-pink-600/25 transition-all active:scale-95 cursor-pointer"
        >
          Ride Now
        </button>
      </div>
    </main>
  );
};

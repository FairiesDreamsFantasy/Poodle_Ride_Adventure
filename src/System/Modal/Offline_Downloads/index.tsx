/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Monitor, Globe, FileJson, ShieldCheck } from 'lucide-react';
import {
  OFFLINE_DOWNLOAD_API,
  OFFLINE_DOWNLOAD_PLATFORMS,
  OFFLINE_DOWNLOAD_MODAL_COPY,
  findOfflineDownloadTarget,
  type DownloadIconKey,
  type DownloadPlatformId,
} from '@/src/System/Registry/Landing_Page/Offline_Downloads';

interface OfflineDownloadsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ICON_COMPONENTS: Record<DownloadIconKey, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  monitor: Monitor,
  globe: Globe,
  'file-json': FileJson,
};

function resolveApiUrl(endpoint: string): string {
  const pathname = window.location.pathname;
  const basePath = pathname.endsWith('/')
    ? pathname
    : pathname.substring(0, pathname.lastIndexOf('/') + 1);
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.substring(1) : endpoint;
  return basePath + cleanEndpoint;
}

export const OfflineDownloadsModal: React.FC<OfflineDownloadsModalProps> = ({ isOpen, onClose }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadText, setDownloadText] = useState<string>(OFFLINE_DOWNLOAD_MODAL_COPY.defaultPrimaryCta);
  const [activePlatform, setActivePlatform] = useState<DownloadPlatformId | null>(null);
  const [sourceStats, setSourceStats] = useState<{ totalFiles: number; srcFiles: number } | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const pollAttemptsRef = useRef<number>(0);

  const clearBuildPoller = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    pollAttemptsRef.current = 0;
  }, []);

  // Ensure active build polling is cleaned up on modal close or component unmount
  useEffect(() => {
    if (!isOpen) {
      clearBuildPoller();
      setIsDownloading(false);
      setActivePlatform(null);
      setDownloadText(OFFLINE_DOWNLOAD_MODAL_COPY.defaultPrimaryCta);
      return;
    }

    let cancelled = false;
    fetch(resolveApiUrl(OFFLINE_DOWNLOAD_API.sourceIntegritySummary))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.totalFiles === 'number') {
          setSourceStats({ totalFiles: data.totalFiles, srcFiles: data.srcFiles });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      clearBuildPoller();
    };
  }, [isOpen, clearBuildPoller]);

  const handleDownloadPlatform = useCallback(
    (platformId: DownloadPlatformId) => {
      if (isDownloading) return;

      const target = findOfflineDownloadTarget(platformId);
      if (!target) return;

      if (target.deliveryMode === 'direct-source') {
        window.location.href = resolveApiUrl(OFFLINE_DOWNLOAD_API.downloadSource);
        return;
      }

      clearBuildPoller();
      setIsDownloading(true);
      setActivePlatform(platformId);
      setDownloadText(`Compiling for ${target.shortLabel}...`);

      fetch(resolveApiUrl(OFFLINE_DOWNLOAD_API.buildProductionTrigger)).catch((err) => {
        console.error('Failed to trigger production build:', err);
      });

      pollTimerRef.current = window.setInterval(async () => {
        pollAttemptsRef.current += 1;
        if (pollAttemptsRef.current > OFFLINE_DOWNLOAD_API.maxPollAttempts) {
          clearBuildPoller();
          setIsDownloading(false);
          setActivePlatform(null);
          setDownloadText('Build timed out — retry');
          return;
        }

        try {
          const res = await fetch(resolveApiUrl(OFFLINE_DOWNLOAD_API.buildProductionStatus));
          if (!res.ok) return;
          const text = await res.text();
          let data: {
            zipExists?: boolean;
            isBuilding?: boolean;
            progress?: string;
            error?: string;
          };
          try {
            data = JSON.parse(text);
          } catch {
            // Ignore transient proxy responses during dev server reloads
            return;
          }

          if (data.progress === 'packaging') {
            setDownloadText(`Packaging ${target.shortLabel} ZIP...`);
          }

          if (data.zipExists && !data.isBuilding && data.progress === 'ready') {
            clearBuildPoller();
            setIsDownloading(false);
            setActivePlatform(null);
            setDownloadText(OFFLINE_DOWNLOAD_MODAL_COPY.defaultPrimaryCta);
            window.location.href = resolveApiUrl(
              `${OFFLINE_DOWNLOAD_API.downloadProductionBase}?platform=${encodeURIComponent(platformId)}`
            );
          } else if (data.progress === 'failed') {
            clearBuildPoller();
            setIsDownloading(false);
            setActivePlatform(null);
            setDownloadText('Build failed — retry');
            console.error('Build failed: ' + (data.error || 'Unknown error'));
          }
        } catch {
          // Transient network error; wait for next poll cycle up to maxPollAttempts
        }
      }, OFFLINE_DOWNLOAD_API.pollIntervalMs);
    },
    [isDownloading, clearBuildPoller]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          id="downloads-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="downloads-modal-title"
          aria-describedby="downloads-modal-desc"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-5xl bg-[#111] border border-[#333] rounded-3xl shadow-2xl shadow-black/50 overflow-hidden flex flex-col max-h-[95vh]"
            id="downloads-modal-container"
          >
            {/* Header */}
            <div
              className="p-8 border-b border-[#333] flex items-center justify-between bg-gradient-to-r from-[#1a1a1a] to-[#111]"
              id="downloads-modal-header"
            >
              <div>
                <h2
                  className="text-3xl font-black text-white tracking-tight mb-2 flex items-center gap-3"
                  id="downloads-modal-title"
                >
                  <Download className="text-emerald-500" size={32} aria-hidden="true" />
                  {OFFLINE_DOWNLOAD_MODAL_COPY.title}
                </h2>
                <p className="text-gray-400 font-medium" id="downloads-modal-desc">
                  {OFFLINE_DOWNLOAD_MODAL_COPY.subtitle}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
                id="downloads-modal-close"
                aria-label="Close offline downloads dialog"
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>

            {/* Main Content Area */}
            <div
              className="p-8 overflow-y-auto space-y-8 max-h-[calc(95vh-240px)]"
              id="downloads-modal-body"
            >
              {/* Central Direct Compilation Prompt */}
              <div className="p-6 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                  <h3 className="text-white font-bold text-lg flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                    {OFFLINE_DOWNLOAD_MODAL_COPY.compilerHeading}
                  </h3>
                  <p className="text-gray-400 text-sm max-w-2xl">
                    {OFFLINE_DOWNLOAD_MODAL_COPY.compilerDescription}
                  </p>
                </div>
                <button
                  onClick={() => handleDownloadPlatform('web')}
                  disabled={isDownloading}
                  className={`w-full md:w-auto px-8 py-4 ${
                    isDownloading
                      ? 'bg-zinc-700 text-zinc-400'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  } font-black text-base uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-500 flex items-center justify-center gap-3`}
                  aria-label="Compile and Download Production ZIP file"
                >
                  <Download size={20} aria-hidden="true" />
                  {downloadText}
                </button>
              </div>

              <div>
                <h3 className="font-extrabold mb-4 uppercase text-zinc-400 text-xs tracking-widest">
                  {OFFLINE_DOWNLOAD_MODAL_COPY.sectionHeading}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {OFFLINE_DOWNLOAD_PLATFORMS.map((opt) => {
                    const IconComponent = ICON_COMPONENTS[opt.iconKey];
                    const isCurrentActive = activePlatform === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`flex flex-col p-6 bg-[#1a1a1a] rounded-2xl border border-[#333] ${opt.accentHoverBorderClass} transition-all group relative overflow-hidden`}
                      >
                        <div className="flex gap-4 items-start mb-4">
                          <div className="p-3 bg-zinc-800/80 rounded-xl w-fit">
                            <IconComponent className={`${opt.accentTextClass} w-6 h-6`} aria-hidden={true} />
                          </div>
                          <div>
                            <span className={`text-[10px] font-mono ${opt.accentBadgeClass} uppercase tracking-widest font-bold`}>
                              {opt.badgeLabel}
                            </span>
                            <h4 className="text-white font-bold text-base mt-0.5">{opt.title}</h4>
                          </div>
                        </div>

                        <p className="text-gray-400 text-xs leading-relaxed mb-6 flex-grow">{opt.description}</p>

                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#222]">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                            {opt.deliveryMode === 'direct-source' && sourceStats
                              ? `Verified: ${sourceStats.totalFiles.toLocaleString()} Files (${sourceStats.srcFiles.toLocaleString()} in src/)`
                              : `Package: ${opt.sizeLabel}`}
                          </span>
                          <button
                            onClick={() => handleDownloadPlatform(opt.id)}
                            disabled={isDownloading}
                            className={`px-4 py-2 ${
                              isCurrentActive
                                ? 'bg-emerald-700 text-white'
                                : 'bg-zinc-800 hover:bg-emerald-600 text-white'
                            } text-xs font-bold rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 flex items-center gap-1.5`}
                            aria-label={opt.ariaLabel}
                          >
                            <Download size={14} aria-hidden="true" />
                            <span>{isCurrentActive ? 'Compiling...' : opt.ctaLabel}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="px-8 py-6 bg-[#1a1a1a] border-t border-[#333] flex flex-wrap gap-6 items-center justify-between"
              id="downloads-modal-footer"
            >
              <div className="flex items-center gap-3 text-gray-400">
                <ShieldCheck size={18} className="text-emerald-500/50" aria-hidden="true" />
                <span className="text-xs">{OFFLINE_DOWNLOAD_MODAL_COPY.footerSummary}</span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-transparent text-gray-400 font-bold hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 rounded-lg"
                  aria-label="Cancel and close offline downloads"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownloadPlatform('web')}
                  disabled={isDownloading}
                  className={`px-8 py-2 ${
                    isDownloading
                      ? 'bg-zinc-700 text-zinc-400'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  } font-bold rounded-xl transition-all transform active:scale-95 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                  aria-label="Generate Production ZIP"
                >
                  {isDownloading ? 'Compiling...' : 'Compile & Download'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Landing_Page/Offline_Downloads/DownloadCatalogRegistry.ts
 *
 * Single Source of Truth for Offline Download Targets, API Endpoints,
 * Archive Naming Algebra, and Polling Safety Constants.
 * Shared across OfflineDownloadsModal and server.ts to eliminate hardcoded
 * platform arrays and duplicated server-side filename switch/if chains.
 */

export type DownloadPlatformId = 'windows' | 'mac' | 'linux' | 'freedos' | 'web' | 'source';
export type DownloadIconKey = 'monitor' | 'globe' | 'file-json';
export type DownloadDeliveryMode = 'compiled-production' | 'direct-source';

export interface OfflineDownloadTarget {
  id: DownloadPlatformId;
  shortLabel: string;
  title: string;
  description: string;
  iconKey: DownloadIconKey;
  badgeLabel: string;
  sizeLabel: string;
  deliveryMode: DownloadDeliveryMode;
  archiveSuffix: string;
  aliases: string[];
  accentTextClass: string;
  accentBadgeClass: string;
  accentHoverBorderClass: string;
  ariaLabel: string;
  ctaLabel: string;
}

export const OFFLINE_DOWNLOAD_API = {
  sourceIntegritySummary: '/api/source-integrity-summary',
  buildProductionTrigger: '/api/build-production-trigger?force=true',
  buildProductionStatus: '/api/build-production-status',
  downloadProductionBase: '/api/download-production',
  downloadSource: '/api/download-source',
  pollIntervalMs: 2000,
  maxPollAttempts: 120,
} as const;

export const OFFLINE_DOWNLOAD_PLATFORMS: readonly OfflineDownloadTarget[] = [
  {
    id: 'windows',
    shortLabel: 'Windows',
    title: 'Windows Desktop Edition (Standalone)',
    description:
      'Pre-packaged Windows desktop bundle featuring the start-windows.bat local launcher script and high-performance canvas engine for playing offline on Windows.',
    iconKey: 'monitor',
    badgeLabel: 'Windows (.zip)',
    sizeLabel: 'Auto-Compiled',
    deliveryMode: 'compiled-production',
    archiveSuffix: 'Windows_Desktop.zip',
    aliases: ['windows', 'win', 'win32', 'win64'],
    accentTextClass: 'text-sky-400',
    accentBadgeClass: 'text-sky-400',
    accentHoverBorderClass: 'hover:border-sky-500/40',
    ariaLabel: 'Compile and download Windows desktop package',
    ctaLabel: 'Compile & Get',
  },
  {
    id: 'mac',
    shortLabel: 'macOS',
    title: 'macOS Desktop Edition (Standalone)',
    description:
      'Mac desktop bundle with start-mac.command executable launcher for immediate execution and smooth offline play on macOS.',
    iconKey: 'monitor',
    badgeLabel: 'macOS (.zip)',
    sizeLabel: 'Auto-Compiled',
    deliveryMode: 'compiled-production',
    archiveSuffix: 'macOS_Desktop.zip',
    aliases: ['mac', 'macos', 'darwin'],
    accentTextClass: 'text-emerald-400',
    accentBadgeClass: 'text-emerald-400',
    accentHoverBorderClass: 'hover:border-emerald-500/40',
    ariaLabel: 'Compile and download macOS desktop package',
    ctaLabel: 'Compile & Get',
  },
  {
    id: 'linux',
    shortLabel: 'Linux',
    title: 'Linux Desktop Edition (Standalone)',
    description:
      'Linux desktop bundle with start-linux.sh launcher script supporting xdg-open, Firefox, and Chromium browsers across Linux distributions.',
    iconKey: 'monitor',
    badgeLabel: 'Linux (.zip)',
    sizeLabel: 'Auto-Compiled',
    deliveryMode: 'compiled-production',
    archiveSuffix: 'Linux_Desktop.zip',
    aliases: ['linux', 'unix'],
    accentTextClass: 'text-orange-400',
    accentBadgeClass: 'text-orange-400',
    accentHoverBorderClass: 'hover:border-orange-500/40',
    ariaLabel: 'Compile and download Linux desktop package',
    ctaLabel: 'Compile & Get',
  },
  {
    id: 'freedos',
    shortLabel: 'FreeDOS',
    title: 'FreeDOS / DOS Desktop Edition',
    description:
      'FreeDOS and DOS compatible desktop package featuring the START.BAT batch launcher and READ_DOS.TXT guide.',
    iconKey: 'monitor',
    badgeLabel: 'FreeDOS (.zip)',
    sizeLabel: 'Auto-Compiled',
    deliveryMode: 'compiled-production',
    archiveSuffix: 'FreeDOS_Edition.zip',
    aliases: ['freedos', 'dos'],
    accentTextClass: 'text-amber-400',
    accentBadgeClass: 'text-amber-400',
    accentHoverBorderClass: 'hover:border-amber-500/40',
    ariaLabel: 'Compile and download FreeDOS desktop package',
    ctaLabel: 'Compile & Get',
  },
  {
    id: 'web',
    shortLabel: 'Web Server',
    title: 'Universal Web Server Bundle (Production)',
    description:
      'The optimized production static files (dist folder) ready for hosting on Apache, Nginx, Node.js, or any web server.',
    iconKey: 'globe',
    badgeLabel: 'Web Server (.zip)',
    sizeLabel: 'Auto-Compiled',
    deliveryMode: 'compiled-production',
    archiveSuffix: 'Web_Server.zip',
    aliases: ['web', 'static', 'browser'],
    accentTextClass: 'text-teal-400',
    accentBadgeClass: 'text-teal-400',
    accentHoverBorderClass: 'hover:border-teal-500/40',
    ariaLabel: 'Compile and download universal web server production ZIP',
    ctaLabel: 'Compile & Get',
  },
  {
    id: 'source',
    shortLabel: 'Source Code',
    title: 'Full Developer Source Code (TypeScript)',
    description:
      'Complete uncompiled TypeScript source files, custom 3D renderers, sound engines, and project build configurations for backup.',
    iconKey: 'file-json',
    badgeLabel: 'Source Backup',
    sizeLabel: 'Immediate Download',
    deliveryMode: 'direct-source',
    archiveSuffix: 'Source.zip',
    aliases: ['source', 'src'],
    accentTextClass: 'text-violet-400',
    accentBadgeClass: 'text-violet-400',
    accentHoverBorderClass: 'hover:border-violet-500/40',
    ariaLabel: 'Download complete developer source code backup',
    ctaLabel: 'Download',
  },
] as const;

export const OFFLINE_DOWNLOAD_MODAL_COPY = {
  title: 'Offline Downloads & Platform Packages',
  subtitle:
    'Compile, package, and download ready-to-play desktop builds for Windows, macOS, Linux, FreeDOS, Web servers, or full source code.',
  compilerHeading: 'Live Engine Package Compiler',
  compilerDescription:
    'Run a live compilation of your game engine. Select any desktop OS target below to download an instant, ready-to-play package equipped with platform launchers and offline web assets.',
  defaultPrimaryCta: 'Compile & Download Web Bundle',
  sectionHeading: 'Select your target operating system or package:',
  footerSummary: `Desktop-First Build Engine • ${OFFLINE_DOWNLOAD_PLATFORMS.filter((p) => p.deliveryMode === 'compiled-production')
    .map((p) => p.shortLabel)
    .join(', ')} • Clean Production Assets`,
} as const;

/**
 * Resolves the canonical downloadable ZIP filename for a given platform query.
 * Eliminates duplicated hardcoded if/else chains on the backend.
 */
export function resolveDownloadArchiveFilename(
  folderName: string,
  platformQuery?: string | null
): string {
  const normalized = (platformQuery || '').trim().toLowerCase();
  const matched = OFFLINE_DOWNLOAD_PLATFORMS.find(
    (p) => p.id === normalized || p.aliases.includes(normalized)
  );
  if (matched) {
    return `${folderName}_${matched.archiveSuffix}`;
  }
  return `${folderName}_Production.zip`;
}

export function findOfflineDownloadTarget(platformId: string): OfflineDownloadTarget | undefined {
  return OFFLINE_DOWNLOAD_PLATFORMS.find((p) => p.id === platformId);
}

/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/Types.ts
 *
 * Canonical TypeScript interfaces for Poodle Ride Adventure's Gemini
 * Computer Science kernel: spatial trees, graphs, Voronoi tessellation,
 * compression envelopes, polyglot runtime bridges, and AI pattern learning.
 */

export interface Point2D {
  x: number;
  y: number;
}

export interface BoundingBox2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BspRoomRect extends BoundingBox2D {
  id: number;
  label: string;
  biomeIndex: number;
  centerX: number;
  centerY: number;
  connectedToIds: number[];
}

export interface BspCorridorSegment {
  fromRoomId: number;
  toRoomId: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  widthFeet: number;
}

export interface BspPartitionNode {
  nodeId: number;
  bounds: BoundingBox2D;
  depth: number;
  splitAxis: 'horizontal' | 'vertical' | 'leaf';
  splitPositionFeet?: number;
  room?: BspRoomRect;
  leftChildId?: number;
  rightChildId?: number;
}

export interface BspWorldTopology {
  seed: number;
  widthFeet: number;
  lengthFeet: number;
  rooms: BspRoomRect[];
  corridors: BspCorridorSegment[];
  nodes: BspPartitionNode[];
  packedRoomFloats: Float32Array;
  connectedComponents: number;
  isFullyConnected: boolean;
}

export interface QuadTreePointItem<T = unknown> {
  id: string;
  x: number;
  y: number;
  radius: number;
  kind: string;
  payload?: T;
}

export interface ArenaGraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
  sectorIndex: number;
  walkable: boolean;
}

export interface ArenaGraphEdge {
  from: number;
  to: number;
  weight: number;
  bidirectional: boolean;
}

export interface AStarPathResult {
  reachable: boolean;
  pathNodeIds: number[];
  totalCostFeet: number;
  exploredNodes: number;
}

export interface VoronoiCellSpec {
  cellId: number;
  siteX: number;
  siteY: number;
  biomeTag: string;
  elevationNormalized: number;
  roughness: number;
}

export interface LzwOrLz77CompressionResult {
  originalByteLength: number;
  compressedByteLength: number;
  compressionRatio: number;
  crc32: string;
  fnv1a: string;
  payload: Uint8Array;
}

export type PolyglotParadigmTag = 'WASM' | 'C_CPP' | 'RUST' | 'CSHARP' | 'PYTHON';

export type ComputeResult<T, E = string> =
  | { ok: true; value: T; paradigm: PolyglotParadigmTag }
  | { ok: false; error: E; paradigm: PolyglotParadigmTag };

export interface PolyglotComputeReport {
  wasmSupported: boolean;
  wasmCompiled: boolean;
  bumpAllocatorCapacityBytes: number;
  bumpAllocatorUsedBytes: number;
  vectorNormMagnitude: number;
  checksumVerified: boolean;
}

export interface CodePatternEntry {
  patternId: string;
  arenaId: number;
  arenaName: string;
  category: string;
  renderStyle: string;
  widthFeet: number;
  lengthFeet: number;
  sectorCount: number;
  biomeTags: string[];
  connectivityScore: number;
  qualityScore: number;
  tokenWeights: number[];
  createdAt: string;
}

export interface LearnedPromptContext {
  sampleCount: number;
  recommendedDimensions: { widthFeet: number; lengthFeet: number };
  recommendedRenderStyle: string;
  topThemes: string[];
  avoidNames: string[];
  summaryInstruction: string;
}

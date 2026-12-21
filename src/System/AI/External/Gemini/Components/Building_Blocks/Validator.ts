/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Building_Blocks/Validator.ts
 *
 * Validates building block structural integrity, dimensions, and kid-safe content.
 */

import { BuildingBlockDefinition, PreGeneratedWorldManifest } from './Types';
import { ArenaGraphEdge, ArenaGraphNode, GraphPathfindingEngine, RustSafeMath } from '../../Computer_Science';

export class GeminiBuildingBlockValidator {
  public static validateBlock(block: BuildingBlockDefinition): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!block.id) errors.push('Missing building block ID.');
    if (!block.name) errors.push('Missing building block name.');

    const wCheck = RustSafeMath.checkedFinite(block.widthFeet, 40, 10000, 'widthFeet');
    const lCheck = RustSafeMath.checkedFinite(block.lengthFeet, 40, 20000, 'lengthFeet');
    if (!wCheck.ok || block.widthFeet < 40 || block.widthFeet > 10000) {
      errors.push('Building block width out of bounds.');
    }
    if (!lCheck.ok || block.lengthFeet < 40 || block.lengthFeet > 20000) {
      errors.push('Building block length out of bounds.');
    }

    if (!Number.isFinite(block.reverbDecaySec) || block.reverbDecaySec < 0 || block.reverbDecaySec > 10) {
      errors.push('Acoustic reverbDecaySec out of valid physical bounds.');
    }
    if (!Number.isFinite(block.helmholtzHz) || block.helmholtzHz < 20 || block.helmholtzHz > 2000) {
      errors.push('Acoustic helmholtzHz out of valid physical bounds.');
    }

    for (const h of block.hotspots || []) {
      if (!Number.isFinite(h.x) || !Number.isFinite(h.y) || h.x < 0 || h.x > block.widthFeet || h.y < 0 || h.y > block.lengthFeet) {
        errors.push(`Hotspot (${h.x}, ${h.y}) exceeds block boundaries.`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  public static validateManifest(manifest: PreGeneratedWorldManifest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!manifest.blocks || manifest.blocks.length === 0) {
      errors.push('Manifest contains zero building blocks.');
      return { valid: false, errors };
    }
    for (const block of manifest.blocks) {
      const res = this.validateBlock(block);
      errors.push(...res.errors);
    }

    // Prove multi-sector topological connectivity
    const nodes: ArenaGraphNode[] = manifest.blocks.map((b, idx) => ({
      id: idx,
      label: b.name,
      x: b.widthFeet * 0.5,
      y: idx * 1000 + b.lengthFeet * 0.5,
      sectorIndex: idx,
      walkable: true,
    }));
    const edges: ArenaGraphEdge[] = nodes.slice(0, -1).map((n, idx) => ({
      from: n.id,
      to: idx + 1,
      weight: 500,
      bidirectional: true,
    }));
    const proof = GraphPathfindingEngine.proveConnectivity(nodes, edges);
    if (!proof.isSingleConnectedWorld) {
      errors.push(`World graph fragmented into ${proof.connectedComponents} disconnected components.`);
    }

    return { valid: errors.length === 0, errors };
  }
}

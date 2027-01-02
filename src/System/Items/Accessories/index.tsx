/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

/**
 * Canonical Accessories Subsystem (Flattened & Finalized)
 * Consolidates Attire (Onesies), Jewellery (Collars, Tiaras), and shared visual descriptors.
 */

export const ONESIE_COLORS = {
  BLUE: '#0000ff',
  GREEN: '#008000',
  PINK: '#ffc0cb',
  NAVY: '#000080',
  YELLOW: '#ffff00',
  WHITE: '#ffffff',
} as const;

export interface OnesieConfig {
  id: string;
  name: string;
  color: string;
  owner?: string;
  description?: string;
}

export interface CollarConfig {
  id: string;
  poodleName: string;
  color: string;
  charmType?: string;
  hasDiamonds?: boolean;
}

export interface TiaraConfig {
  id: string;
  name: string;
  material: string;
  gemColor?: string;
}

export const GeneralOnesies: React.FC<any> = (props) => (
  <div id="onesies-general">{props.children}</div>
);

export const Onesies: React.FC<any> = (props) => (
  <GeneralOnesies {...props}>{props.children}</GeneralOnesies>
);

export const Attire: React.FC<any> = (props) => (
  <div id="attire-general">
    <Onesies {...props} />
    {props.children}
  </div>
);

export const GeneralCollars: React.FC<any> = (props) => (
  <div id="collars-general">{props.children}</div>
);

export const Collars: React.FC<any> = (props) => (
  <GeneralCollars {...props}>{props.children}</GeneralCollars>
);

export const GeneralTiaras: React.FC<any> = (props) => (
  <div id="tiaras-general">{props.children}</div>
);

export const Tiaras: React.FC<any> = (props) => (
  <GeneralTiaras {...props}>{props.children}</GeneralTiaras>
);

export const Jewellery: React.FC<any> = (props) => (
  <div id="jewellery-general">
    <Tiaras {...props} />
    <Collars {...props} />
    {props.children}
  </div>
);

export const Accessories: React.FC<any> = (props) => (
  <div id="accessories-general">
    <Attire {...props} />
    <Jewellery {...props} />
    {props.children}
  </div>
);

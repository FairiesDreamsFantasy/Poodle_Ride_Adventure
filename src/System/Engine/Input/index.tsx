/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { General } from './General';

export * from './KeyboardRouter';
export * from './Descriptions';

export const InputManager: React.FC<any> = (props) => {
  return <General {...props} />;
};

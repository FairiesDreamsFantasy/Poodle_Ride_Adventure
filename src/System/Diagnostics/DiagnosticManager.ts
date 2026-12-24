/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '../InputTypes';

/**
 * DiagnosticManager provides tools for monitoring game performance,
 * validating state integrity, and identifying runtime issues.
 */
export class DiagnosticManager {
  private static readonly maxLogs = 2000;
  private static readonly logs: string[] = new Array(2000);
  private static logHead = 0;
  private static logCount = 0;

  private static readonly maxFrames = 60;
  private static readonly frameTimes = new Float64Array(60);
  private static frameHead = 0;
  private static frameCount = 0;
  private static frameSum = 0;
  
  /**
   * Logs a system event with a timestamp using an O(1) circular ring buffer.
   */
  static log(message: string, type: 'info' | 'warning' | 'error' | 'movement' | 'collision' | 'graphics' | 'interaction' = 'info') {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${type.toUpperCase()}] ${message}`;

    if (this.logCount < this.maxLogs) {
      const idx = (this.logHead + this.logCount) % this.maxLogs;
      this.logs[idx] = logEntry;
      this.logCount++;
    } else {
      this.logs[this.logHead] = logEntry;
      this.logHead = (this.logHead + 1) % this.maxLogs;
    }
    
    if (type === 'error') console.error(logEntry);
  }

  /**
   * Specialized graphical logging.
   */
  static logGraphics(renderer: string, details: string) {
    this.log(`RENDER [${renderer}]: ${details}`, 'graphics');
  }

  /**
   * Specialized movement logging.
   */
  static logMovement(x: number, y: number, area: string, speed: number) {
    this.log(`Entity moved to (${x.toFixed(2)}, ${y.toFixed(2)}) in ${area} at speed ${speed.toFixed(2)}`, 'movement');
  }

  /**
   * Specialized collision logging.
   */
  static logCollision(x: number, y: number, area: string, wallDesc: string) {
    this.log(`COLLISION at (${x.toFixed(2)}, ${y.toFixed(2)}) in ${area}: ${wallDesc}`, 'collision');
  }

  /**
   * Records a frame duration in O(1) time using a running-sum circular buffer.
   */
  static recordFrame(duration: number) {
    const safeDuration = Number.isFinite(duration) ? duration : 0;
    if (this.frameCount < this.maxFrames) {
      const idx = (this.frameHead + this.frameCount) % this.maxFrames;
      this.frameTimes[idx] = safeDuration;
      this.frameSum += safeDuration;
      this.frameCount++;
    } else {
      this.frameSum -= this.frameTimes[this.frameHead];
      this.frameTimes[this.frameHead] = safeDuration;
      this.frameSum += safeDuration;
      this.frameHead = (this.frameHead + 1) % this.maxFrames;
    }
  }

  /**
   * Returns current average FPS in O(1) time.
   */
  static getFPS(): number {
    if (this.frameCount === 0 || this.frameSum <= 0) return 0;
    const avg = this.frameSum / this.frameCount;
    return Math.round(1000 / avg);
  }

  /**
   * Validates that the important properties of the game state are within bounds.
   */
  static checkStateIntegrity(state: GameState): { healthy: boolean; issues: string[] } {
    const issues: string[] = [];
    
    if (isNaN(state.gridX) || isNaN(state.gridY)) {
      issues.push("Player coordinates are NaN");
    }
    
    if (state.rotation < 0 || state.rotation >= 360) {
      issues.push("Rotation is outside [0, 360) range");
    }

    return {
      healthy: issues.length === 0,
      issues
    };
  }

  /**
   * Specialized interaction logging.
   */
  static logInteraction(interaction: string, details?: string) {
    this.log(`INTERACTION: ${interaction}${details ? ` - ${details}` : ''}`, 'interaction');
  }

  /**
   * Retrieves the system logs in chronological order.
   */
  static getLogs(): string[] {
    const out = new Array<string>(this.logCount);
    for (let i = 0; i < this.logCount; i++) {
      out[i] = this.logs[(this.logHead + i) % this.maxLogs];
    }
    return out;
  }
}

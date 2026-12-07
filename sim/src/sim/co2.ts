// SPDX-License-Identifier: MIT
// Exact 1:1 port of dashboard/co2.py and firmware/lib/core/src/telemetry.cpp

import type { ControllerFault, ControllerState } from './controller';

// US EPA: 400 g CO2 / mile -> ~248.5 g/km
export const CAR_G_PER_KM = 400 / 1.609344;

// SEMARNAT RENE aviso: interim Mexico grid factor 0.444 tCO2e/MWh = 0.444 g/Wh
export const GRID_G_PER_WH = 0.444;

export function estimateSavedG(
  km: number,
  gridWh: number,
  carGPerKm = CAR_G_PER_KM,
  gridGPerWh = GRID_G_PER_WH,
  displacedShare = 1.0
): number {
  return km * displacedShare * carGPerKm - gridWh * gridGPerWh;
}

export class RideTracker {
  public gridShare = 1.0; // 1.0 = grid charged, 0.0 = 100% MPPT solar charged
  public displacedShare = 1.0;
  public km = 0;
  public wh = 0;
  private lastMs: number | null = null;

  public reset(): void {
    this.km = 0;
    this.wh = 0;
    this.lastMs = null;
  }

  public add(ms: number, speedKmh: number, packV: number, batteryA: number): void {
    if (this.lastMs !== null && ms > this.lastMs) {
      const dtH = (ms - this.lastMs) / 3_600_000;
      if (dtH < 5 / 3600) {
        this.km += Math.abs(speedKmh) * dtH;
        this.wh += Math.max(packV * batteryA, 0) * dtH;
      }
    }
    this.lastMs = ms;
  }

  public co2SavedG(): number {
    return estimateSavedG(this.km, this.wh * this.gridShare, CAR_G_PER_KM, GRID_G_PER_WH, this.displacedShare);
  }
}

const STATE_CODE: Record<ControllerState, number> = {
  OFF: 0,
  IDLE: 1,
  RUN: 2,
  CHARGE: 3,
  FAULT: 4,
};

const FAULT_CODE: Record<ControllerFault, number> = {
  '': 0,
  'OVER V': 1,
  'UNDER V': 2,
  'NO VESC': 3,
  'SENSOR': 4,
  'VESC FLT': 5,
  'HOT': 6,
  'OVER A': 7,
};

function nmeaChecksum(s: string): string {
  let c = 0;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) & 0xff;
  }
  return c.toString(16).toUpperCase().padStart(2, '0');
}

export interface TelemetryPacket {
  ms: number;
  state: ControllerState;
  fault: ControllerFault;
  speedKmh: number;
  packV: number;
  batteryA: number;
  level: number;
  motorA: number;
  solarV: number;
  solarW: number;
}

export function formatEbkLine(t: TelemetryPacket): string {
  const scaled = (x: number, k: number) => (Number.isFinite(x) ? Math.round(x * k) : 0);
  const body = [
    'EBK',
    '1',
    Math.round(t.ms),
    STATE_CODE[t.state],
    FAULT_CODE[t.fault],
    scaled(Math.abs(t.speedKmh), 10),
    scaled(t.packV, 100),
    scaled(t.batteryA, 100),
    Math.round(t.level),
    scaled(t.motorA, 100),
    scaled(t.solarV, 10),
    Math.round(t.solarW),
  ].join(',');
  return `$${body}*${nmeaChecksum(body)}`;
}

// SPDX-License-Identifier: MIT
// Real automated Quality Control (QC) test suite running directly against
// open-ebike-kit firmware logic (controller.ts), telemetry/CO2 (co2.ts), BOM & CAD rules.

import { BOM_ITEMS } from '../data/bom';
import { CAD_PARTS } from '../data/cadParts';
import { formatEbkLine, RideTracker } from './co2';
import { defaultConfig, EbikeController, type ControllerInputs } from './controller';

export interface QcTestResult {
  id: string;
  category: 'Firmware Safety' | 'Electrical Limits' | 'Telemetry & CO₂' | 'Hardware & CAD';
  name: string;
  passed: boolean;
  measured: string;
  expected: string;
  durationMs: number;
}

function baseInputs(overrides: Partial<ControllerInputs> = {}): ControllerInputs {
  return {
    powerOn: true,
    brake: false,
    chargerPresent: false,
    assistLevel: 5,
    cadenceRpm: 70,
    speedKmh: 15,
    packVoltage: 50.0,
    batteryCurrent: 2.0,
    tempFet: 35.0,
    tempMotor: 35.0,
    vescFault: 0,
    msSinceValues: 20,
    ...overrides,
  };
}

export function runAllQcTests(): QcTestResult[] {
  const results: QcTestResult[] = [];

  const run = (
    id: string,
    category: QcTestResult['category'],
    name: string,
    fn: () => { passed: boolean; measured: string; expected: string }
  ) => {
    const t0 = performance.now();
    try {
      const r = fn();
      results.push({ id, category, name, ...r, durationMs: Math.max(0.01, performance.now() - t0) });
    } catch (err) {
      results.push({
        id,
        category,
        name,
        passed: false,
        measured: `Exception: ${err instanceof Error ? err.message : String(err)}`,
        expected: 'No runtime error',
        durationMs: Math.max(0.01, performance.now() - t0),
      });
    }
  };

  run('QC-FW-01', 'Firmware Safety', 'Power OFF cuts motor & clears latched faults', () => {
    const c = new EbikeController();
    c.step(baseInputs({ msSinceValues: 1500 }), 50); // trip NO VESC
    const out = c.step(baseInputs({ powerOn: false }), 50);
    return {
      passed: out.state === 'OFF' && out.fault === '' && out.motorCurrent === 0,
      measured: `state=${out.state}, fault="${out.fault}", I=${out.motorCurrent.toFixed(2)}A`,
      expected: 'state=OFF, fault="", I=0.00A',
    };
  });

  run('QC-FW-02', 'Firmware Safety', 'NC Brake Cutoff stops drive immediately (0.00 A)', () => {
    const c = new EbikeController();
    for (let i = 0; i < 20; i++) c.step(baseInputs(), 50); // ramp up to 6A
    const out = c.step(baseInputs({ brake: true }), 50);
    return {
      passed: out.state === 'IDLE' && out.motorCurrent === 0,
      measured: `state=${out.state}, I=${out.motorCurrent.toFixed(2)}A`,
      expected: 'state=IDLE, I=0.00A (instant drop)',
    };
  });

  run('QC-FW-03', 'Firmware Safety', 'EU EPAC Speed Taper (22 → 25 km/h cuts to 0 A)', () => {
    const c = new EbikeController();
    for (let i = 0; i < 20; i++) c.step(baseInputs({ speedKmh: 23.5 }), 50);
    const mid = c.step(baseInputs({ speedKmh: 23.5 }), 50);
    const cap = c.step(baseInputs({ speedKmh: 25.0 }), 50);
    return {
      passed: Math.abs(mid.motorCurrent - 3.0) < 0.05 && cap.motorCurrent === 0,
      measured: `@23.5km/h=${mid.motorCurrent.toFixed(2)}A, @25.0km/h=${cap.motorCurrent.toFixed(2)}A`,
      expected: '@23.5km/h=3.00A (50%), @25.0km/h=0.00A',
    };
  });

  run('QC-FW-04', 'Electrical Limits', 'Battery 250 W / 4.58 A Power Limit Derating', () => {
    const c = new EbikeController();
    for (let i = 0; i < 20; i++) c.step(baseInputs({ batteryCurrent: 3.0 }), 50);
    const before = c.step(baseInputs({ batteryCurrent: 3.0 }), 50).motorCurrent;
    const after = c.step(baseInputs({ batteryCurrent: 6.0 }), 50).motorCurrent;
    const expectedCap = (before * defaultConfig().batteryCurrentLimit) / 6.0;
    return {
      passed: after < before && Math.abs(after - expectedCap) < 0.05,
      measured: `Derated ${before.toFixed(2)}A → ${after.toFixed(2)}A at 6.0A pack draw`,
      expected: `~${expectedCap.toFixed(2)}A (<= 250 W cap)`,
    };
  });

  run('QC-FW-05', 'Firmware Safety', 'VESC UART Comms Watchdog (>1000 ms latches NO VESC)', () => {
    const c = new EbikeController();
    const trip = c.step(baseInputs({ msSinceValues: 1001 }), 50);
    const latched = c.step(baseInputs({ msSinceValues: 10 }), 50);
    return {
      passed: trip.state === 'FAULT' && trip.fault === 'NO VESC' && latched.state === 'FAULT' && latched.motorCurrent === 0,
      measured: `trip=${trip.state}:${trip.fault}, next=${latched.state} (${latched.motorCurrent}A)`,
      expected: 'Latched FAULT:NO VESC until power cycle',
    };
  });

  run('QC-FW-06', 'Electrical Limits', 'MOSFET Thermal Derating (70 °C) & Cutoff (85 °C HOT)', () => {
    const c = new EbikeController();
    for (let i = 0; i < 20; i++) c.step(baseInputs({ tempFet: 77.5 }), 50);
    const warm = c.step(baseInputs({ tempFet: 77.5 }), 50);
    const hot = c.step(baseInputs({ tempFet: 85.0 }), 50);
    return {
      passed: Math.abs(warm.motorCurrent - 3.0) < 0.05 && hot.state === 'FAULT' && hot.fault === 'HOT',
      measured: `@77.5°C=${warm.motorCurrent.toFixed(2)}A, @85°C=${hot.state}:${hot.fault}`,
      expected: '@77.5°C=3.00A (50%), @85°C=FAULT:HOT',
    };
  });

  run('QC-FW-07', 'Electrical Limits', 'Over-Current Hard Trip (>8.0 A latches OVER A)', () => {
    const c = new EbikeController();
    const out = c.step(baseInputs({ batteryCurrent: 8.5 }), 50);
    return {
      passed: out.state === 'FAULT' && out.fault === 'OVER A' && out.motorCurrent === 0,
      measured: `state=${out.state}, fault=${out.fault}, I=${out.motorCurrent}A`,
      expected: 'state=FAULT, fault=OVER A, I=0A',
    };
  });

  run('QC-FW-08', 'Firmware Safety', 'Flat Pack (<39 V UNDER V) Recovers Safely on Solar Charger', () => {
    const c = new EbikeController();
    const flat = c.step(baseInputs({ packVoltage: 38.2 }), 50);
    const charging = c.step(baseInputs({ packVoltage: 38.2, chargerPresent: true }), 50);
    return {
      passed:
        flat.state === 'FAULT' &&
        flat.fault === 'UNDER V' &&
        charging.state === 'CHARGE' &&
        charging.chargeEnable &&
        charging.motorCurrent === 0,
      measured: `flat=${flat.fault} → charger=${charging.state} (chargeEn=${charging.chargeEnable}, I=${charging.motorCurrent}A)`,
      expected: 'UNDER V → CHARGE (chargeEn=true, motor=0A)',
    };
  });

  run('QC-DASH-09', 'Telemetry & CO₂', 'Pi Zero 2 W CO₂ Estimator & $EBK NMEA Checksum', () => {
    const r = new RideTracker();
    r.gridShare = 0; // 100% solar
    r.add(0, 20, 50, 3);
    r.add(3600, 20, 50, 3); // 3.6 s at 20 km/h = 0.02 km
    const line = formatEbkLine({
      ms: 3600,
      state: 'RUN',
      fault: '',
      speedKmh: 20,
      packV: 50,
      batteryA: 3,
      level: 3,
      motorA: 3.6,
      solarV: 54.6,
      solarW: 210,
    });
    const validNmea = /^\$EBK,1,.*\*[0-9A-F]{2}$/.test(line);
    return {
      passed: validNmea && r.km > 0.019 && r.co2SavedG() > 4.5,
      measured: `km=${r.km.toFixed(3)}, CO2=${r.co2SavedG().toFixed(2)}g, ${line.slice(0, 24)}…`,
      expected: 'Valid $EBK*HH frame & positive solar CO2 saved',
    };
  });

  run('QC-BOM-10', 'Hardware & CAD', 'BOM Safety Ratings (DC >= 60 V) & 5 Non-PLA CAD Mounts', () => {
    const has60vFuse = BOM_ITEMS.some((b) => b.item === 10 && b.spec.includes('60 V'));
    const hasIsolatedPiBuck = BOM_ITEMS.some((b) => b.item === 21 && b.notes.toLowerCase().includes('reset'));
    const allCadPetg = CAD_PARTS.length === 5 && CAD_PARTS.every((c) => c.material.includes('PETG') || c.material.includes('ASA'));
    return {
      passed: has60vFuse && hasIsolatedPiBuck && allCadPetg,
      measured: `BOM=${BOM_ITEMS.length} items, CAD=${CAD_PARTS.length} PETG/ASA parts, 60V fuse=${has60vFuse}`,
      expected: 'All safety specs & 5 CAD parts verified',
    };
  });

  return results;
}

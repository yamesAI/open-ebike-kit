// SPDX-License-Identifier: MIT
// Swappable hardware modules & firmware presets for the Garage Customizer & MuJoCo Simulator.

export interface MotorPreset {
  id: string;
  name: string;
  shortLabel: string;
  ratedW: number;
  maxMotorCurrentA: number;
  wheelTorquePerAmp: number;
  efficiency: number;
  description: string;
}

export interface BatteryPreset {
  id: string;
  name: string;
  shortLabel: string;
  seriesCells: number;
  capacityAh: number;
  vMax: number;
  vMin: number;
  wh: number;
  description: string;
}

export interface SolarPreset {
  id: string;
  name: string;
  shortLabel: string;
  peakWatts: number;
  description: string;
}

export interface FirmwarePreset {
  id: string;
  name: string;
  shortLabel: string;
  taperStartKmh: number;
  speedLimitKmh: number;
  powerCapW: number;
  rampAmpsPerS: number;
  description: string;
}

export const MOTOR_PRESETS: MotorPreset[] = [
  {
    id: 'hub_250w',
    name: '250W EU Legal Geared Hub (Kit Default)',
    shortLabel: '250W Kit Hub',
    ratedW: 250,
    maxMotorCurrentA: 6.0,
    wheelTorquePerAmp: 4.2,
    efficiency: 0.82,
    description: 'Quiet, lightweight 48V geared rear hub (~25 N·m). Best for flat commuting and EU EPAC compliance.',
  },
  {
    id: 'hub_500w',
    name: '500W Hill-Climber Geared Hub',
    shortLabel: '500W Hill Hub',
    ratedW: 500,
    maxMotorCurrentA: 11.0,
    wheelTorquePerAmp: 4.4,
    efficiency: 0.84,
    description: 'Higher phase current (~48 N·m) for steep 8–12% hills and loaded solar touring trikes.',
  },
  {
    id: 'hub_750w',
    name: '750W Cargo / Utility Hub Motor',
    shortLabel: '750W Cargo Hub',
    ratedW: 750,
    maxMotorCurrentA: 15.0,
    wheelTorquePerAmp: 4.5,
    efficiency: 0.85,
    description: 'Heavy-duty torque (~67 N·m) for cargo bikes, tandem trikes (Ibn Battuta), and heavy trailers.',
  },
];

export const BATTERY_PRESETS: BatteryPreset[] = [
  {
    id: 'pack_36v',
    name: '36V 10S Light Commuter Pack (360 Wh)',
    shortLabel: '36V · 360 Wh',
    seriesCells: 10,
    capacityAh: 10.0,
    vMax: 42.0,
    vMin: 30.0,
    wh: 360,
    description: 'Compact, lightweight pack (~2.4 kg) for short city commutes (35–55 km range).',
  },
  {
    id: 'pack_48v',
    name: '48V 13S Kit Standard Pack (500 Wh)',
    shortLabel: '48V · 500 Wh',
    seriesCells: 13,
    capacityAh: 10.4,
    vMax: 54.6,
    vMin: 39.0,
    wh: 500,
    description: 'Reference open-ebike-kit v1 pack (54.6 V full, 39 V cutoff). Ideal balance of range & cost.',
  },
  {
    id: 'pack_52v',
    name: '52V 14S Expedition Solar Pack (728 Wh)',
    shortLabel: '52V · 728 Wh',
    seriesCells: 14,
    capacityAh: 14.0,
    vMax: 58.8,
    vMin: 42.0,
    wh: 728,
    description: 'High-capacity buffer for multi-day solar touring across cloudy stretches (80–120+ km).',
  },
];

export const SOLAR_PRESETS: SolarPreset[] = [
  {
    id: 'solar_none',
    name: 'No Solar Panel (Grid Charged)',
    shortLabel: 'No Solar (0 W)',
    peakWatts: 0,
    description: 'Pure battery commuter setup charged from wall outlet.',
  },
  {
    id: 'solar_110w',
    name: '110W Rear Carrier Solar Panel',
    shortLabel: '110W Rack Panel',
    peakWatts: 110,
    description: 'Compact rear-rack panel for upright bikes; extends range and recharges parked.',
  },
  {
    id: 'solar_260w',
    name: '260W David’s Overhead Solar Canopy',
    shortLabel: '260W Roof Canopy',
    peakWatts: 260,
    description: 'Full monocrystalline solar roof modeled on David Ligouy’s world-tour recumbent trike. Net-positive energy in sun!',
  },
];

export const FIRMWARE_PRESETS: FirmwarePreset[] = [
  {
    id: 'fw_eu_epac',
    name: 'EU Legal EPAC v1 (25 km/h · 250 W)',
    shortLabel: 'EU 25 km/h',
    taperStartKmh: 22.0,
    speedLimitKmh: 25.0,
    powerCapW: 250,
    rampAmpsPerS: 10.0,
    description: 'Exact firmware/lib/core/src/controller.cpp defaults: tapers 22→25 km/h, caps pack power at 250 W.',
  },
  {
    id: 'fw_solar_eco',
    name: 'David’s Solar Tour Eco (22 km/h · 200 W)',
    shortLabel: 'Solar Eco 22',
    taperStartKmh: 19.0,
    speedLimitKmh: 22.0,
    powerCapW: 200,
    rampAmpsPerS: 7.5,
    description: 'Optimized so a 260 W solar canopy keeps the battery net-positive all day while cruising effortlessly.',
  },
  {
    id: 'fw_us_class1',
    name: 'US Class 1 Pedal-Assist (32 km/h · 500 W)',
    shortLabel: 'US 32 km/h',
    taperStartKmh: 29.0,
    speedLimitKmh: 32.0,
    powerCapW: 500,
    rampAmpsPerS: 14.0,
    description: '20 mph (32 km/h) pedal-assist preset for US Class 1 bike paths (requires 500W+ motor).',
  },
  {
    id: 'fw_workshop',
    name: 'Closed-Track Bench Test (40 km/h · 750 W)',
    shortLabel: 'Track Test 40',
    taperStartKmh: 36.0,
    speedLimitKmh: 40.0,
    powerCapW: 750,
    rampAmpsPerS: 18.0,
    description: 'For off-road / dyno simulation testing of higher-power cargo hub motors and thermal limits.',
  },
];

// SPDX-License-Identifier: MIT
// Structured 21-item BOM from BOM.csv + optional David's Solar Canopy extension.

export type ComponentCategory =
  | 'Drive & Motor'
  | 'Controller & Power'
  | 'Battery & Protection'
  | 'Sensors & Safety'
  | 'Electronics & Dashboard'
  | 'MPPT Solar Add-On'
  | '3D-Printed Mounts';

export type VerificationStatus = 'VERIFIED' | 'UNVERIFIED' | 'OPEN-MIT' | 'REFERENCE';

export interface BomItem {
  item: number;
  qty: number;
  part: string;
  category: ComponentCategory;
  spec: string;
  priceDisplay: string;
  status: VerificationStatus;
  sourceRef?: string;
  sourceUrl?: string;
  cadId?: string;
  optional?: boolean;
  notes: string;
}

export const BOM_ITEMS: BomItem[] = [
  {
    item: 1,
    qty: 1,
    part: '48V Geared Rear Hub Motor Kit (wheel + brake levers)',
    category: 'Drive & Motor',
    spec: '48 V, 250 W class, 26 in wheel (2.07 m circ.)',
    priceDisplay: '6,779 MXN',
    status: 'UNVERIFIED',
    sourceRef: 'S11',
    sourceUrl: 'https://www.amazon.com.mx/dp/B0GGHG6TVC',
    notes:
      'Use motor, wheel, and brake-cut levers only; do not use the kit’s closed controller or display. Brake switches must be normally-closed (closed to GND when released; open wire = braking). Fit torque arms.',
  },
  {
    item: 2,
    qty: 1,
    part: 'VESC-Class FOC Controller (Primary)',
    category: 'Controller & Power',
    spec: 'Rated >= 60 V (54.6 V full pack + margin), UART 115200',
    priceDisplay: '3,940 MXN',
    status: 'UNVERIFIED',
    sourceRef: 'S14',
    sourceUrl:
      'https://skykofrobotics.com.mx/product/esc-fesc6-9-100a-basado-en-vesc6-6-con-disipador-de-calor-de-aluminio',
    cadId: 'controller_box',
    notes:
      'Flipsky FESC6.9 100A reference listing. Confirm >= 60 V rating and FOC support before power-up. Run unmodified GPL v3 VESC firmware configured via VESC Tool (4.58 A battery cap, 6 A motor start).',
  },
  {
    item: 3,
    qty: 1,
    part: 'VESC-Class FOC Controller (84V High-Margin Alternative)',
    category: 'Controller & Power',
    spec: 'Flipsky 75200 Pro 84 V class (200 A)',
    priceDisplay: 'Stock varies',
    status: 'REFERENCE',
    sourceRef: 'S14b',
    sourceUrl: 'https://kingsonline.mx/p/B0C69B93Q6/flipsky-75200-pro-84v-200a-esc-vesc-con-pcb-aluminio',
    cadId: 'controller_box',
    optional: true,
    notes: 'Higher voltage headroom above 54.6 V full pack (recommended over 60 V-max controllers when available).',
  },
  {
    item: 4,
    qty: 1,
    part: '48V 13S Li-ion Battery Pack with Smart BMS',
    category: 'Battery & Protection',
    spec: '13S Li-ion (54.6 V full, 48 V nom., ~39 V empty), UN 38.3',
    priceDisplay: 'Regional source',
    status: 'UNVERIFIED',
    notes:
      'Traceable cells + BMS with over-charge, over-discharge, over-current, and short-circuit cutoffs. Never bypass BMS. UN 38.3 test evidence required for shipping.',
  },
  {
    item: 5,
    qty: 1,
    part: 'Cadence PAS Sensor + 8-Magnet Disc',
    category: 'Sensors & Safety',
    spec: '8 magnets, open-collector signal, 1–3 mm air gap',
    priceDisplay: 'Included / ~$8 USD',
    status: 'REFERENCE',
    sourceRef: 'S21',
    sourceUrl: 'https://www.amazon.com.mx/dp/B0GZQ5VYP3',
    cadId: 'pas_bracket',
    notes: 'Handled directly by ESP32 (GPIO27) or Pico 2 (GP2). Stops assist within 500 ms when pedalling stops.',
  },
  {
    item: 6,
    qty: 1,
    part: 'ESP32 Dev Board (Safety & Assist Brain)',
    category: 'Electronics & Dashboard',
    spec: 'ESP32 Arduino-compatible, 3.3 V logic, hardware WDT',
    priceDisplay: '~$6 USD',
    status: 'OPEN-MIT',
    cadId: 'display_mount',
    notes:
      'Runs MIT-licensed open-ebike-kit firmware (PAS levels 0–5, 22→25 km/h taper, NC brake cutoff, thermal/current derating, VESC UART link). Interchangeable with Pico 2.',
  },
  {
    item: 7,
    qty: 1,
    part: '1.3 in SH1106 OLED Handlebar Display',
    category: 'Electronics & Dashboard',
    spec: '128×64 monochrome/dual-zone OLED, I2C (3.3 V)',
    priceDisplay: '~$5 USD',
    status: 'OPEN-MIT',
    cadId: 'display_mount',
    notes: 'Displays live state (OFF/IDLE/RUN/CHARGE/FAULT), speed, PAS 0–5, pack voltage, and currents.',
  },
  {
    item: 8,
    qty: 3,
    part: 'Handlebar Momentary Push Buttons (UP / DOWN / POWER)',
    category: 'Sensors & Safety',
    spec: '3× SPST momentary switches to GND (INPUT_PULLUP)',
    priceDisplay: '~$3 USD',
    status: 'REFERENCE',
    notes: 'POWER toggles system ON/OFF and clears latched faults; UP/DOWN step PAS levels 0–5.',
  },
  {
    item: 9,
    qty: 1,
    part: 'DC-DC Buck Converter (Logic Rail)',
    category: 'Controller & Power',
    spec: 'Input >= 60 V DC, output 5 V DC (ESP32 / Pico 2 only)',
    priceDisplay: '~$8 USD',
    status: 'REFERENCE',
    notes: 'Dedicated isolated 5 V rail for safety controller. Never share this converter with the Pi Zero 2 W.',
  },
  {
    item: 10,
    qty: 1,
    part: 'Main DC Fuse & Holder',
    category: 'Battery & Protection',
    spec: 'DC rated >= 60 V, example 15 A (needs qualified review)',
    priceDisplay: '~$10 USD',
    status: 'REFERENCE',
    notes:
      'Must satisfy: 4.58 A operating < fuse <= BMS continuous rating < wire/connector rating. Never use 32 V automotive blade fuses.',
  },
  {
    item: 11,
    qty: 1,
    part: 'Main DC Switch / Anti-Spark Switch',
    category: 'Battery & Protection',
    spec: 'DC rated >= 60 V',
    priceDisplay: '~$18 USD',
    status: 'REFERENCE',
    notes: 'Prevents inrush arcing into VESC input capacitors and enables full pack isolation during maintenance.',
  },
  {
    item: 12,
    qty: 1,
    part: 'Boost MPPT Solar Charge Controller',
    category: 'MPPT Solar Add-On',
    spec: 'Boost MPPT, CV = 54.6 V (13S), current <= BMS charge limit',
    priceDisplay: '~$35 USD',
    status: 'UNVERIFIED',
    optional: true,
    notes:
      'Steps 18–36 V solar panels up to 54.6 V 13S charging. Powers both stationary solar top-ups and David Ligouy–style solar touring canopies.',
  },
  {
    item: 13,
    qty: 1,
    part: 'Charge-Enable Relay / MOSFET Module',
    category: 'MPPT Solar Add-On',
    spec: 'Default-off (NO), 10 kΩ pull-down on CHARGE_EN, >= 60 V DC',
    priceDisplay: '~$8 USD',
    status: 'REFERENCE',
    optional: true,
    notes: 'Pull-down keeps charge path open during boot/reset until ESP32/Pico 2 validates pack state.',
  },
  {
    item: 14,
    qty: 1,
    part: 'Charger-Present Voltage Divider Resistors',
    category: 'MPPT Solar Add-On',
    spec: 'Scales MPPT output (up to 66 V) to < 3.3 V ADC',
    priceDisplay: '~$1 USD',
    status: 'REFERENCE',
    optional: true,
    notes: 'Feeds GPIO34 (ESP32) or GP26 (Pico 2) to detect solar charger presence and enter ST_CHARGE.',
  },
  {
    item: 15,
    qty: 1,
    part: 'Silicone Wiring Harness & XT60 Connectors',
    category: 'Battery & Protection',
    spec: '14 AWG (~2.1 mm²) battery leads < 1 m, XT60, 22–26 AWG signals',
    priceDisplay: '~$15 USD',
    status: 'REFERENCE',
    notes: 'Reference figures (needs qualified review). Wire & connector ampacity must exceed main fuse rating.',
  },
  {
    item: 16,
    qty: 1,
    part: 'OpenSCAD 3D-Printed Mount Set (PETG / ASA)',
    category: '3D-Printed Mounts',
    spec: 'display_mount, controller_box, pas_bracket, pi_zero_case, canopy_clamp',
    priceDisplay: '~$6 filament',
    status: 'OPEN-MIT',
    cadId: 'controller_box',
    notes: 'Print in PETG or ASA (never PLA — softens in sun/controller heat). Not for structural chassis loads.',
  },
  {
    item: 17,
    qty: 1,
    part: 'Raspberry Pi Pico 2 (RP2350 Alternative Brain)',
    category: 'Electronics & Dashboard',
    spec: 'RP2350, 3.3 V logic, drop-in replacement for ESP32',
    priceDisplay: '$5 USD',
    status: 'VERIFIED',
    sourceRef: 'RPi',
    sourceUrl: 'https://www.raspberrypi.com/products/raspberry-pi-pico-2/',
    optional: true,
    notes: 'Runs the exact same C++ core firmware & native unit tests via PlatformIO (`pio run -e pico2`).',
  },
  {
    item: 18,
    qty: 1,
    part: 'Raspberry Pi Zero 2 W (Telemetry & CO₂ Dashboard)',
    category: 'Electronics & Dashboard',
    spec: '65 × 30 mm, one-way UART listen (GPIO14/15), CSV ride logger',
    priceDisplay: '~$15 USD',
    status: 'VERIFIED',
    sourceRef: 'RPi',
    sourceUrl: 'https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/',
    cadId: 'pi_zero_case',
    optional: true,
    notes: 'Informational only — zero safety cutoffs depend on Linux. Parses $EBK sentences and estimates CO₂ saved.',
  },
  {
    item: 19,
    qty: 1,
    part: 'Small Dashboard Screen (for Pi Zero 2 W)',
    category: 'Electronics & Dashboard',
    spec: 'mini-HDMI or SPI screen',
    priceDisplay: '~$20 USD',
    status: 'REFERENCE',
    optional: true,
    notes: 'Displays live terminal/web dashboard from dashboard/dash.py.',
  },
  {
    item: 20,
    qty: 1,
    part: 'microSD Card (for Raspberry Pi OS)',
    category: 'Electronics & Dashboard',
    spec: '16–32 GB endurance microSD',
    priceDisplay: '~$8 USD',
    status: 'REFERENCE',
    optional: true,
    notes: 'Stores Raspberry Pi OS and CSV ride logs (`rides/ride-*.csv`).',
  },
  {
    item: 21,
    qty: 1,
    part: 'Dedicated 5V DC-DC Buck for Pi Zero 2 W',
    category: 'Controller & Power',
    spec: 'Input >= 60 V DC, output 5 V >= 1.5 A (separate from item 9)',
    priceDisplay: '~$10 USD',
    status: 'REFERENCE',
    optional: true,
    notes: 'Prevents a Pi boot surge or Linux fault from browning out or resetting the safety microcontroller.',
  },
  {
    item: 22,
    qty: 1,
    part: 'David’s Solar Canopy Array + Strut Kit (Expedition Extension)',
    category: 'MPPT Solar Add-On',
    spec: '250–300 W monocrystalline canopy (~1.75 × 0.98 m) + 22 mm aluminum struts',
    priceDisplay: '~$190 USD',
    status: 'OPEN-MIT',
    cadId: 'solar_canopy_clamp',
    optional: true,
    notes:
      'Modeled after David Ligouy’s 43,000 km Bank on the Climate solar recumbent trike. Enables continuous daytime solar-assisted touring with live net-positive energy balance.',
  },
];

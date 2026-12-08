// SPDX-License-Identifier: MIT
// Open-source licensing boundaries, defensive prior-art strategy, patent landscape (FTO),
// and safety/regulatory compliance matrix for open-ebike-kit.

export interface LicenseBoundary {
  module: string;
  license: string;
  bundled: string;
  scope: string;
  notes: string;
}

export interface PatentDomain {
  domain: string;
  cpcCode: string;
  riskLevel: 'Low (Commodity / Expired)' | 'Medium (Verify Implementation)' | 'Watch Area';
  openDesignApproach: string;
  searchUrl: string;
}

export interface SafetyComplianceItem {
  standard: string;
  region: string;
  requirement: string;
  kitStatus: string;
}

export const LICENSE_BOUNDARIES: LicenseBoundary[] = [
  {
    module: 'ESP32 / Pico 2 Safety & PAS Firmware (firmware/)',
    license: 'MIT License',
    bundled: 'Yes (First-party)',
    scope: 'PAS cadence sensing, NC brake cutoff, 22→25 km/h taper, 4.58 A cap, thermal derate, VESC UART client',
    notes: 'Permissive open source; anyone may build, modify, teach workshops, or manufacture locally.',
  },
  {
    module: 'OpenSCAD Parametric Mounts & Canopy Clamps (cad/)',
    license: 'MIT (optional CERN-OHL-P v2 for hardware)',
    bundled: 'Yes (First-party)',
    scope: 'controller_box, display_mount, pas_bracket, pi_zero_case, solar_canopy_clamp',
    notes: 'CERN-OHL-P v2 (permissive) or CERN-OHL-S v2 (strongly reciprocal) can be adopted for physical kit releases.',
  },
  {
    module: 'Pi Zero 2 W Telemetry Dashboard & MuJoCo Simulator',
    license: 'MIT License',
    bundled: 'Yes (First-party)',
    scope: 'dashboard/co2.py, $EBK protocol, MuJoCo WASM 26" & Solar Trike physics models',
    notes: 'Informational and educational tools; zero safety-critical cutoffs depend on Linux or web software.',
  },
  {
    module: 'VESC FOC Motor Controller Firmware (External)',
    license: 'GPL v3 (VESC Project)',
    bundled: 'NO — Never bundled',
    scope: 'Motor phase commutation, FOC/BLDC control, hardware current & MOSFET thermal protection',
    notes:
      'Strict license separation: users flash official unmodified VESC firmware via VESC Tool. Our MIT board speaks public VESC UART protocol only.',
  },
];

export const DEFENSIVE_PUBLICATION_STEPS = [
  {
    step: '1. Public GitHub Tagged Releases + Immutable Commit Hashes',
    detail:
      'Every hardware revision (CAD, BOM, wiring, firmware) is tagged publicly (e.g. v1.0.0) on github.com/yamesAI/open-ebike-kit, creating verifiable public disclosure timestamps.',
  },
  {
    step: '2. Zenodo DOI Archival (CERN Open-Access Repository)',
    detail:
      'Connecting the GitHub repo to Zenodo mints a permanent citable DOI for each release—recognized globally by patent examiners as dated prior art under 35 U.S.C. § 102 and EPC Art. 54.',
  },
  {
    step: '3. OSHWA Open-Source Hardware Certification',
    detail:
      'Register the complete conversion kit & solar canopy documentation with the Open Source Hardware Association (certification.oshwa.org) once hardware-validated.',
  },
  {
    step: '4. Explicit Defensive Prior-Art Goal',
    detail:
      'Following David Ligouy’s Bank on the Climate mission, full public disclosure prevents third parties from patenting or enclosing community-built solar e-bike conversion kits.',
  },
];

export const PATENT_LANDSCAPE: PatentDomain[] = [
  {
    domain: 'Geared Rear Hub Motors & Planetary Freewheels',
    cpcCode: 'B62M 6/60 · H02K 7/116',
    riskLevel: 'Low (Commodity / Expired)',
    openDesignApproach:
      'Uses off-the-shelf 48V 250W commodity geared hub motors (Bafang/generic standard) with standard hall-sensor FOC commutation.',
    searchUrl: 'https://patents.google.com/?q=bicycle+geared+hub+motor+planetary+B62M6%2F60',
  },
  {
    domain: 'Cadence PAS Magnet Disc & Hall Sensor Assist',
    cpcCode: 'B62M 6/50 · B62M 6/45',
    riskLevel: 'Low (Commodity / Expired)',
    openDesignApproach:
      'Uses standard 8-magnet bottom-bracket cadence sensing (not proprietary bottom-bracket torque-sensing strain gauges, which carry denser active patent portfolios).',
    searchUrl: 'https://patents.google.com/?q=pedal+assist+cadence+hall+sensor+magnet+disc+B62M6%2F50',
  },
  {
    domain: 'Normally-Closed (NC) Fail-Safe Brake Cutoff & UART Interlock',
    cpcCode: 'B62L 3/02 · B62M 6/45',
    riskLevel: 'Low (Commodity / Expired)',
    openDesignApproach:
      'Standard fail-safe NC switch to ground + microcontroller watchdog + VESC UART app timeout. Open-source MIT implementation.',
    searchUrl: 'https://patents.google.com/?q=electric+bicycle+brake+cutoff+switch+normally+closed+B62M6%2F45',
  },
  {
    domain: 'Overhead Solar Canopy & Recumbent Trike PV Integration',
    cpcCode: 'B62J 50/00 · B60L 8/00',
    riskLevel: 'Medium (Verify Implementation)',
    openDesignApproach:
      'Fixed 4-strut aluminum canopy frame with off-the-shelf rigid PV panel & boost MPPT (established Sun Trip / solar-bike prior art since 2013+). Avoid copying proprietary folding/telescoping linkages without FTO check.',
    searchUrl: 'https://patents.google.com/?q=solar+panel+canopy+bicycle+tricycle+B60L8%2F00',
  },
  {
    domain: '13S Li-ion Pack, Smart BMS & MPPT Solar Interlock',
    cpcCode: 'H02J 7/35 · B60L 53/51',
    riskLevel: 'Medium (Verify Implementation)',
    openDesignApproach:
      'Standard off-the-shelf 13S BMS + constant-voltage 54.6V boost MPPT + default-open charge-enable relay (CHARGE_EN) locking out motor drive during stationary charge.',
    searchUrl: 'https://patents.google.com/?q=solar+MPPT+electric+bicycle+battery+charge+interlock+H02J7%2F35',
  },
];

export const SAFETY_COMPLIANCE_MATRIX: SafetyComplianceItem[] = [
  {
    standard: 'EN 15194 (EU EPAC Reference)',
    region: 'European Union (Reference)',
    requirement: '250 W max continuous rated power, progressive assist taper cutting out at 25 km/h, pedal-assist only (no throttle), <= 48 V d.c. scope.',
    kitStatus:
      'Firmware tapers 22→25 km/h and caps battery input at 4.58 A (<= 250 W at 54.6 V). Open question: 13S pack is 48 V nominal / 54.6 V full — requires qualified review.',
  },
  {
    standard: 'UN 38.3 Lithium Battery Transport',
    region: 'Global / Shipping',
    requirement: 'Altitude, thermal, vibration, shock, external short, impact, overcharge, and forced-discharge test summary required to ship Li-ion packs.',
    kitStatus: 'Pack source currently UNVERIFIED; builders must source certified packs with UN 38.3 test reports.',
  },
  {
    standard: 'Mexico / US / LATAM E-Bike Regulations',
    region: 'Mexico (v1 First) & Americas',
    requirement: 'Class 1 (20 mph / 32 km/h pedal-assist, 750 W US federal) vs local municipal rules in Mexico City & LATAM.',
    kitStatus: 'Mexico conversion-kit rules flagged for qualified legal review in SAFETY.md. Firmware speed/power caps are configurable in config.h.',
  },
  {
    standard: 'Mechanical & Electrical Fail-Safes',
    region: 'All Builds (Mandatory)',
    requirement: 'DC >= 60 V main fuse (15 A ref.), torque arms on hub dropouts, PETG/ASA non-structural mounts, NC brake cutoffs, hardware WDT, Linux-free safety path.',
    kitStatus: 'Enforced in firmware & verified by unit tests + MuJoCo sim; physical hardware validation still required before riding.',
  },
];

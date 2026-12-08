// SPDX-License-Identifier: MIT
// Complete metadata, parametric controls, and OpenSCAD source for all 5 CAD parts in cad/.

export type CadPartId =
  | 'controller_box'
  | 'display_mount'
  | 'pas_bracket'
  | 'pi_zero_case'
  | 'solar_canopy_clamp';

export interface CadParamSpec {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
}

export interface CadPartSpec {
  id: CadPartId;
  filename: string;
  title: string;
  subtitle: string;
  material: string;
  license: string;
  safetyNote: string;
  bomItems: number[];
  params: CadParamSpec[];
  buildScad: (p: Record<string, number>) => string;
}

export const CAD_PARTS: CadPartSpec[] = [
  {
    id: 'controller_box',
    filename: 'controller_box.scad',
    title: 'Vented VESC Controller Box',
    subtitle: 'Frame-strapped PETG/ASA vented housing with cable glands and heatsink clearance',
    material: 'PETG or ASA · 0.2 mm layer · 35% gyroid infill (never PLA)',
    license: 'MIT',
    safetyNote: 'Carries only the controller (~250 g). Not waterproof and not a structural frame load.',
    bomItems: [2, 3, 16],
    params: [
      { key: 'ctrl_l', label: 'Controller Length', unit: 'mm', min: 60, max: 130, step: 2, defaultVal: 80 },
      { key: 'ctrl_w', label: 'Controller Width', unit: 'mm', min: 35, max: 80, step: 1, defaultVal: 45 },
      { key: 'ctrl_h', label: 'Controller Height', unit: 'mm', min: 18, max: 45, step: 1, defaultVal: 25 },
      { key: 'wall', label: 'Wall Thickness', unit: 'mm', min: 2, max: 4, step: 0.5, defaultVal: 2.5 },
    ],
    buildScad: (p) => `// SPDX-License-Identifier: MIT
// Vented box for a VESC-class controller, with frame-strap slots. Units: mm.
ctrl_l    = ${p.ctrl_l};    // controller length incl. heat sink
ctrl_w    = ${p.ctrl_w};
ctrl_h    = ${p.ctrl_h};
clear     = 3;
wall      = ${p.wall};
vent_w    = 3;
vent_gap  = 4;
strap_w   = 20;
strap_t   = 3;
cable_d   = 12;
part      = "base"; // "base" or "lid"

in_l = ctrl_l + 2 * clear; in_w = ctrl_w + 2 * clear; in_h = ctrl_h + clear;
out_l = in_l + 2 * wall;   out_w = in_w + 2 * wall;

module base() {
  difference() {
    cube([out_l, out_w, in_h + wall]);
    translate([wall, wall, wall]) cube([in_l, in_w, in_h + 1]);
    for (x = [wall + 5 : vent_w + vent_gap : out_l - wall - 5])
      translate([x, -1, wall + 4]) cube([vent_w, out_w + 2, in_h - 8]);
    translate([-1, out_w / 2, wall + in_h / 2]) rotate([0, 90, 0]) cylinder(d = cable_d, h = wall + 2, $fn = 48);
    translate([out_l - wall - 1, out_w / 2, wall + in_h / 2]) rotate([0, 90, 0]) cylinder(d = cable_d, h = wall + 2, $fn = 48);
  }
  for (x = [out_l * 0.25, out_l * 0.75])
    translate([x - strap_w / 2 - wall, 0, -strap_t - wall])
      difference() {
        cube([strap_w + 2 * wall, out_w, strap_t + wall]);
        translate([wall, -1, 0]) cube([strap_w, out_w + 2, strap_t]);
      }
}
base();`,
  },
  {
    id: 'display_mount',
    filename: 'display_mount.scad',
    title: 'Handlebar 1.3" OLED & ESP32 Mount',
    subtitle: 'Split M3 handlebar clamp with 20° rider-tilted tray for SH1106 OLED',
    material: 'PETG or ASA · 0.2 mm layer · 4 perimeters',
    license: 'MIT',
    safetyNote: 'Use M3 stainless bolt + nyloc nut. Match bar_d to grip area (22.2 mm) or stem area (31.8 mm).',
    bomItems: [6, 7, 16],
    params: [
      { key: 'bar_d', label: 'Handlebar Diameter', unit: 'mm', min: 20, max: 35, step: 0.2, defaultVal: 22.2 },
      { key: 'tray_w', label: 'Tray Width', unit: 'mm', min: 32, max: 60, step: 1, defaultVal: 40 },
      { key: 'tray_l', label: 'Tray Length', unit: 'mm', min: 36, max: 70, step: 1, defaultVal: 45 },
      { key: 'tilt', label: 'Rider Tilt Angle', unit: 'deg', min: 0, max: 35, step: 5, defaultVal: 20 },
    ],
    buildScad: (p) => `// SPDX-License-Identifier: MIT
// Handlebar clamp + tray for a 1.3 in OLED module and ESP32 board. Units: mm.
bar_d       = ${p.bar_d};   // 22.2 grip area, 31.8 stem area
clamp_w     = 14;
wall        = 3;
gap         = 2;
bolt_d      = 3.4;    // M3 clearance
tray_w      = ${p.tray_w};
tray_l      = ${p.tray_l};
tray_wall   = 2;
tray_depth  = 10;
tilt        = ${p.tilt};
$fn = 64;

module clamp() {
  difference() {
    union() {
      rotate([0, 90, 0]) cylinder(d = bar_d + 2 * wall, h = clamp_w, center = true);
      translate([0, 0, -(bar_d / 2 + wall + 6) / 2 - bar_d / 4])
        cube([clamp_w, 10, bar_d / 2 + wall + 6], center = true);
    }
    rotate([0, 90, 0]) cylinder(d = bar_d, h = clamp_w + 1, center = true);
    translate([0, 0, -bar_d]) cube([clamp_w + 1, gap, bar_d * 2], center = true);
    translate([0, 0, -(bar_d / 2 + wall + 3)]) rotate([90, 0, 0]) cylinder(d = bolt_d, h = 20, center = true);
  }
}
module tray() {
  difference() {
    cube([tray_w, tray_l, tray_depth], center = true);
    translate([0, 0, tray_wall]) cube([tray_w - 2 * tray_wall, tray_l - 2 * tray_wall, tray_depth], center = true);
    translate([0, -tray_l / 2, 0]) cube([8, 6, tray_depth], center = true);
  }
}
clamp();
translate([0, 0, bar_d / 2 + wall + tray_depth / 2]) rotate([-tilt, 0, 0]) tray();`,
  },
  {
    id: 'pas_bracket',
    filename: 'pas_bracket.scad',
    title: '8-Magnet Cadence PAS Sensor Bracket',
    subtitle: 'Cable-tied tube saddle positioning the Hall sensor 1–3 mm from crank magnets',
    material: 'PETG or ASA · 0.2 mm layer · 40% infill',
    license: 'MIT',
    safetyNote: 'Verify 1–3 mm air gap to the 8-magnet disc with zero mechanical rub across full crank rotation.',
    bomItems: [5, 16],
    params: [
      { key: 'tube_d', label: 'Frame Tube OD', unit: 'mm', min: 26, max: 52, step: 1, defaultVal: 35 },
      { key: 'offset_z', label: 'Drop Offset', unit: 'mm', min: 12, max: 45, step: 1, defaultVal: 25 },
      { key: 'sensor_l', label: 'Sensor Body Length', unit: 'mm', min: 16, max: 32, step: 1, defaultVal: 22 },
      { key: 'wall', label: 'Wall Thickness', unit: 'mm', min: 3, max: 6, step: 0.5, defaultVal: 4 },
    ],
    buildScad: (p) => `// SPDX-License-Identifier: MIT
// Bracket holding a cadence PAS sensor next to the 8-magnet disc. Units: mm.
tube_d      = ${p.tube_d};
saddle_l    = 30;
wall        = ${p.wall};
sensor_l    = ${p.sensor_l};
sensor_w    = 12;
sensor_t    = 6;
offset_z    = ${p.offset_z};    // set so gap to magnets is 1-3 mm
arm_t       = 5;
tie_w       = 5;
tie_t       = 2;
$fn = 64;

R = tube_d / 2;
base_z = -(R + wall);
difference() {
  union() {
    intersection() {
      rotate([0, 90, 0]) cylinder(r = R + wall, h = saddle_l, center = true);
      translate([0, 0, base_z + (R * 0.7 + wall) / 2]) cube([saddle_l, 2 * (R + wall), R * 0.7 + wall], center = true);
    }
    translate([-saddle_l / 2, -arm_t / 2, base_z - offset_z]) cube([saddle_l, arm_t, offset_z + 1]);
    translate([-(sensor_l / 2 + wall), -(sensor_t / 2 + wall), base_z - offset_z - sensor_w])
      cube([sensor_l + 2 * wall, sensor_t + 2 * wall, sensor_w]);
  }
  rotate([0, 90, 0]) cylinder(r = R, h = saddle_l + 2, center = true);
  for (x = [-saddle_l / 3, saddle_l / 3])
    translate([x, 0, base_z + wall / 2]) cube([tie_w, 2 * (R + wall) + 2, tie_t], center = true);
  translate([-sensor_l / 2, -sensor_t / 2, base_z - offset_z - sensor_w - 1])
    cube([sensor_l, sensor_t, sensor_w - wall + 1]);
}`,
  },
  {
    id: 'pi_zero_case',
    filename: 'pi_zero_case.scad',
    title: 'Raspberry Pi Zero 2 W Telemetry Case',
    subtitle: 'Splash-resistant 65×30 mm enclosure with M2.5 standoffs, UART port & strap loop',
    material: 'PETG or ASA · 0.2 mm layer · 25% infill',
    license: 'MIT',
    safetyNote: 'Informational dashboard only. Keep 5V buck converter isolated from the ESP32/Pico 2 rail.',
    bomItems: [18, 19, 20, 16],
    params: [
      { key: 'board_l', label: 'Board Length', unit: 'mm', min: 55, max: 90, step: 1, defaultVal: 65 },
      { key: 'board_w', label: 'Board Width', unit: 'mm', min: 26, max: 60, step: 1, defaultVal: 30 },
      { key: 'inner_h', label: 'Inner Height', unit: 'mm', min: 10, max: 26, step: 1, defaultVal: 14 },
      { key: 'wall', label: 'Wall Thickness', unit: 'mm', min: 1.6, max: 3.5, step: 0.2, defaultVal: 2 },
    ],
    buildScad: (p) => `// SPDX-License-Identifier: MIT
// Case for a Raspberry Pi Zero 2 W (65 x 30 mm board), dashboard option. Units: mm.
board_l   = ${p.board_l};
board_w   = ${p.board_w};
hole_dx   = 58;
hole_dy   = 23;
hole_d    = 2.75;    // M2.5 self-tap
standoff  = 3;
clear     = 1.5;
wall      = ${p.wall};
inner_h   = ${p.inner_h};
cable_w   = 12;
strap_w   = 20;
strap_t   = 3;
part      = "base";
$fn = 32;

in_l = board_l + 2 * clear; in_w = board_w + 2 * clear;
out_l = in_l + 2 * wall;    out_w = in_w + 2 * wall;
module base() {
  difference() {
    cube([out_l, out_w, inner_h + wall]);
    translate([wall, wall, wall]) cube([in_l, in_w, inner_h + 1]);
    translate([-1, out_w / 2 - cable_w / 2, wall + standoff]) cube([wall + 2, cable_w, inner_h]);
  }
  ox = wall + clear + (board_l - hole_dx) / 2;
  oy = wall + clear + (board_w - hole_dy) / 2;
  for (x = [0, hole_dx], y = [0, hole_dy])
    translate([ox + x, oy + y, wall])
      difference() { cylinder(d = 5, h = standoff); cylinder(d = hole_d, h = standoff + 1); }
  translate([out_l / 2 - strap_w / 2 - wall, 0, -strap_t - wall])
    difference() {
      cube([strap_w + 2 * wall, out_w, strap_t + wall]);
      translate([wall, -1, 0]) cube([strap_w, out_w + 2, strap_t]);
    }
}
base();`,
  },
  {
    id: 'solar_canopy_clamp',
    filename: 'solar_canopy_clamp.scad',
    title: 'Solar Canopy Strut-to-Panel Clamp (David’s Trike)',
    subtitle: 'Parametric 22 mm aluminum strut collar & panel frame saddle for overhead solar roofs',
    material: 'ASA (UV-stable) for fitment jigs · CNC Aluminum 6061 for road structural loads',
    license: 'MIT',
    safetyNote:
      'Overhead solar panels experience wind lift at 25+ km/h. Use 3D-printed ASA for prototyping/fit checks only; machine or use stainless U-bolts for permanent road riding.',
    bomItems: [12, 16, 22],
    params: [
      { key: 'strut_d', label: 'Canopy Strut OD', unit: 'mm', min: 16, max: 32, step: 1, defaultVal: 22 },
      { key: 'rail_w', label: 'Panel Frame Width', unit: 'mm', min: 20, max: 45, step: 1, defaultVal: 30 },
      { key: 'rail_h', label: 'Panel Frame Height', unit: 'mm', min: 15, max: 35, step: 1, defaultVal: 22 },
      { key: 'tilt_deg', label: 'Canopy Pitch Tilt', unit: 'deg', min: -10, max: 15, step: 1, defaultVal: 0 },
    ],
    buildScad: (p) => `// SPDX-License-Identifier: MIT
// Parametric canopy strut-to-panel rail clamp for a solar recumbent trike canopy
// (inspired by David Ligouy's Bank on the Climate solar trike). Units: mm.
strut_d    = ${p.strut_d};
rail_w     = ${p.rail_w};
rail_h     = ${p.rail_h};
wall       = 4.0;
clamp_h    = 28.0;
gap        = 2.5;
bolt_d     = 5.4;    // M5 bolt clearance
tilt_deg   = ${p.tilt_deg};
$fn = 64;

module strut_collar() {
  difference() {
    union() {
      cylinder(d = strut_d + 2 * wall, h = clamp_h, center = true);
      translate([strut_d / 2 + wall + 4, 0, 0]) cube([12, 14, clamp_h], center = true);
    }
    cylinder(d = strut_d, h = clamp_h + 2, center = true);
    translate([strut_d / 2 + 5, 0, 0]) cube([strut_d, gap, clamp_h + 2], center = true);
    translate([strut_d / 2 + wall + 5, 0, 0]) rotate([90, 0, 0]) cylinder(d = bolt_d, h = 24, center = true);
  }
}
module panel_saddle() {
  difference() {
    cube([rail_w + 2 * wall, rail_w, rail_h + wall], center = true);
    translate([0, 0, wall / 2 + 0.5]) cube([rail_w, rail_w + 2, rail_h + 1], center = true);
    rotate([0, 90, 0]) cylinder(d = bolt_d, h = rail_w + 2 * wall + 2, center = true);
  }
}
strut_collar();
translate([0, 0, clamp_h / 2 + (rail_h + wall) / 2 - 2]) rotate([0, tilt_deg, 0]) panel_saddle();`,
  },
];

// SPDX-License-Identifier: MIT
// Parametric canopy strut-to-panel rail clamp for a solar recumbent trike canopy
// (inspired by David Ligouy's Bank on the Climate solar trike). Units: mm.
// Note: Printed PETG/ASA parts are for light-duty/prototyping guides only; use
// aluminum or stainless U-bolts/brackets for structural overhead canopy loads.

strut_d    = 22.0;   // vertical aluminum canopy strut OD (e.g. 20-25 mm)
rail_w     = 30.0;   // solar panel aluminum frame lip / rail width
rail_h     = 22.0;   // solar panel frame height
wall       = 4.0;    // wall thickness
clamp_h    = 28.0;   // clamp sleeve height
gap        = 2.5;    // split pinch gap
bolt_d     = 5.4;    // M5 bolt clearance
tilt_deg   = 0;      // optional canopy pitch angle (degrees)
$fn = 64;

module strut_collar() {
  difference() {
    union() {
      cylinder(d = strut_d + 2 * wall, h = clamp_h, center = true);
      translate([strut_d / 2 + wall + 4, 0, 0])
        cube([12, 14, clamp_h], center = true);  // pinch bolt ear
    }
    cylinder(d = strut_d, h = clamp_h + 2, center = true);
    translate([strut_d / 2 + 5, 0, 0])
      cube([strut_d, gap, clamp_h + 2], center = true);
    translate([strut_d / 2 + wall + 5, 0, 0])
      rotate([90, 0, 0]) cylinder(d = bolt_d, h = 24, center = true);
  }
}

module panel_saddle() {
  difference() {
    cube([rail_w + 2 * wall, rail_w, rail_h + wall], center = true);
    translate([0, 0, wall / 2 + 0.5])
      cube([rail_w, rail_w + 2, rail_h + 1], center = true);
    // Side M5 bolt through panel frame flange
    rotate([0, 90, 0]) cylinder(d = bolt_d, h = rail_w + 2 * wall + 2, center = true);
  }
}

strut_collar();
translate([0, 0, clamp_h / 2 + (rail_h + wall) / 2 - 2])
  rotate([0, tilt_deg, 0])
    panel_saddle();

// SPDX-License-Identifier: MIT
// Vented box for a VESC-class controller, with frame-strap slots. Units: mm.
// Measure your controller and heat sink first; this box is not waterproof.
ctrl_l    = 80;    // controller length incl. heat sink
ctrl_w    = 45;
ctrl_h    = 25;
clear     = 3;     // clearance each side
wall      = 2.5;
vent_w    = 3;
vent_gap  = 4;
strap_w   = 20;    // hose clamp / strap width
strap_t   = 3;
cable_d   = 12;    // phase + battery cable gland hole
part      = "base"; // "base" or "lid"

in_l = ctrl_l + 2 * clear; in_w = ctrl_w + 2 * clear; in_h = ctrl_h + clear;
out_l = in_l + 2 * wall;   out_w = in_w + 2 * wall;

module base() {
  difference() {
    cube([out_l, out_w, in_h + wall]);
    translate([wall, wall, wall]) cube([in_l, in_w, in_h + 1]);
    for (x = [wall + 5 : vent_w + vent_gap : out_l - wall - 5])          // side vents
      translate([x, -1, wall + 4]) cube([vent_w, out_w + 2, in_h - 8]);
    translate([-1, out_w / 2, wall + in_h / 2]) rotate([0, 90, 0]) cylinder(d = cable_d, h = wall + 2, $fn = 48);
    translate([out_l - wall - 1, out_w / 2, wall + in_h / 2]) rotate([0, 90, 0]) cylinder(d = cable_d, h = wall + 2, $fn = 48);
  }
  for (x = [out_l * 0.25, out_l * 0.75])                                // strap loops underneath
    translate([x - strap_w / 2 - wall, 0, -strap_t - wall])
      difference() {
        cube([strap_w + 2 * wall, out_w, strap_t + wall]);
        translate([wall, -1, 0]) cube([strap_w, out_w + 2, strap_t]);
      }
}

module lid() {
  difference() {
    union() {
      cube([out_l, out_w, wall]);
      translate([wall + 0.3, wall + 0.3, wall]) cube([in_l - 0.6, in_w - 0.6, 4]);
    }
    translate([wall + 2, wall + 2, wall]) cube([in_l - 4, in_w - 4, 5]);
  }
}

if (part == "lid") lid(); else base();

// SPDX-License-Identifier: MIT
// Case for a Raspberry Pi Zero 2 W (65 x 30 mm board), dashboard option. Units: mm.
// Splash-resistant at best, not waterproof. Strap slots for the handlebar or stem.
board_l   = 65;
board_w   = 30;
hole_dx   = 58;      // mounting hole spacing (check your board)
hole_dy   = 23;
hole_d    = 2.75;    // M2.5 self-tap
standoff  = 3;
clear     = 1.5;
wall      = 2;
inner_h   = 14;      // room for a 2x20 header and cables
cable_w   = 12;      // side cut-out for USB power / UART cable
strap_w   = 20;
strap_t   = 3;
part      = "base";  // "base" or "lid"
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
  translate([out_l / 2 - strap_w / 2 - wall, 0, -strap_t - wall])     // strap loop underneath
    difference() {
      cube([strap_w + 2 * wall, out_w, strap_t + wall]);
      translate([wall, -1, 0]) cube([strap_w, out_w + 2, strap_t]);
    }
}

module lid() {
  difference() {
    union() {
      cube([out_l, out_w, wall]);
      translate([wall + 0.3, wall + 0.3, wall]) cube([in_l - 0.6, in_w - 0.6, 3]);
    }
    translate([wall + 2, wall + 2, wall]) cube([in_l - 4, in_w - 4, 4]);
  }
}

if (part == "lid") lid(); else base();

// SPDX-License-Identifier: MIT
// Handlebar clamp + tray for a 1.3 in OLED module and ESP32 board. Units: mm.
bar_d       = 22.2;   // handlebar diameter at mount point (22.2 grip area, 31.8 stem area)
clamp_w     = 14;     // clamp band width
wall        = 3;
gap         = 2;      // split gap for tightening
bolt_d      = 3.4;    // M3 clearance
tray_w      = 40;     // fits module width + margin
tray_l      = 45;
tray_wall   = 2;
tray_depth  = 10;
tilt        = 20;     // degrees toward rider
$fn = 64;

module clamp() {
  difference() {
    union() {
      rotate([0, 90, 0]) cylinder(d = bar_d + 2 * wall, h = clamp_w, center = true);
      translate([0, 0, -(bar_d / 2 + wall + 6) / 2 - bar_d / 4])
        cube([clamp_w, 10, bar_d / 2 + wall + 6], center = true);   // bolt ear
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
    translate([0, -tray_l / 2, 0]) cube([8, 6, tray_depth], center = true);   // cable exit
  }
}

clamp();
translate([0, 0, bar_d / 2 + wall + tray_depth / 2]) rotate([-tilt, 0, 0]) tray();

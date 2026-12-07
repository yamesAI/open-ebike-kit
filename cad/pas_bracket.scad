// SPDX-License-Identifier: MIT
// Bracket holding a cadence PAS sensor next to the magnet disc. Units: mm.
// Saddle sits under a frame tube near the bottom bracket, held by two cable ties.
tube_d      = 35;    // frame tube diameter where it mounts
saddle_l    = 30;    // saddle length along the tube
wall        = 4;
sensor_l    = 22;    // sensor body length
sensor_w    = 12;
sensor_t    = 6;
offset_z    = 25;    // drop from saddle to sensor (set so gap to magnets is 1-3 mm)
arm_t       = 5;
tie_w       = 5;     // cable tie width
tie_t       = 2;     // cable tie thickness
$fn = 64;

R = tube_d / 2;
base_z = -(R + wall);

difference() {
  union() {
    intersection() {                                                   // lower half-shell saddle
      rotate([0, 90, 0]) cylinder(r = R + wall, h = saddle_l, center = true);
      translate([0, 0, base_z + (R * 0.7 + wall) / 2]) cube([saddle_l, 2 * (R + wall), R * 0.7 + wall], center = true);
    }
    translate([-saddle_l / 2, -arm_t / 2, base_z - offset_z]) cube([saddle_l, arm_t, offset_z + 1]);  // arm
    translate([-(sensor_l / 2 + wall), -(sensor_t / 2 + wall), base_z - offset_z - sensor_w])
      cube([sensor_l + 2 * wall, sensor_t + 2 * wall, sensor_w]);                                 // sensor cradle
  }
  rotate([0, 90, 0]) cylinder(r = R, h = saddle_l + 2, center = true);                            // tube
  for (x = [-saddle_l / 3, saddle_l / 3])                                                          // tie tunnels
    translate([x, 0, base_z + wall / 2]) cube([tie_w, 2 * (R + wall) + 2, tie_t], center = true);
  translate([-sensor_l / 2, -sensor_t / 2, base_z - offset_z - sensor_w - 1])
    cube([sensor_l, sensor_t, sensor_w - wall + 1]);                                                // sensor pocket
}

// SPDX-License-Identifier: MIT
// MuJoCo MJCF model for open-ebike-kit (v1 reference build):
// - 26 in wheels (WHEEL_CIRC_M = 2.07 m -> radius R = 0.3295 m)
// - 48V geared rear hub motor (250W class)
// - 13S Li-ion pack (down-tube mounted), VESC controller box, 8-magnet PAS crankset
// - Coordinate convention: +Z up, +X forward, +Y left (SI units, radians)

export const WHEEL_CIRC_M = 2.07;
export const WHEEL_RADIUS_M = WHEEL_CIRC_M / (2 * Math.PI); // 0.32945 m

export interface TrackFeature {
  name: string;
  x: number;
  y: number;
  z: number;
  hx: number;
  hy: number;
  hz: number;
  pitchRad: number;
  kind: 'ramp' | 'bump' | 'plateau';
}

// Physical 3D obstacles along the MuJoCo test track (+X forward)
export const TRACK_FEATURES: TrackFeature[] = [
  // Gentle speed bumps at 35m, 39m, 43m (suspension/ride test)
  { name: 'bump_1', x: 35, y: 0, z: -0.025, hx: 0.45, hy: 3.0, hz: 0.055, pitchRad: 0, kind: 'bump' },
  { name: 'bump_2', x: 39, y: 0, z: -0.025, hx: 0.45, hy: 3.0, hz: 0.055, pitchRad: 0, kind: 'bump' },
  { name: 'bump_3', x: 43, y: 0, z: -0.025, hx: 0.45, hy: 3.0, hz: 0.055, pitchRad: 0, kind: 'bump' },

  // 7% Test Overpass Bridge (starts at x=70m, climbs 1.4m over 20m, flat 16m deck, descends 20m)
  { name: 'ramp_up', x: 80, y: 0, z: 0.65, hx: 10.1, hy: 3.2, hz: 0.08, pitchRad: -0.07, kind: 'ramp' },
  { name: 'bridge_deck', x: 98, y: 0, z: 1.35, hx: 8.1, hy: 3.2, hz: 0.08, pitchRad: 0, kind: 'plateau' },
  { name: 'ramp_down', x: 116, y: 0, z: 0.65, hx: 10.1, hy: 3.2, hz: 0.08, pitchRad: 0.07, kind: 'ramp' },

  // Second steeper 10% Hill Climb Test at x=165m
  { name: 'hill_up', x: 175, y: 0, z: 0.94, hx: 10.15, hy: 3.2, hz: 0.08, pitchRad: -0.1, kind: 'ramp' },
  { name: 'hill_top', x: 193, y: 0, z: 1.94, hx: 8.1, hy: 3.2, hz: 0.08, pitchRad: 0, kind: 'plateau' },
  { name: 'hill_down', x: 211, y: 0, z: 0.94, hx: 10.15, hy: 3.2, hz: 0.08, pitchRad: 0.1, kind: 'ramp' },
];

export function buildEbikeMjcfXml(): string {
  const r = WHEEL_RADIUS_M.toFixed(4);
  const trackGeoms = TRACK_FEATURES.map((f) => {
    const rgba =
      f.kind === 'bump'
        ? '0.95 0.65 0.15 1'
        : f.kind === 'ramp'
        ? '0.32 0.36 0.42 1'
        : '0.26 0.30 0.36 1';
    return `    <geom name="${f.name}" type="box" pos="${f.x} ${f.y} ${f.z}" euler="0 ${f.pitchRad} 0" size="${f.hx} ${f.hy} ${f.hz}" rgba="${rgba}" contype="1" conaffinity="1" friction="1.05 0.005 0.001" solref="0.015 1"/>`;
  }).join('\n');

  return `<mujoco model="open_ebike_kit_v1">
  <compiler angle="radian" inertiafromgeom="false"/>
  <option timestep="0.004" gravity="0 0 -9.81" integrator="implicitfast" iterations="40" cone="elliptic"/>

  <default>
    <default class="visual">
      <geom group="2" contype="0" conaffinity="0" density="0" mass="0"/>
    </default>
    <default class="collision">
      <geom group="3" contype="1" conaffinity="1" solref="0.012 1.0" solimp="0.9 0.95 0.001"/>
    </default>
  </default>

  <worldbody>
    <light pos="0 0 12" dir="0 0 -1" diffuse="0.9 0.9 0.9"/>

    <!-- Infinite flat test proving ground -->
    <geom name="ground" type="plane" pos="0 0 0" size="500 500 0.1"
          rgba="0.16 0.18 0.21 1" contype="1" conaffinity="1"
          friction="1.05 0.005 0.001" solref="0.012 1.0"/>

    <!-- Physical 3D bumps and grade test ramps -->
${trackGeoms}

    <!-- Open e-bike conversion kit v1: 26" bike + 48V geared rear hub + 13S pack + VESC + PAS -->
    <body name="ebike_chassis" pos="0 0 ${r}">
      <freejoint name="chassis_free"/>
      <!-- Combined frame (12 kg) + 13S pack (3.8 kg) + VESC/mounts (1.2 kg) + rider (68 kg) -->
      <inertial pos="0.01 0 0.48" mass="85.0" diaginertia="12.0 16.0 7.5"/>

      <!-- Safety undercarriage collider (only engages if bike tips past normal lean) -->
      <geom name="frame_collider" class="collision" type="capsule" fromto="-0.35 0 0.12 0.35 0 0.38"
            size="0.045" rgba="0.2 0.7 1.0 0.4"/>

      <!-- Visual diamond frame tubes (group 2) -->
      <geom name="down_tube" class="visual" type="capsule" fromto="-0.04 0 -0.02 0.45 0 0.37" size="0.022" rgba="0.16 0.20 0.26 1"/>
      <geom name="top_tube" class="visual" type="capsule" fromto="-0.19 0 0.47 0.415 0 0.49" size="0.018" rgba="0.16 0.20 0.26 1"/>
      <geom name="seat_tube" class="visual" type="capsule" fromto="-0.04 0 -0.02 -0.21 0 0.56" size="0.018" rgba="0.16 0.20 0.26 1"/>
      <geom name="head_tube" class="visual" type="capsule" fromto="0.46 0 0.35 0.41 0 0.51" size="0.022" rgba="0.16 0.20 0.26 1"/>
      <geom name="chainstay_l" class="visual" type="capsule" fromto="-0.04 0.035 -0.02 -0.48 0.065 0" size="0.011" rgba="0.16 0.20 0.26 1"/>
      <geom name="chainstay_r" class="visual" type="capsule" fromto="-0.04 -0.035 -0.02 -0.48 -0.065 0" size="0.011" rgba="0.16 0.20 0.26 1"/>
      <geom name="seatstay_l" class="visual" type="capsule" fromto="-0.19 0.025 0.46 -0.48 0.065 0" size="0.009" rgba="0.16 0.20 0.26 1"/>
      <geom name="seatstay_r" class="visual" type="capsule" fromto="-0.19 -0.025 0.46 -0.48 -0.065 0" size="0.009" rgba="0.16 0.20 0.26 1"/>
      <geom name="battery_pack" class="visual" type="box" pos="0.19 0 0.22" euler="0 -0.67 0" size="0.175 0.045 0.055" rgba="0.08 0.11 0.15 1"/>
      <geom name="vesc_box" class="visual" type="box" pos="0.14 0 0.44" size="0.0455 0.028 0.0155" rgba="0.95 0.45 0.12 1"/>

      <!-- Rear wheel with 48V 250W Geared Hub Motor (26 in, R = 0.3295 m) -->
      <body name="rear_wheel" pos="-0.48 0 0">
        <joint name="rear_wheel_joint" type="hinge" axis="0 1 0" damping="0.015" armature="0.08"/>
        <inertial pos="0 0 0" mass="5.8" diaginertia="0.14 0.26 0.14"/>
        <!-- Ellipsoid tire profile gives exact 0.3295 m rolling radius and smooth lean contact -->
        <geom name="rear_tire_col" class="collision" type="ellipsoid" size="${r} 0.034 ${r}"
              rgba="0.1 0.85 0.55 0.45" condim="3" friction="1.15 0.01 0.002"/>
        <geom name="rear_hub_vis" class="visual" type="cylinder" euler="1.5708 0 0" size="0.088 0.042" rgba="0.72 0.76 0.82 1"/>
      </body>

      <!-- Bottom bracket crankset + 8-magnet PAS cadence sensor disc -->
      <body name="crankset" pos="-0.04 0 -0.02">
        <joint name="crank_joint" type="hinge" axis="0 1 0" damping="0.18" armature="0.02"/>
        <inertial pos="0 0 0" mass="1.2" diaginertia="0.02 0.03 0.02"/>
        <geom name="pas_disc_vis" class="visual" type="cylinder" pos="0 0.045 0" euler="1.5708 0 0" size="0.042 0.004" rgba="0.12 0.14 0.18 1"/>
      </body>

      <!-- Front steering fork + handlebar + 1.3" OLED display mount + NC brake levers -->
      <body name="front_fork" pos="0.435 0 0.43">
        <!-- Head tube steering axis (~72.6 deg head angle, positive mechanical trail) -->
        <joint name="steer_joint" type="hinge" axis="-0.298 0 0.9545" limited="true" range="-0.62 0.62"
               damping="2.2" armature="0.06"/>
        <inertial pos="0.07 0 -0.06" mass="2.8" diaginertia="0.16 0.15 0.05"/>
        <geom name="fork_leg_l" class="visual" type="capsule" fromto="0.02 0.04 -0.08 0.165 0.052 -0.43" size="0.014" rgba="0.18 0.22 0.28 1"/>
        <geom name="fork_leg_r" class="visual" type="capsule" fromto="0.02 -0.04 -0.08 0.165 -0.052 -0.43" size="0.014" rgba="0.18 0.22 0.28 1"/>
        <geom name="handlebar" class="visual" type="capsule" fromto="-0.01 -0.32 0.16 -0.01 0.32 0.16" size="0.013" rgba="0.12 0.14 0.16 1"/>
        <geom name="oled_mount" class="visual" type="box" pos="0.02 0 0.19" euler="0 0.35 0" size="0.022 0.02 0.006" rgba="0.08 0.78 0.95 1"/>

        <!-- Front 26 in wheel -->
        <body name="front_wheel" pos="0.165 0 -0.43">
          <joint name="front_wheel_joint" type="hinge" axis="0 1 0" damping="0.012" armature="0.05"/>
          <inertial pos="0 0 0" mass="2.6" diaginertia="0.10 0.19 0.10"/>
          <geom name="front_tire_col" class="collision" type="ellipsoid" size="${r} 0.032 ${r}"
                rgba="0.1 0.85 0.55 0.45" condim="3" friction="1.05 0.01 0.002"/>
        </body>
      </body>
    </body>
  </worldbody>

  <actuator>
    <!-- 0: Combined Rear Hub Motor (VESC) + Rider Drivetrain + Rear Brake torque (N*m) -->
    <motor name="rear_drive" joint="rear_wheel_joint" gear="1" ctrllimited="true" ctrlrange="-120 120"/>
    <!-- 1: Front Brake torque (N*m) -->
    <motor name="front_brake" joint="front_wheel_joint" gear="1" ctrllimited="true" ctrlrange="-100 100"/>
    <!-- 2: Steering torque from rider hands / balance controller (N*m) -->
    <motor name="steer_torque" joint="steer_joint" gear="1" ctrllimited="true" ctrlrange="-35 35"/>
    <!-- 3: Crankset cadence torque (N*m) -->
    <motor name="crank_drive" joint="crank_joint" gear="1" ctrllimited="true" ctrlrange="-25 25"/>
  </actuator>
</mujoco>`;
}

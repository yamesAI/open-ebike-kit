// SPDX-License-Identifier: MIT
// MuJoCo MJCF model for David Ligouy's Solar Recumbent Tadpole Trike
// (inspired by bankontheclimate.com — Solo Red/Yellow & "Ibn Battuta" Silver canopy trikes).
// - Two 20" independently steered front wheels (R = 0.254 m) with Ackermann kingpins
// - One 26" driven rear wheel (R = 0.3295 m) with 48V 250W geared hub motor
// - Forward recumbent boom with spinning 8-magnet PAS crankset
// - Overhead rigid-framed solar canopy (~1.72 x 0.96 m, 260W peak) on 4 metallic struts
// - Natural 3-point tadpole stability (+Z up, +X forward, +Y left, SI units)

import { TRACK_FEATURES, WHEEL_RADIUS_M } from './ebikeModel';

export const TRIKE_FRONT_WHEEL_R = 0.254; // 20-inch front wheels
export const TRIKE_REAR_WHEEL_R = WHEEL_RADIUS_M; // 26-inch rear hub motor wheel (0.3295 m)

export function buildSolarTrikeMjcfXml(): string {
  const rRear = TRIKE_REAR_WHEEL_R.toFixed(4);
  const rFront = TRIKE_FRONT_WHEEL_R.toFixed(4);
  const frontZOffset = (TRIKE_FRONT_WHEEL_R - TRIKE_REAR_WHEEL_R).toFixed(4); // -0.0755 m

  const trackGeoms = TRACK_FEATURES.map((f) => {
    const rgba =
      f.kind === 'bump'
        ? '0.95 0.65 0.15 1'
        : f.kind === 'ramp'
        ? '0.32 0.36 0.42 1'
        : '0.26 0.30 0.36 1';
    return `    <geom name="${f.name}" type="box" pos="${f.x} ${f.y} ${f.z}" euler="0 ${f.pitchRad} 0" size="${f.hx} ${f.hy} ${f.hz}" rgba="${rgba}" contype="1" conaffinity="1" friction="1.05 0.005 0.001" solref="0.015 1"/>`;
  }).join('\n');

  return `<mujoco model="david_solar_recumbent_trike">
  <compiler angle="radian" inertiafromgeom="false"/>
  <option timestep="0.004" gravity="0 0 -9.81" integrator="implicitfast" iterations="45" cone="elliptic"/>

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

    <geom name="ground" type="plane" pos="0 0 0" size="500 500 0.1"
          rgba="0.16 0.18 0.21 1" contype="1" conaffinity="1"
          friction="1.05 0.005 0.001" solref="0.012 1.0"/>

${trackGeoms}

    <!-- David's Solar Recumbent Tadpole Trike: origin at rear axle height z = 0.3295 m -->
    <body name="trike_chassis" pos="0 0 ${rRear}">
      <freejoint name="chassis_free"/>
      <!-- Low-CG recumbent trike (28 kg trike + solar canopy + pack + bags) + 70 kg rider = 98 kg -->
      <inertial pos="0.06 0 0.26" mass="98.0" diaginertia="18.0 24.0 20.0"/>

      <!-- Under-frame safety collider -->
      <geom name="boom_collider" class="collision" type="capsule" fromto="-0.55 0 -0.02 0.72 0 0.04"
            size="0.04" rgba="0.2 0.7 1.0 0.4"/>

      <!-- Visual reference geoms (detailed rendering handled by Three.js synced to bodies) -->
      <geom name="main_boom_vis" class="visual" type="capsule" fromto="-0.78 0 0 0.88 0 0.08" size="0.024" rgba="0.82 0.15 0.15 1"/>
      <geom name="crossbar_vis" class="visual" type="capsule" fromto="0.46 -0.39 -0.075 0.46 0.39 -0.075" size="0.02" rgba="0.82 0.15 0.15 1"/>
      <geom name="solar_canopy_vis" class="visual" type="box" pos="0.02 0 1.18" size="0.86 0.48 0.015" rgba="0.10 0.25 0.65 1"/>

      <!-- Rear 26 in driven wheel with 48V 250W geared hub motor -->
      <body name="rear_wheel" pos="-0.78 0 0">
        <joint name="rear_wheel_joint" type="hinge" axis="0 1 0" damping="0.015" armature="0.08"/>
        <inertial pos="0 0 0" mass="5.8" diaginertia="0.14 0.26 0.14"/>
        <geom name="rear_tire_col" class="collision" type="ellipsoid" size="${rRear} 0.034 ${rRear}"
              rgba="0.1 0.85 0.55 0.45" condim="3" friction="1.15 0.01 0.002"/>
      </body>

      <!-- Forward recumbent boom crankset + 8-magnet PAS disc -->
      <body name="crankset" pos="0.88 0 0.08">
        <joint name="crank_joint" type="hinge" axis="0 1 0" damping="0.18" armature="0.02"/>
        <inertial pos="0 0 0" mass="1.2" diaginertia="0.02 0.03 0.02"/>
        <geom name="pas_disc_vis" class="visual" type="cylinder" pos="0 0.045 0" euler="1.5708 0 0" size="0.042 0.004" rgba="0.12 0.14 0.18 1"/>
      </body>

      <!-- Front-Left Kingpin Knuckle + 20 in Wheel -->
      <body name="front_knuckle_l" pos="0.46 0.40 ${frontZOffset}">
        <joint name="steer_l_joint" type="hinge" axis="-0.14 0 0.99" limited="true" range="-0.62 0.62"
               damping="2.0" armature="0.05"/>
        <inertial pos="0 0 0" mass="1.1" diaginertia="0.03 0.03 0.03"/>
        <body name="front_wheel_l" pos="0 0.04 0">
          <joint name="front_wheel_l_joint" type="hinge" axis="0 1 0" damping="0.012" armature="0.04"/>
          <inertial pos="0 0 0" mass="2.2" diaginertia="0.07 0.13 0.07"/>
          <geom name="front_tire_l_col" class="collision" type="ellipsoid" size="${rFront} 0.028 ${rFront}"
                rgba="0.1 0.85 0.55 0.45" condim="3" friction="1.10 0.01 0.002"/>
        </body>
      </body>

      <!-- Front-Right Kingpin Knuckle + 20 in Wheel -->
      <body name="front_knuckle_r" pos="0.46 -0.40 ${frontZOffset}">
        <joint name="steer_r_joint" type="hinge" axis="-0.14 0 0.99" limited="true" range="-0.62 0.62"
               damping="2.0" armature="0.05"/>
        <inertial pos="0 0 0" mass="1.1" diaginertia="0.03 0.03 0.03"/>
        <body name="front_wheel_r" pos="0 -0.04 0">
          <joint name="front_wheel_r_joint" type="hinge" axis="0 1 0" damping="0.012" armature="0.04"/>
          <inertial pos="0 0 0" mass="2.2" diaginertia="0.07 0.13 0.07"/>
          <geom name="front_tire_r_col" class="collision" type="ellipsoid" size="${rFront} 0.028 ${rFront}"
                rgba="0.1 0.85 0.55 0.45" condim="3" friction="1.10 0.01 0.002"/>
        </body>
      </body>
    </body>
  </worldbody>

  <actuator>
    <!-- 0: Rear 48V hub motor + rider drivetrain + rear brake -->
    <motor name="rear_drive" joint="rear_wheel_joint" gear="1" ctrllimited="true" ctrlrange="-130 130"/>
    <!-- 1: Front-left mechanical disc brake -->
    <motor name="front_brake_l" joint="front_wheel_l_joint" gear="1" ctrllimited="true" ctrlrange="-90 90"/>
    <!-- 2: Front-right mechanical disc brake -->
    <motor name="front_brake_r" joint="front_wheel_r_joint" gear="1" ctrllimited="true" ctrlrange="-90 90"/>
    <!-- 3: Left kingpin steering torque -->
    <motor name="steer_l" joint="steer_l_joint" gear="1" ctrllimited="true" ctrlrange="-35 35"/>
    <!-- 4: Right kingpin steering torque -->
    <motor name="steer_r" joint="steer_r_joint" gear="1" ctrllimited="true" ctrlrange="-35 35"/>
    <!-- 5: Forward boom crankset cadence drive -->
    <motor name="crank_drive" joint="crank_joint" gear="1" ctrllimited="true" ctrlrange="-25 25"/>
  </actuator>
</mujoco>`;
}

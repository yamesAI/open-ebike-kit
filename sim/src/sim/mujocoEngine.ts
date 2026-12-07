// SPDX-License-Identifier: MIT
// MuJoCo WASM physics engine wrapper for open-ebike-kit v1.

import loadMujoco, { type DoubleBuffer, type MainModule, type MjData, type MjModel } from '@mujoco/mujoco';
import mujocoWasmUrl from '@mujoco/mujoco/mujoco.wasm?url';
import type { BodyPose } from '../scene/ebikeScene';
import { buildEbikeMjcfXml, WHEEL_RADIUS_M } from './ebikeModel';

export interface StepCommand {
  targetCadenceRpm: number; // Rider pedaling cadence (0..115 RPM)
  motorTorqueNm: number; // VESC 48V rear hub motor torque (N*m)
  brake: boolean; // NC mechanical brake levers squeezed
  steerDeg: number; // Rider desired steer angle (-25..+25 deg)
  gradePercent: number; // Continuous virtual road grade (%) via gravity vector
  captureContacts: boolean;
}

export interface PhysicsSnapshot {
  simTimeS: number;
  speedMs: number;
  speedKmh: number;
  rearWheelOmega: number;
  crankRpm: number;
  crankAngleRad: number;
  chassisX: number;
  chassisY: number;
  chassisZ: number;
  rollDeg: number;
  pitchDeg: number;
  poses: Record<string, BodyPose>;
  contacts: Array<{ pos: [number, number, number]; normalForce: number }>;
}

const BODY_NAMES = ['ebike_chassis', 'rear_wheel', 'crankset', 'front_fork', 'front_wheel'] as const;

export class MujocoEbikeEngine {
  private mujoco!: MainModule;
  private model!: MjModel;
  private data!: MjData;
  private forceBuf!: DoubleBuffer;

  private bodyIds: Record<string, number> = {};
  private chassisId = 1;
  private rearDof = 0;
  private frontDof = 0;
  private steerQpos = 0;
  private steerDof = 0;
  private crankDof = 0;
  private crankQpos = 0;

  public async init(): Promise<void> {
    this.mujoco = await loadMujoco({
      locateFile: (path: string) => (path.endsWith('.wasm') ? mujocoWasmUrl : path),
    });

    const xml = buildEbikeMjcfXml();
    this.model = this.mujoco.MjModel.from_xml_string(xml);
    this.data = new this.mujoco.MjData(this.model);
    this.forceBuf = new this.mujoco.DoubleBuffer(6);

    const mjOBJ_BODY = this.mujoco.mjtObj.mjOBJ_BODY.value;
    const mjOBJ_JOINT = this.mujoco.mjtObj.mjOBJ_JOINT.value;

    for (const name of BODY_NAMES) {
      this.bodyIds[name] = this.mujoco.mj_name2id(this.model, mjOBJ_BODY, name);
    }
    this.chassisId = this.bodyIds['ebike_chassis'];

    const jntRear = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'rear_wheel_joint');
    const jntFront = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'front_wheel_joint');
    const jntSteer = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'steer_joint');
    const jntCrank = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'crank_joint');

    this.rearDof = this.model.jnt_dofadr[jntRear];
    this.frontDof = this.model.jnt_dofadr[jntFront];
    this.steerQpos = this.model.jnt_qposadr[jntSteer];
    this.steerDof = this.model.jnt_dofadr[jntSteer];
    this.crankQpos = this.model.jnt_qposadr[jntCrank];
    this.crankDof = this.model.jnt_dofadr[jntCrank];

    this.reset();
  }

  public reset(): void {
    this.mujoco.mj_resetData(this.model, this.data);
    // Start upright at origin with wheels resting cleanly on z = 0
    this.data.qpos[0] = 0;
    this.data.qpos[1] = 0;
    this.data.qpos[2] = WHEEL_RADIUS_M + 0.002;
    this.data.qpos[3] = 1;
    this.data.qpos[4] = 0;
    this.data.qpos[5] = 0;
    this.data.qpos[6] = 0;
    this.mujoco.mj_forward(this.model, this.data);
  }

  public step(cmd: StepCommand, frameDtS: number): PhysicsSnapshot {
    // Update continuous road grade via MuJoCo gravity tilt (clamped safely)
    const theta = Math.atan(Math.max(-0.2, Math.min(0.25, cmd.gradePercent / 100)));
    const g = 9.81;
    this.model.opt.gravity[0] = -g * Math.sin(theta);
    this.model.opt.gravity[1] = 0;
    this.model.opt.gravity[2] = -g * Math.cos(theta);

    const dt = this.model.opt.timestep; // 0.004 s
    const clampedFrame = Math.min(0.05, Math.max(dt, frameDtS));
    const nSteps = Math.max(1, Math.round(clampedFrame / dt));

    const steerTargetRad = (cmd.steerDeg * Math.PI) / 180;
    const targetCrankOmega = (cmd.targetCadenceRpm * 2 * Math.PI) / 60;

    for (let s = 0; s < nSteps; s++) {
      this.applyForcesAndActuators(cmd, steerTargetRad, targetCrankOmega);
      this.mujoco.mj_step(this.model, this.data);
    }

    return this.readSnapshot(cmd.captureContacts);
  }

  private applyForcesAndActuators(
    cmd: StepCommand,
    steerTargetRad: number,
    targetCrankOmega: number
  ): void {
    const xquat = this.data.xquat;
    const qvel = this.data.qvel;
    const xfrc = this.data.xfrc_applied;
    const ctrl = this.data.ctrl;

    // Chassis orientation quaternion [w, x, y, z]
    const bIdx = this.chassisId * 4;
    const qw = xquat[bIdx];
    const qx = xquat[bIdx + 1];
    const qy = xquat[bIdx + 2];
    const qz = xquat[bIdx + 3];

    // Forward (+X), Left (+Y), Up (+Z) basis vectors of chassis in world frame
    const fx = 1 - 2 * (qy * qy + qz * qz);
    const fy = 2 * (qx * qy + qw * qz);
    const fz = 2 * (qx * qz - qw * qy);

    const lx = 2 * (qx * qy - qw * qz);
    const ly = 1 - 2 * (qx * qx + qz * qz);
    const lz = 2 * (qy * qz + qw * qx);

    const ux = 2 * (qx * qz + qw * qy);
    const uy = 2 * (qy * qz - qw * qx);
    const uz = 1 - 2 * (qx * qx + qy * qy);

    // Linear velocity (freejoint qvel[0..2]) and angular velocity (freejoint qvel[3..5], body-local in MuJoCo!)
    const vx = qvel[0];
    const vy = qvel[1];
    const vz = qvel[2];
    const forwardSpeed = vx * fx + vy * fy + vz * fz;

    // Extract roll angle (tilt of local +Z toward local -Y) and roll rate (local omega_x)
    const sinRoll = Math.max(-1, Math.min(1, lz));
    const roll = Math.asin(sinRoll);
    const rollRate = qvel[3]; // MuJoCo freejoint angular velocity is in body-local frame

    // Natural bicycle lean-into-turn angle proportional to steer & speed
    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 7.5);
    const targetRoll = -steerTargetRad * 0.42 * speedFactor;

    // Active rider balance torque about chassis forward axis (projected to world frame for xfrc_applied)
    const rollTorqueLocal = 420.0 * (targetRoll - roll) - 65.0 * rollRate;

    // Aerodynamic drag (upright commuter CdA = 0.55 m^2) + tire rolling resistance (Crr = 0.0065)
    const speedMag = Math.hypot(vx, vy, vz);
    const aeroDrag = 0.5 * 1.225 * 0.55 * speedMag * speedMag;
    const rollingDrag = speedMag > 0.08 ? 0.0065 * 96.0 * 9.81 : 0;
    const totalDrag = aeroDrag + rollingDrag;
    const invSpeed = speedMag > 1e-4 ? 1 / speedMag : 0;

    // Clear previous xfrc_applied and apply drag + rider balance torque to chassis
    const fOff = this.chassisId * 6;
    xfrc[fOff + 0] = -vx * invSpeed * totalDrag;
    xfrc[fOff + 1] = -vy * invSpeed * totalDrag;
    xfrc[fOff + 2] = -vz * invSpeed * totalDrag;
    // Also damp excessive pitch oscillation slightly (rider torso compliance)
    const pitchRate = qvel[4];
    const pitchDampLocal = -14.0 * pitchRate;

    xfrc[fOff + 3] = fx * rollTorqueLocal + lx * pitchDampLocal;
    xfrc[fOff + 4] = fy * rollTorqueLocal + ly * pitchDampLocal;
    xfrc[fOff + 5] = fz * rollTorqueLocal + lz * pitchDampLocal;

    // Suppress unused variable warning for ux/uy/uz (useful for pitch calculation below)
    void ux;
    void uy;
    void uz;

    // 1. Crankset cadence actuator (spins the 8-magnet PAS disc & pedals)
    const crankOmega = qvel[this.crankDof];
    ctrl[3] = Math.max(-20, Math.min(20, 4.5 * (targetCrankOmega - crankOmega)));

    // 2. Rider mechanical pedal torque transmitted through chain to rear wheel
    // Realistic casual commuter pedaling (~60-110 W at 60-85 RPM, tapering gently with wheel speed)
    const rearOmega = qvel[this.rearDof];
    const frontOmega = qvel[this.frontDof];
    let riderWheelTorque = 0;
    if (!cmd.brake && cmd.targetCadenceRpm > 5) {
      // Single-speed / mid-gear ratio (~2.35 crank-to-wheel) with freewheel overrunning clutch
      const gearWheelOmega = Math.max(0, crankOmega) * 2.35;
      const slip = gearWheelOmega - rearOmega;
      if (slip > -2.5) {
        const riderPowerW = Math.min(135, cmd.targetCadenceRpm * 1.15);
        const effOmega = Math.max(3.0, rearOmega);
        riderWheelTorque = Math.min(26, riderPowerW / effOmega);
        if (slip < 0) {
          riderWheelTorque *= Math.max(0, 1 + slip / 2.5);
        }
      }
    }

    // 3. Mechanical disc brakes (both wheels; smooth viscous clamp to zero)
    const rearBrakeTorque = cmd.brake
      ? -Math.tanh(rearOmega * 2.2) * 58.0
      : 0;
    const frontBrakeTorque = cmd.brake
      ? -Math.tanh(frontOmega * 2.2) * 68.0
      : 0;

    // Actuator 0: Rear wheel = VESC 48V Hub Motor + Rider Pedal Torque + Rear Brake
    const totalRearTorque = cmd.motorTorqueNm + riderWheelTorque + rearBrakeTorque;
    ctrl[0] = Math.max(-120, Math.min(120, totalRearTorque));

    // Actuator 1: Front wheel mechanical brake
    ctrl[1] = Math.max(-100, Math.min(100, frontBrakeTorque));

    // Actuator 2: Steering handlebar PD control (speed-damped for smooth cornering)
    const steerAngle = this.data.qpos[this.steerQpos];
    const steerVel = qvel[this.steerDof];
    const effectiveSteerTarget = steerTargetRad / (1 + 0.08 * Math.abs(forwardSpeed));
    ctrl[2] = Math.max(
      -35,
      Math.min(35, 38.0 * (effectiveSteerTarget - steerAngle) - 4.5 * steerVel)
    );
  }

  private readSnapshot(captureContacts: boolean): PhysicsSnapshot {
    const xpos = this.data.xpos;
    const xquat = this.data.xquat;
    const qvel = this.data.qvel;

    const poses: Record<string, BodyPose> = {};
    for (const name of BODY_NAMES) {
      const id = this.bodyIds[name];
      const p = id * 3;
      const q = id * 4;
      poses[name] = {
        pos: [xpos[p], xpos[p + 1], xpos[p + 2]],
        quat: [xquat[q], xquat[q + 1], xquat[q + 2], xquat[q + 3]],
      };
    }

    const cPos = poses['ebike_chassis'].pos;
    const cQuat = poses['ebike_chassis'].quat;
    const [qw, qx, qy, qz] = cQuat;
    const fx = 1 - 2 * (qy * qy + qz * qz);
    const fy = 2 * (qx * qy + qw * qz);
    const fz = 2 * (qx * qz - qw * qy);
    const lz = 2 * (qy * qz + qw * qx);

    const forwardSpeed = qvel[0] * fx + qvel[1] * fy + qvel[2] * fz;
    const rearWheelOmega = qvel[this.rearDof];
    const crankOmega = qvel[this.crankDof];
    const crankAngleRad = this.data.qpos[this.crankQpos];

    // Speed measured from rear hub wheel RPM (matches VESC-CONFIG.md: speed from VESC ERPM & wheel circ!)
    const wheelSpeedMs = Math.abs(rearWheelOmega) * WHEEL_RADIUS_M;
    const speedMs = Math.max(0, Math.abs(forwardSpeed) * 0.35 + wheelSpeedMs * 0.65);

    const contacts: Array<{ pos: [number, number, number]; normalForce: number }> = [];
    if (captureContacts && this.data.ncon > 0) {
      const cVec = this.data.contact;
      try {
        const count = Math.min(4, cVec.size());
        for (let i = 0; i < count; i++) {
          const c = cVec.get(i);
          if (!c) continue;
          try {
            this.mujoco.mj_contactForce(this.model, this.data, i, this.forceBuf);
            const fView = this.forceBuf.GetView();
            const pos = c.pos;
            contacts.push({
              pos: [pos[0], pos[1], pos[2]],
              normalForce: Math.abs(fView[0]),
            });
          } finally {
            c.delete();
          }
        }
      } finally {
        cVec.delete();
      }
    }

    return {
      simTimeS: this.data.time,
      speedMs,
      speedKmh: speedMs * 3.6,
      rearWheelOmega,
      crankRpm: Math.max(0, (crankOmega * 60) / (2 * Math.PI)),
      crankAngleRad,
      chassisX: cPos[0],
      chassisY: cPos[1],
      chassisZ: cPos[2],
      rollDeg: (Math.asin(Math.max(-1, Math.min(1, lz))) * 180) / Math.PI,
      pitchDeg: (-Math.asin(Math.max(-1, Math.min(1, fz))) * 180) / Math.PI,
      poses,
      contacts,
    };
  }
}

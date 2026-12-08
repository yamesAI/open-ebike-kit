// SPDX-License-Identifier: MIT
// Dual-vehicle MuJoCo WASM physics engine:
// 1) 'ebike_v1'          -> Open E-Bike Kit v1 (26" upright conversion bike)
// 2) 'david_solar_trike' -> David Ligouy's Solar Recumbent Tadpole Trike (Bank on the Climate)

import loadMujoco, { type DoubleBuffer, type MainModule, type MjData, type MjModel } from '@mujoco/mujoco';
import mujocoWasmUrl from '@mujoco/mujoco/mujoco.wasm?url';
import type { BodyPose } from '../scene/ebikeScene';
import { buildEbikeMjcfXml, WHEEL_RADIUS_M } from './ebikeModel';
import { buildSolarTrikeMjcfXml, TRIKE_REAR_WHEEL_R } from './solarTrikeModel';

export type VehicleId = 'ebike_v1' | 'david_solar_trike';

export interface StepCommand {
  targetCadenceRpm: number;
  motorTorqueNm: number;
  brake: boolean;
  steerDeg: number;
  gradePercent: number;
  captureContacts: boolean;
}

export interface PhysicsSnapshot {
  vehicle: VehicleId;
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

const EBIKE_BODIES = ['ebike_chassis', 'rear_wheel', 'crankset', 'front_fork', 'front_wheel'] as const;
const TRIKE_BODIES = [
  'trike_chassis',
  'rear_wheel',
  'crankset',
  'front_knuckle_l',
  'front_wheel_l',
  'front_knuckle_r',
  'front_wheel_r',
] as const;

export class MujocoEbikeEngine {
  private mujoco!: MainModule;
  private model: MjModel | null = null;
  private data: MjData | null = null;
  private forceBuf!: DoubleBuffer;

  public vehicle: VehicleId = 'david_solar_trike';
  private bodyIds: Record<string, number> = {};
  private chassisId = 1;
  private rearDof = 0;
  private frontDof = 0;
  private frontLDof = 0;
  private frontRDof = 0;
  private steerQpos = 0;
  private steerDof = 0;
  private steerLQpos = 0;
  private steerLDof = 0;
  private steerRQpos = 0;
  private steerRDof = 0;
  private crankDof = 0;
  private crankQpos = 0;

  public async init(initialVehicle: VehicleId = 'david_solar_trike'): Promise<void> {
    this.mujoco = await loadMujoco({
      locateFile: (path: string) => (path.endsWith('.wasm') ? mujocoWasmUrl : path),
    });
    this.forceBuf = new this.mujoco.DoubleBuffer(6);
    this.loadVehicle(initialVehicle);
  }

  public loadVehicle(vehicle: VehicleId): void {
    if (this.data) {
      this.data.delete();
      this.data = null;
    }
    if (this.model) {
      this.model.delete();
      this.model = null;
    }

    this.vehicle = vehicle;
    const xml = vehicle === 'david_solar_trike' ? buildSolarTrikeMjcfXml() : buildEbikeMjcfXml();
    this.model = this.mujoco.MjModel.from_xml_string(xml);
    this.data = new this.mujoco.MjData(this.model);

    const mjOBJ_BODY = this.mujoco.mjtObj.mjOBJ_BODY.value;
    const mjOBJ_JOINT = this.mujoco.mjtObj.mjOBJ_JOINT.value;

    this.bodyIds = {};
    const names = vehicle === 'david_solar_trike' ? TRIKE_BODIES : EBIKE_BODIES;
    for (const name of names) {
      this.bodyIds[name] = this.mujoco.mj_name2id(this.model, mjOBJ_BODY, name);
    }

    const jntRear = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'rear_wheel_joint');
    const jntCrank = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'crank_joint');
    this.rearDof = this.model.jnt_dofadr[jntRear];
    this.crankQpos = this.model.jnt_qposadr[jntCrank];
    this.crankDof = this.model.jnt_dofadr[jntCrank];

    if (vehicle === 'ebike_v1') {
      this.chassisId = this.bodyIds['ebike_chassis'];
      const jntFront = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'front_wheel_joint');
      const jntSteer = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'steer_joint');
      this.frontDof = this.model.jnt_dofadr[jntFront];
      this.steerQpos = this.model.jnt_qposadr[jntSteer];
      this.steerDof = this.model.jnt_dofadr[jntSteer];
    } else {
      this.chassisId = this.bodyIds['trike_chassis'];
      const jntFL = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'front_wheel_l_joint');
      const jntFR = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'front_wheel_r_joint');
      const jntSL = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'steer_l_joint');
      const jntSR = this.mujoco.mj_name2id(this.model, mjOBJ_JOINT, 'steer_r_joint');
      this.frontLDof = this.model.jnt_dofadr[jntFL];
      this.frontRDof = this.model.jnt_dofadr[jntFR];
      this.steerLQpos = this.model.jnt_qposadr[jntSL];
      this.steerLDof = this.model.jnt_dofadr[jntSL];
      this.steerRQpos = this.model.jnt_qposadr[jntSR];
      this.steerRDof = this.model.jnt_dofadr[jntSR];
    }

    this.reset();
  }

  public reset(): void {
    if (!this.model || !this.data) return;
    this.mujoco.mj_resetData(this.model, this.data);
    const startZ =
      (this.vehicle === 'david_solar_trike' ? TRIKE_REAR_WHEEL_R : WHEEL_RADIUS_M) + 0.002;
    this.data.qpos[0] = 0;
    this.data.qpos[1] = 0;
    this.data.qpos[2] = startZ;
    this.data.qpos[3] = 1;
    this.data.qpos[4] = 0;
    this.data.qpos[5] = 0;
    this.data.qpos[6] = 0;
    this.mujoco.mj_forward(this.model, this.data);
  }

  public step(cmd: StepCommand, frameDtS: number): PhysicsSnapshot {
    const model = this.model!;
    const data = this.data!;

    const theta = Math.atan(Math.max(-0.2, Math.min(0.25, cmd.gradePercent / 100)));
    const g = 9.81;
    model.opt.gravity[0] = -g * Math.sin(theta);
    model.opt.gravity[1] = 0;
    model.opt.gravity[2] = -g * Math.cos(theta);

    const dt = model.opt.timestep;
    const clampedFrame = Math.min(0.05, Math.max(dt, frameDtS));
    const nSteps = Math.max(1, Math.round(clampedFrame / dt));

    const steerTargetRad = (cmd.steerDeg * Math.PI) / 180;
    const targetCrankOmega = (cmd.targetCadenceRpm * 2 * Math.PI) / 60;

    for (let s = 0; s < nSteps; s++) {
      if (this.vehicle === 'ebike_v1') {
        this.applyEbikeForces(cmd, steerTargetRad, targetCrankOmega);
      } else {
        this.applyTrikeForces(cmd, steerTargetRad, targetCrankOmega);
      }
      this.mujoco.mj_step(model, data);
    }

    return this.readSnapshot(cmd.captureContacts);
  }

  private computeRiderWheelTorque(cmd: StepCommand, crankOmega: number, rearOmega: number): number {
    if (cmd.brake || cmd.targetCadenceRpm <= 5) return 0;
    const gearWheelOmega = Math.max(0, crankOmega) * 2.35;
    const slip = gearWheelOmega - rearOmega;
    if (slip <= -2.5) return 0;
    const riderPowerW = Math.min(135, cmd.targetCadenceRpm * 1.15);
    const effOmega = Math.max(3.0, rearOmega);
    let torque = Math.min(26, riderPowerW / effOmega);
    if (slip < 0) torque *= Math.max(0, 1 + slip / 2.5);
    return torque;
  }

  private applyEbikeForces(cmd: StepCommand, steerTargetRad: number, targetCrankOmega: number): void {
    const data = this.data!;
    const xquat = data.xquat;
    const qvel = data.qvel;
    const xfrc = data.xfrc_applied;
    const ctrl = data.ctrl;

    const bIdx = this.chassisId * 4;
    const qw = xquat[bIdx], qx = xquat[bIdx + 1], qy = xquat[bIdx + 2], qz = xquat[bIdx + 3];

    const fx = 1 - 2 * (qy * qy + qz * qz);
    const fy = 2 * (qx * qy + qw * qz);
    const fz = 2 * (qx * qz - qw * qy);
    const lx = 2 * (qx * qy - qw * qz);
    const ly = 1 - 2 * (qx * qx + qz * qz);
    const lz = 2 * (qy * qz + qw * qx);

    const vx = qvel[0], vy = qvel[1], vz = qvel[2];
    const forwardSpeed = vx * fx + vy * fy + vz * fz;

    const roll = Math.asin(Math.max(-1, Math.min(1, lz)));
    const rollRate = qvel[3];
    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 7.5);
    const targetRoll = -steerTargetRad * 0.42 * speedFactor;
    const rollTorqueLocal = 420.0 * (targetRoll - roll) - 65.0 * rollRate;

    const speedMag = Math.hypot(vx, vy, vz);
    const totalDrag = 0.5 * 1.225 * 0.55 * speedMag * speedMag + (speedMag > 0.08 ? 0.0065 * 96.0 * 9.81 : 0);
    const invSpeed = speedMag > 1e-4 ? 1 / speedMag : 0;

    const fOff = this.chassisId * 6;
    xfrc[fOff + 0] = -vx * invSpeed * totalDrag;
    xfrc[fOff + 1] = -vy * invSpeed * totalDrag;
    xfrc[fOff + 2] = -vz * invSpeed * totalDrag;
    const pitchDampLocal = -14.0 * qvel[4];
    xfrc[fOff + 3] = fx * rollTorqueLocal + lx * pitchDampLocal;
    xfrc[fOff + 4] = fy * rollTorqueLocal + ly * pitchDampLocal;
    xfrc[fOff + 5] = fz * rollTorqueLocal + lz * pitchDampLocal;

    const crankOmega = qvel[this.crankDof];
    ctrl[3] = Math.max(-20, Math.min(20, 4.5 * (targetCrankOmega - crankOmega)));

    const rearOmega = qvel[this.rearDof];
    const frontOmega = qvel[this.frontDof];
    const riderTorque = this.computeRiderWheelTorque(cmd, crankOmega, rearOmega);
    const rearBrake = cmd.brake ? -Math.tanh(rearOmega * 2.2) * 58.0 : 0;
    const frontBrake = cmd.brake ? -Math.tanh(frontOmega * 2.2) * 68.0 : 0;

    ctrl[0] = Math.max(-120, Math.min(120, cmd.motorTorqueNm + riderTorque + rearBrake));
    ctrl[1] = Math.max(-100, Math.min(100, frontBrake));

    const steerAngle = data.qpos[this.steerQpos];
    const steerVel = qvel[this.steerDof];
    const effSteer = steerTargetRad / (1 + 0.08 * Math.abs(forwardSpeed));
    ctrl[2] = Math.max(-35, Math.min(35, 38.0 * (effSteer - steerAngle) - 4.5 * steerVel));
  }

  private applyTrikeForces(cmd: StepCommand, steerTargetRad: number, targetCrankOmega: number): void {
    const data = this.data!;
    const qvel = data.qvel;
    const xfrc = data.xfrc_applied;
    const ctrl = data.ctrl;

    // Tadpole 3-wheel trike is NATURALLY stable on 3 wheels (no artificial roll torque!)
    // Apply only realistic aerodynamic drag (recumbent + overhead solar canopy CdA ~0.48 m^2) & rolling resistance
    const vx = qvel[0], vy = qvel[1], vz = qvel[2];
    const speedMag = Math.hypot(vx, vy, vz);
    const aeroDrag = 0.5 * 1.225 * 0.48 * speedMag * speedMag;
    const rollingDrag = speedMag > 0.08 ? 0.0072 * 110.0 * 9.81 : 0;
    const totalDrag = aeroDrag + rollingDrag;
    const invSpeed = speedMag > 1e-4 ? 1 / speedMag : 0;

    const fOff = this.chassisId * 6;
    xfrc[fOff + 0] = -vx * invSpeed * totalDrag;
    xfrc[fOff + 1] = -vy * invSpeed * totalDrag;
    xfrc[fOff + 2] = -vz * invSpeed * totalDrag;
    xfrc[fOff + 3] = 0;
    xfrc[fOff + 4] = 0;
    xfrc[fOff + 5] = 0;

    // 5: Forward boom crankset cadence drive
    const crankOmega = qvel[this.crankDof];
    ctrl[5] = Math.max(-20, Math.min(20, 4.5 * (targetCrankOmega - crankOmega)));

    // 0: Rear 26" hub motor + rider drivetrain + rear brake
    const rearOmega = qvel[this.rearDof];
    const riderTorque = this.computeRiderWheelTorque(cmd, crankOmega, rearOmega);
    const rearBrake = cmd.brake ? -Math.tanh(rearOmega * 2.2) * 52.0 : 0;
    ctrl[0] = Math.max(-130, Math.min(130, cmd.motorTorqueNm + riderTorque + rearBrake));

    // 1 & 2: Dual front mechanical disc brakes (balanced braking across tadpole front axle)
    const flOmega = qvel[this.frontLDof];
    const frOmega = qvel[this.frontRDof];
    ctrl[1] = cmd.brake ? -Math.tanh(flOmega * 2.2) * 58.0 : 0;
    ctrl[2] = cmd.brake ? -Math.tanh(frOmega * 2.2) * 58.0 : 0;

    // 3 & 4: True Ackermann steering geometry for left & right front kingpins
    const effSteer = steerTargetRad / (1 + 0.06 * speedMag);
    const L = 1.24; // wheelbase (m)
    const W = 0.8; // front track width (m)
    let leftTarget = effSteer;
    let rightTarget = effSteer;
    if (Math.abs(effSteer) > 0.01) {
      const R = L / Math.tan(Math.abs(effSteer));
      const inner = Math.atan(L / Math.max(0.5, R - W * 0.5));
      const outer = Math.atan(L / (R + W * 0.5));
      if (effSteer > 0) {
        leftTarget = inner;
        rightTarget = outer;
      } else {
        leftTarget = -outer;
        rightTarget = -inner;
      }
    }

    const slAngle = data.qpos[this.steerLQpos];
    const srAngle = data.qpos[this.steerRQpos];
    ctrl[3] = Math.max(-35, Math.min(35, 42.0 * (leftTarget - slAngle) - 4.0 * qvel[this.steerLDof]));
    ctrl[4] = Math.max(-35, Math.min(35, 42.0 * (rightTarget - srAngle) - 4.0 * qvel[this.steerRDof]));
  }

  private readSnapshot(captureContacts: boolean): PhysicsSnapshot {
    const model = this.model!;
    const data = this.data!;
    const xpos = data.xpos;
    const xquat = data.xquat;
    const qvel = data.qvel;

    const names = this.vehicle === 'david_solar_trike' ? TRIKE_BODIES : EBIKE_BODIES;
    const poses: Record<string, BodyPose> = {};
    for (const name of names) {
      const id = this.bodyIds[name];
      const p = id * 3;
      const q = id * 4;
      poses[name] = {
        pos: [xpos[p], xpos[p + 1], xpos[p + 2]],
        quat: [xquat[q], xquat[q + 1], xquat[q + 2], xquat[q + 3]],
      };
    }

    const chassisKey = this.vehicle === 'david_solar_trike' ? 'trike_chassis' : 'ebike_chassis';
    const cPos = poses[chassisKey].pos;
    const [qw, qx, qy, qz] = poses[chassisKey].quat;
    const fx = 1 - 2 * (qy * qy + qz * qz);
    const fy = 2 * (qx * qy + qw * qz);
    const fz = 2 * (qx * qz - qw * qy);
    const lz = 2 * (qy * qz + qw * qx);

    const forwardSpeed = qvel[0] * fx + qvel[1] * fy + qvel[2] * fz;
    const rearWheelOmega = qvel[this.rearDof];
    const crankOmega = qvel[this.crankDof];
    const crankAngleRad = data.qpos[this.crankQpos];

    const wheelSpeedMs = Math.abs(rearWheelOmega) * WHEEL_RADIUS_M;
    const speedMs = Math.max(0, Math.abs(forwardSpeed) * 0.4 + wheelSpeedMs * 0.6);

    const contacts: Array<{ pos: [number, number, number]; normalForce: number }> = [];
    if (captureContacts && data.ncon > 0) {
      const cVec = data.contact;
      try {
        const count = Math.min(6, cVec.size());
        for (let i = 0; i < count; i++) {
          const c = cVec.get(i);
          if (!c) continue;
          try {
            this.mujoco.mj_contactForce(model, data, i, this.forceBuf);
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
      vehicle: this.vehicle,
      simTimeS: data.time,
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

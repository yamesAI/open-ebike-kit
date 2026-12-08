// SPDX-License-Identifier: MIT
// Exact 1:1 TypeScript port of firmware/lib/core/src/controller.{h,cpp}
// plus the 13S Li-ion + VESC FOC + 48V 250W geared hub electrical/thermal plant.

export type ControllerState = 'OFF' | 'IDLE' | 'RUN' | 'CHARGE' | 'FAULT';

export type ControllerFault =
  | ''
  | 'OVER V'
  | 'UNDER V'
  | 'NO VESC'
  | 'SENSOR'
  | 'VESC FLT'
  | 'HOT'
  | 'OVER A';

export interface ControllerConfig {
  vMax: number;
  vMin: number;
  vTol: number;
  maxMotorCurrent: number;
  batteryCurrentLimit: number;
  batteryCurrentFault: number;
  fetDerateC: number;
  fetCutoffC: number;
  motorDerateC: number;
  motorCutoffC: number;
  ignoreMotorTemp: boolean;
  rampAmpsPerS: number;
  minCadenceRpm: number;
  taperStartKmh: number;
  speedLimitKmh: number;
  commsTimeoutMs: number;
  levels: number;
}

export interface ControllerInputs {
  powerOn: boolean;
  brake: boolean;
  chargerPresent: boolean;
  assistLevel: number;
  cadenceRpm: number;
  speedKmh: number;
  packVoltage: number;
  batteryCurrent: number;
  tempFet: number;
  tempMotor: number;
  vescFault: number;
  msSinceValues: number;
}

export interface ControllerOutputs {
  state: ControllerState;
  fault: ControllerFault;
  motorCurrent: number;
  chargeEnable: boolean;
}

export function defaultConfig(): ControllerConfig {
  return {
    vMax: 54.6,
    vMin: 39.0,
    vTol: 0.3,
    maxMotorCurrent: 6.0,
    batteryCurrentLimit: 250.0 / 54.6, // 4.58 A: <= 250 W even at full pack voltage
    batteryCurrentFault: 8.0,
    fetDerateC: 70.0,
    fetCutoffC: 85.0,
    motorDerateC: 80.0,
    motorCutoffC: 100.0,
    ignoreMotorTemp: true,
    rampAmpsPerS: 10.0,
    minCadenceRpm: 10.0,
    taperStartKmh: 22.0,
    speedLimitKmh: 25.0,
    commsTimeoutMs: 1000,
    levels: 5,
  };
}

function derate(x: number, start: number, end: number): number {
  if (x <= start) return 1.0;
  if (x >= end) return 0.0;
  return (end - x) / (end - start);
}

export class EbikeController {
  public cfg: ControllerConfig;
  private state: ControllerState = 'OFF';
  private fault: ControllerFault = '';
  private current = 0;

  constructor(cfg: ControllerConfig = defaultConfig()) {
    this.cfg = { ...cfg };
  }

  private out(chargeEnable: boolean): ControllerOutputs {
    return {
      state: this.state,
      fault: this.fault,
      motorCurrent: this.current,
      chargeEnable,
    };
  }

  private trip(f: ControllerFault): ControllerOutputs {
    this.state = 'FAULT';
    this.fault = f;
    this.current = 0;
    return this.out(false);
  }

  public step(input: ControllerInputs, dtMs: number): ControllerOutputs {
    if (!input.powerOn) {
      this.state = 'OFF';
      this.fault = '';
      this.current = 0;
      return this.out(false);
    }

    // A flat pack may still be charged: an under-voltage fault yields to a present charger.
    const undervoltCharge =
      this.state === 'FAULT' && this.fault === 'UNDER V' && input.chargerPresent;
    if (this.state === 'FAULT' && !undervoltCharge) {
      this.current = 0;
      return this.out(false);
    }

    if (
      !Number.isFinite(input.packVoltage) ||
      !Number.isFinite(input.batteryCurrent) ||
      !Number.isFinite(input.tempFet) ||
      !Number.isFinite(input.tempMotor) ||
      !Number.isFinite(input.speedKmh) ||
      !Number.isFinite(input.cadenceRpm)
    ) {
      return this.trip('SENSOR');
    }
    if (input.msSinceValues > this.cfg.commsTimeoutMs) return this.trip('NO VESC');
    if (input.packVoltage > this.cfg.vMax + this.cfg.vTol) return this.trip('OVER V');
    if (input.vescFault !== 0) return this.trip('VESC FLT');
    if (input.tempFet >= this.cfg.fetCutoffC) return this.trip('HOT');
    if (!this.cfg.ignoreMotorTemp && input.tempMotor >= this.cfg.motorCutoffC) {
      return this.trip('HOT');
    }
    if (input.batteryCurrent > this.cfg.batteryCurrentFault) return this.trip('OVER A');

    if (input.chargerPresent) {
      // Never drive the motor while charging
      this.state = 'CHARGE';
      this.fault = '';
      this.current = 0;
      return this.out(input.packVoltage < this.cfg.vMax);
    }

    if (input.packVoltage < this.cfg.vMin) return this.trip('UNDER V');

    const lvl = Math.min(Math.max(0, Math.round(input.assistLevel)), this.cfg.levels);
    if (input.brake || lvl === 0 || input.cadenceRpm < this.cfg.minCadenceRpm) {
      this.state = 'IDLE';
      this.current = 0; // immediate zero
      return this.out(false);
    }

    const speed = Math.abs(input.speedKmh);
    let target = (this.cfg.maxMotorCurrent * lvl) / this.cfg.levels;
    target *= derate(speed, this.cfg.taperStartKmh, this.cfg.speedLimitKmh);
    target *= derate(input.tempFet, this.cfg.fetDerateC, this.cfg.fetCutoffC);
    if (!this.cfg.ignoreMotorTemp) {
      target *= derate(input.tempMotor, this.cfg.motorDerateC, this.cfg.motorCutoffC);
    }
    if (input.batteryCurrent > this.cfg.batteryCurrentLimit && this.current > 0) {
      const capped = (this.current * this.cfg.batteryCurrentLimit) / input.batteryCurrent;
      if (capped < target) target = capped;
    }
    if (target < 0) target = 0;
    if (target > this.cfg.maxMotorCurrent) target = this.cfg.maxMotorCurrent;

    const maxStep = (this.cfg.rampAmpsPerS * dtMs) / 1000.0;
    if (target > this.current + maxStep) {
      this.current += maxStep;
    } else {
      this.current = target; // decreases apply at once
    }

    this.state = 'RUN';
    return this.out(false);
  }
}

export interface PlantState {
  soc: number; // 0..1 (13S 10.4 Ah = ~500 Wh)
  packVoltage: number;
  batteryCurrent: number;
  motorTorqueNm: number;
  electricalPowerW: number;
  mechanicalPowerW: number;
  tempFet: number;
  tempMotor: number;
  solarVoltage: number;
  solarPowerW: number;
  speedDerateFactor: number;
  thermalDerateFactor: number;
}

export class EbikeElectricalPlant {
  // 13S Li-ion pack (48V nominal, 10.4 Ah -> ~500 Wh)
  public capacityAh = 10.4;
  public soc = 0.86;
  public packInternalR = 0.22; // ohms
  public ambientC = 24.0;
  public tempFet = 28.0;
  public tempMotor = 26.0;

  // Geared 48V 250W rear hub motor (26" wheel, ~5:1 internal planetary gear)
  public wheelTorquePerAmp = 4.2; // N*m per phase amp at wheel axle
  public phaseResistance = 0.45; // ohms
  public motorEfficiency = 0.82;

  public getOpenCircuitVoltage(soc: number): number {
    const s = Math.max(0, Math.min(1, soc));
    // Realistic 13S Li-ion OCV curve: 39.0V (0%) -> 48.1V (50%) -> 54.6V (100%)
    const cellV =
      3.0 +
      0.85 * Math.pow(s, 0.45) +
      0.22 * s +
      0.13 * Math.pow(s, 4);
    return 13 * cellV;
  }

  public step(
    motorCurrentA: number,
    wheelOmegaRadS: number,
    speedMs: number,
    chargerPresent: boolean,
    chargeEnable: boolean,
    solarPanelW: number,
    overcurrentSpike: boolean,
    dtS: number,
    roadSolarHarvestW = 0
  ): PlantState {
    const ocv = this.getOpenCircuitVoltage(this.soc);

    // Hub motor torque (forward propulsion only, freewheel clutch prevents cogging)
    const motorTorqueNm = Math.max(0, motorCurrentA) * this.wheelTorquePerAmp;
    const wheelSpeed = Math.max(0, wheelOmegaRadS);
    const mechanicalPowerW = motorTorqueNm * wheelSpeed;

    // Electrical power drawn from 13S pack (FOC buck conversion allows I_motor > I_bat at low speed)
    const copperLossW = motorCurrentA * motorCurrentA * this.phaseResistance;
    const idleControllerW = 3.5; // ESP32 + OLED + VESC quiescent
    let electricalPowerW =
      motorCurrentA > 0.01
        ? mechanicalPowerW / this.motorEfficiency + copperLossW + idleControllerW
        : idleControllerW;

    let solarVoltage = 0;
    let solarPowerW = 0;
    let netPackCurrentA = electricalPowerW / Math.max(35, ocv);

    if (chargerPresent) {
      solarVoltage = 54.6;
      if (chargeEnable && this.soc < 0.998) {
        // Taper charge current near 54.6 V CV threshold
        const cvTaper = Math.min(1, Math.max(0.1, (54.6 - ocv) / 2.2));
        solarPowerW = solarPanelW * cvTaper;
        const chargeCurrentA = solarPowerW / Math.max(39, ocv);
        netPackCurrentA = -chargeCurrentA;
        electricalPowerW = -solarPowerW;
      } else {
        solarPowerW = 0;
        netPackCurrentA = 0;
        electricalPowerW = 0;
      }
    } else if (roadSolarHarvestW > 0.5) {
      // David's solar recumbent expedition mode: live overhead PV canopy feeds BMS/MPPT while riding!
      solarVoltage = 54.6;
      const cvTaper = this.soc < 0.995 ? Math.min(1, Math.max(0.15, (54.6 - ocv) / 2.0)) : 0;
      solarPowerW = roadSolarHarvestW * cvTaper;
      const netPowerW = electricalPowerW - solarPowerW;
      netPackCurrentA = netPowerW / Math.max(38, ocv);
    }

    if (overcurrentSpike) {
      netPackCurrentA = 9.4; // Exceeds 8.0 A batteryCurrentFault
      electricalPowerW = netPackCurrentA * ocv;
    }

    // Pack voltage with internal resistance sag / charge rise
    const packVoltage = ocv - netPackCurrentA * this.packInternalR;

    // Integrate SOC (Ah) — negative netPackCurrentA charges the 13S pack on sunny rides!
    const dAh = (netPackCurrentA * dtS) / 3600;
    this.soc = Math.max(0, Math.min(1, this.soc - dAh / this.capacityAh));

    // Measured motor-side battery draw for controller.cpp 4.58 A power cap
    const reportedBatteryCurrent = overcurrentSpike
      ? 9.4
      : chargerPresent
      ? 0
      : Math.max(0, electricalPowerW / Math.max(35, ocv));

    // Thermal dynamics (MOSFET + Hub Motor) with speed-dependent airflow cooling
    const airflow = 1.0 + 0.25 * Math.abs(speedMs);
    const fetHeatW = motorCurrentA * motorCurrentA * 0.65 + (overcurrentSpike ? 40 : 0);
    const fetCoolW = (this.tempFet - this.ambientC) * 0.45 * airflow;
    this.tempFet += ((fetHeatW - fetCoolW) / 18.0) * dtS;

    const motorHeatW = copperLossW * 1.4 + mechanicalPowerW * (1 - this.motorEfficiency);
    const motorCoolW = (this.tempMotor - this.ambientC) * 0.65 * airflow;
    this.tempMotor += ((motorHeatW - motorCoolW) / 55.0) * dtS;

    const speedKmh = Math.abs(speedMs) * 3.6;
    const speedDerateFactor = derate(speedKmh, 22.0, 25.0);
    const thermalDerateFactor = derate(this.tempFet, 70.0, 85.0);

    return {
      soc: this.soc,
      packVoltage,
      batteryCurrent: reportedBatteryCurrent,
      motorTorqueNm,
      electricalPowerW: chargerPresent ? -solarPowerW : electricalPowerW,
      mechanicalPowerW,
      tempFet: this.tempFet,
      tempMotor: this.tempMotor,
      solarVoltage,
      solarPowerW,
      speedDerateFactor,
      thermalDerateFactor,
    };
  }
}

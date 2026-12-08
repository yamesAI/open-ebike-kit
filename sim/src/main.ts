// SPDX-License-Identifier: MIT
// Unified Open E-Bike Kit × Bank on the Climate SPA + Dual-Vehicle MuJoCo WASM Simulator.

import './style.css';
import type { CadPartId } from './data/cadParts';
import { EbikeScene, type CameraMode, type TrikeLivery } from './scene/ebikeScene';
import { EbikeController, EbikeElectricalPlant, type ControllerOutputs } from './sim/controller';
import { formatEbkLine, RideTracker } from './sim/co2';
import { MujocoEbikeEngine, type VehicleId } from './sim/mujocoEngine';
import { CadStudioController } from './ui/cadStudio';
import { OledDisplay, TelemetryChart } from './ui/oledDisplay';
import {
  renderBuildGuidePage,
  renderComponentsPage,
  renderHomePage,
  renderIpLegalPage,
  type PortalNavCallbacks,
} from './ui/portalPages';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

class SimulatorApp {
  private initialized = false;
  private initializing = false;
  private active = false;

  private scene!: EbikeScene;
  private oled!: OledDisplay;
  private chart!: TelemetryChart;
  private controller = new EbikeController();
  private plant = new EbikeElectricalPlant();
  private ride = new RideTracker();
  private engine = new MujocoEbikeEngine();

  private vehicle: VehicleId = 'david_solar_trike';
  private livery: TrikeLivery = 'solo_red';
  private paused = false;
  private powerOn = true;
  private assistLevel = 3;
  private targetCadenceRpm = 68;
  private sunIrradianceWm2 = 850;
  private gradePercent = 0;
  private steerDeg = 0;
  private brakeHeld = false;
  private stationaryCharger = false;
  private showColliders = false;

  private dropComms = false;
  private msSinceValues = 0;
  private overcurrentSpikeTicks = 0;

  private lastCtrlOut: ControllerOutputs = {
    state: 'IDLE',
    fault: '',
    motorCurrent: 0,
    chargeEnable: false,
  };
  private lastBatteryCurrent = 0;
  private lastPackVoltage = 52.8;
  private lastUartUpdateS = -1;
  private lastChartUpdateS = -1;
  private lastMagnetSector = -1;
  private pasPulseTimer = 0;
  private lastFrameTime = performance.now();
  private lastChassisPos: [number, number, number] = [0, 0, 0.33];
  private keys = new Set<string>();

  public async activate(requestedVehicle?: VehicleId): Promise<void> {
    this.active = true;
    const simShell = $<HTMLDivElement>('sim-shell');
    simShell.classList.remove('hidden');

    if (!this.initialized && !this.initializing) {
      this.initializing = true;
      await this.boot(requestedVehicle ?? this.vehicle);
      this.initializing = false;
      this.initialized = true;
    } else if (this.initialized) {
      this.scene.resize();
      if (requestedVehicle && requestedVehicle !== this.vehicle) {
        this.switchVehicle(requestedVehicle);
      }
    }
    this.lastFrameTime = performance.now();
  }

  public deactivate(): void {
    this.active = false;
    $<HTMLDivElement>('sim-shell').classList.add('hidden');
  }

  private async boot(startVehicle: VehicleId): Promise<void> {
    this.vehicle = startVehicle;
    const loadingOverlay = $<HTMLDivElement>('loading-overlay');
    const loadingStatus = $<HTMLParagraphElement>('loading-status');

    this.scene = new EbikeScene($<HTMLDivElement>('viewport'));
    this.oled = new OledDisplay($<HTMLCanvasElement>('oled-canvas'));
    this.chart = new TelemetryChart($<HTMLCanvasElement>('telemetry-chart'));

    try {
      loadingStatus.textContent = 'Loading @mujoco/mujoco WebAssembly physics engine…';
      await this.engine.init(this.vehicle);
      this.scene.setVehicleVisibility(this.vehicle);
      this.scene.snapCamera('hero', [0, 0, 0.33], this.vehicle);
      loadingOverlay.classList.add('hidden');
    } catch (err) {
      loadingStatus.textContent = `MuJoCo init error: ${err instanceof Error ? err.message : String(err)}`;
      console.error(err);
      return;
    }

    this.ride.gridShare = this.vehicle === 'david_solar_trike' ? 0 : 1;
    this.bindControls();
    this.syncUiControls();
    this.lastFrameTime = performance.now();
    requestAnimationFrame((t) => this.tick(t));
  }

  private switchVehicle(next: VehicleId): void {
    this.vehicle = next;
    this.engine.loadVehicle(next);
    this.scene.setVehicleVisibility(next);
    this.ride.reset();
    this.chart.reset();
    this.ride.gridShare = next === 'david_solar_trike' ? 0 : 1;
    this.lastUartUpdateS = -1;
    this.lastChartUpdateS = -1;
    this.lastChassisPos = [0, 0, 0.33];
    this.scene.snapCamera(this.scene.cameraMode, [0, 0, 0.33], next);
    this.syncUiControls();
  }

  private syncUiControls(): void {
    $<HTMLSpanElement>('val-assist').textContent = String(this.assistLevel);
    $<HTMLButtonElement>('btn-power').classList.toggle('on', this.powerOn);
    $<HTMLButtonElement>('btn-brake').classList.toggle('active', this.brakeHeld);
    $<HTMLButtonElement>('btn-solar').classList.toggle('active', this.stationaryCharger);

    $<HTMLInputElement>('sl-cadence').value = String(Math.round(this.targetCadenceRpm));
    $<HTMLElement>('lbl-cadence').textContent = `${Math.round(this.targetCadenceRpm)} RPM`;

    $<HTMLInputElement>('sl-sun').value = String(Math.round(this.sunIrradianceWm2));
    $<HTMLElement>('lbl-sun').textContent = `${Math.round(this.sunIrradianceWm2)} W/m²`;
    $<HTMLDivElement>('row-sun').style.display = this.vehicle === 'david_solar_trike' ? 'block' : 'none';
    $<HTMLDivElement>('livery-pills').style.display = this.vehicle === 'david_solar_trike' ? 'flex' : 'none';

    $<HTMLInputElement>('sl-grade').value = String(this.gradePercent);
    $<HTMLElement>('lbl-grade').textContent = `${this.gradePercent >= 0 ? '+' : ''}${this.gradePercent.toFixed(1)}%`;

    $<HTMLInputElement>('sl-steer').value = String(Math.round(this.steerDeg));
    $<HTMLElement>('lbl-steer').textContent = `${Math.round(this.steerDeg)}°`;

    const pct = Math.round(this.ride.gridShare * 100);
    $<HTMLInputElement>('sl-grid-share').value = String(pct);
    $<HTMLElement>('lbl-grid-share').textContent = pct === 0 ? '0% Grid (100% Solar)' : `${pct}% Grid`;

    $<HTMLDivElement>('veh-pills')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', b.dataset.veh === this.vehicle));
    $<HTMLDivElement>('livery-pills')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', b.dataset.livery === this.livery));
  }

  private bindControls(): void {
    $<HTMLDivElement>('veh-pills').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-veh]') as HTMLButtonElement | null;
      if (btn && btn.dataset.veh !== this.vehicle) {
        this.switchVehicle(btn.dataset.veh as VehicleId);
      }
    });

    $<HTMLDivElement>('livery-pills').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-livery]') as HTMLButtonElement | null;
      if (btn) {
        this.livery = btn.dataset.livery as TrikeLivery;
        this.syncUiControls();
      }
    });

    $<HTMLButtonElement>('btn-power').addEventListener('click', () => {
      this.powerOn = !this.powerOn;
      if (!this.powerOn) {
        this.dropComms = false;
        this.msSinceValues = 0;
      }
      this.syncUiControls();
    });

    $<HTMLButtonElement>('btn-pas-down').addEventListener('click', () => {
      this.assistLevel = Math.max(0, this.assistLevel - 1);
      this.syncUiControls();
    });

    $<HTMLButtonElement>('btn-pas-up').addEventListener('click', () => {
      this.assistLevel = Math.min(5, this.assistLevel + 1);
      this.syncUiControls();
    });

    const setBrake = (active: boolean) => {
      this.brakeHeld = active;
      this.syncUiControls();
    };
    $<HTMLButtonElement>('btn-brake').addEventListener('pointerdown', () => setBrake(true));
    window.addEventListener('pointerup', () => {
      if (this.brakeHeld && !this.keys.has('Space')) setBrake(false);
    });

    $<HTMLInputElement>('sl-cadence').addEventListener('input', (e) => {
      this.targetCadenceRpm = Number((e.target as HTMLInputElement).value);
      $<HTMLElement>('lbl-cadence').textContent = `${Math.round(this.targetCadenceRpm)} RPM`;
    });

    $<HTMLInputElement>('sl-sun').addEventListener('input', (e) => {
      this.sunIrradianceWm2 = Number((e.target as HTMLInputElement).value);
      $<HTMLElement>('lbl-sun').textContent = `${Math.round(this.sunIrradianceWm2)} W/m²`;
    });

    $<HTMLInputElement>('sl-grade').addEventListener('input', (e) => {
      this.gradePercent = Number((e.target as HTMLInputElement).value);
      $<HTMLElement>('lbl-grade').textContent = `${this.gradePercent >= 0 ? '+' : ''}${this.gradePercent.toFixed(1)}%`;
    });

    $<HTMLInputElement>('sl-steer').addEventListener('input', (e) => {
      this.steerDeg = Number((e.target as HTMLInputElement).value);
      $<HTMLElement>('lbl-steer').textContent = `${Math.round(this.steerDeg)}°`;
    });

    $<HTMLButtonElement>('btn-solar').addEventListener('click', () => {
      this.stationaryCharger = !this.stationaryCharger;
      if (this.stationaryCharger) {
        this.targetCadenceRpm = 0;
        this.ride.gridShare = 0;
      }
      this.syncUiControls();
    });

    $<HTMLButtonElement>('btn-motor-temp-sensor').addEventListener('click', (e) => {
      this.controller.cfg.ignoreMotorTemp = !this.controller.cfg.ignoreMotorTemp;
      const enabled = !this.controller.cfg.ignoreMotorTemp;
      const btn = e.currentTarget as HTMLButtonElement;
      btn.classList.toggle('active', enabled);
      btn.textContent = `Hub Temp Sensor: ${enabled ? 'ON' : 'OFF'}`;
    });

    $<HTMLButtonElement>('flt-comms').addEventListener('click', () => {
      this.dropComms = true;
      this.msSinceValues = 1200;
    });
    $<HTMLButtonElement>('flt-overa').addEventListener('click', () => {
      this.overcurrentSpikeTicks = 6;
    });
    $<HTMLButtonElement>('flt-heat').addEventListener('click', () => {
      this.plant.tempFet = Math.min(95, this.plant.tempFet + 15);
      this.plant.tempMotor = Math.min(108, this.plant.tempMotor + 15);
    });
    $<HTMLButtonElement>('flt-drain').addEventListener('click', () => {
      this.plant.soc = 0.0;
      this.lastPackVoltage = 38.4;
    });

    const camPills = $<HTMLDivElement>('cam-pills');
    camPills.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-cam]') as HTMLButtonElement | null;
      if (!btn) return;
      camPills.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      this.scene.snapCamera(btn.dataset.cam as CameraMode, this.lastChassisPos, this.vehicle);
    });

    $<HTMLButtonElement>('btn-colliders').addEventListener('click', (e) => {
      this.showColliders = !this.showColliders;
      (e.currentTarget as HTMLButtonElement).classList.toggle('active', this.showColliders);
    });

    $<HTMLButtonElement>('btn-pause').addEventListener('click', (e) => {
      this.paused = !this.paused;
      const btn = e.currentTarget as HTMLButtonElement;
      btn.textContent = this.paused ? 'Resume' : 'Pause';
      btn.classList.toggle('active', this.paused);
    });

    $<HTMLButtonElement>('btn-reset').addEventListener('click', () => {
      this.engine.reset();
      this.ride.reset();
      this.chart.reset();
      this.plant.soc = 0.86;
      this.plant.tempFet = 28;
      this.plant.tempMotor = 26;
      this.dropComms = false;
      this.msSinceValues = 0;
      this.overcurrentSpikeTicks = 0;
      this.stationaryCharger = false;
      this.powerOn = true;
      this.assistLevel = 3;
      this.targetCadenceRpm = 68;
      this.gradePercent = 0;
      this.steerDeg = 0;
      this.brakeHeld = false;
      this.lastUartUpdateS = -1;
      this.lastChartUpdateS = -1;
      this.syncUiControls();
      this.scene.snapCamera(this.scene.cameraMode, [0, 0, 0.33], this.vehicle);
    });

    $<HTMLInputElement>('sl-grid-share').addEventListener('input', (e) => {
      const pct = Number((e.target as HTMLInputElement).value);
      this.ride.gridShare = pct / 100;
      $<HTMLElement>('lbl-grid-share').textContent = pct === 0 ? '0% Grid (100% Solar)' : `${pct}% Grid`;
    });

    window.addEventListener('keydown', (e) => {
      if (!this.active || e.target instanceof HTMLInputElement) return;
      this.keys.add(e.code);
      if (e.code === 'Space') {
        e.preventDefault();
        setBrake(true);
      } else if (e.code === 'KeyE') {
        this.assistLevel = Math.min(5, this.assistLevel + 1);
        this.syncUiControls();
      } else if (e.code === 'KeyQ') {
        this.assistLevel = Math.max(0, this.assistLevel - 1);
        this.syncUiControls();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' && this.active) setBrake(false);
    });
  }

  private tick(now: number): void {
    requestAnimationFrame((t) => this.tick(t));
    if (!this.active || this.paused) {
      this.lastFrameTime = now;
      return;
    }

    const frameDtS = Math.min(0.04, Math.max(0.004, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
      this.targetCadenceRpm = Math.min(115, this.targetCadenceRpm + 45 * frameDtS);
      $<HTMLInputElement>('sl-cadence').value = String(Math.round(this.targetCadenceRpm));
      $<HTMLElement>('lbl-cadence').textContent = `${Math.round(this.targetCadenceRpm)} RPM`;
    }
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
      this.targetCadenceRpm = Math.max(0, this.targetCadenceRpm - 55 * frameDtS);
      $<HTMLInputElement>('sl-cadence').value = String(Math.round(this.targetCadenceRpm));
      $<HTMLElement>('lbl-cadence').textContent = `${Math.round(this.targetCadenceRpm)} RPM`;
    }
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) {
      this.steerDeg = Math.min(25, this.steerDeg + 50 * frameDtS);
      $<HTMLInputElement>('sl-steer').value = String(Math.round(this.steerDeg));
      $<HTMLElement>('lbl-steer').textContent = `${Math.round(this.steerDeg)}°`;
    } else if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) {
      this.steerDeg = Math.max(-25, this.steerDeg - 50 * frameDtS);
      $<HTMLInputElement>('sl-steer').value = String(Math.round(this.steerDeg));
      $<HTMLElement>('lbl-steer').textContent = `${Math.round(this.steerDeg)}°`;
    } else if (Math.abs(this.steerDeg) > 0.2 && document.activeElement !== $<HTMLInputElement>('sl-steer')) {
      this.steerDeg *= Math.pow(0.08, frameDtS);
      if (Math.abs(this.steerDeg) < 0.2) this.steerDeg = 0;
      $<HTMLInputElement>('sl-steer').value = String(Math.round(this.steerDeg));
      $<HTMLElement>('lbl-steer').textContent = `${Math.round(this.steerDeg)}°`;
    }

    const spike = this.overcurrentSpikeTicks > 0;
    if (spike) this.overcurrentSpikeTicks--;

    const motorTorque =
      this.lastCtrlOut.state === 'RUN' ? this.lastCtrlOut.motorCurrent * this.plant.wheelTorquePerAmp : 0;

    const snap = this.engine.step(
      {
        targetCadenceRpm: this.stationaryCharger ? 0 : this.targetCadenceRpm,
        motorTorqueNm: motorTorque,
        brake: this.brakeHeld || this.stationaryCharger,
        steerDeg: this.steerDeg,
        gradePercent: this.gradePercent,
        captureContacts: this.showColliders,
      },
      frameDtS
    );

    this.lastChassisPos = [snap.chassisX, snap.chassisY, snap.chassisZ];

    // David's 260W solar canopy harvests live PV power while riding!
    const roadSolarW =
      this.vehicle === 'david_solar_trike' && !this.stationaryCharger
        ? (this.sunIrradianceWm2 / 1000) * 260
        : 0;
    const stationarySolarW =
      this.vehicle === 'david_solar_trike' ? (this.sunIrradianceWm2 / 1000) * 260 : 110;

    const pState = this.plant.step(
      this.lastCtrlOut.motorCurrent,
      snap.rearWheelOmega,
      snap.speedMs,
      this.stationaryCharger,
      this.lastCtrlOut.chargeEnable,
      stationarySolarW,
      spike,
      frameDtS,
      roadSolarW
    );
    this.lastBatteryCurrent = pState.batteryCurrent;
    this.lastPackVoltage = pState.packVoltage;

    if (this.dropComms) this.msSinceValues += frameDtS * 1000;
    else this.msSinceValues = 20;

    this.lastCtrlOut = this.controller.step(
      {
        powerOn: this.powerOn,
        brake: this.brakeHeld,
        chargerPresent: this.stationaryCharger,
        assistLevel: this.assistLevel,
        cadenceRpm: snap.crankRpm,
        speedKmh: snap.speedKmh,
        packVoltage: this.lastPackVoltage,
        batteryCurrent: this.lastBatteryCurrent,
        tempFet: pState.tempFet,
        tempMotor: pState.tempMotor,
        vescFault: 0,
        msSinceValues: this.msSinceValues,
      },
      frameDtS * 1000
    );

    const sector = Math.floor(
      (((snap.crankAngleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)
    );
    if (sector !== this.lastMagnetSector && snap.crankRpm > 3) {
      this.lastMagnetSector = sector;
      this.pasPulseTimer = 0.08;
    } else {
      this.pasPulseTimer = Math.max(0, this.pasPulseTimer - frameDtS);
    }

    this.ride.add(snap.simTimeS * 1000, snap.speedKmh, pState.packVoltage, pState.batteryCurrent);

    this.scene.sync(snap.poses, {
      vehicle: this.vehicle,
      livery: this.livery,
      soc: pState.soc,
      motorCurrent: this.lastCtrlOut.motorCurrent,
      tempFet: pState.tempFet,
      brake: this.brakeHeld,
      solarActive: this.stationaryCharger,
      solarPowerW: pState.solarPowerW,
      pasPulse: this.pasPulseTimer > 0,
      showColliders: this.showColliders,
      contacts: snap.contacts,
    });

    this.oled.render({
      speedKmh: snap.speedKmh,
      assistLevel: this.assistLevel,
      state: this.lastCtrlOut.state,
      fault: this.lastCtrlOut.fault,
      packVoltage: pState.packVoltage,
      soc: pState.soc,
      batteryCurrent: pState.batteryCurrent,
      motorCurrent: this.lastCtrlOut.motorCurrent,
      cadenceRpm: snap.crankRpm,
      brake: this.brakeHeld,
      solarW: pState.solarPowerW,
    });

    const statePill = $<HTMLSpanElement>('state-pill');
    statePill.className = `state-pill state-${this.lastCtrlOut.state.toLowerCase()}`;
    statePill.textContent =
      this.lastCtrlOut.state === 'FAULT' ? `FAULT: ${this.lastCtrlOut.fault}` : this.lastCtrlOut.state;

    $<HTMLSpanElement>('kpi-speed').textContent = snap.speedKmh.toFixed(1);
    $<HTMLDivElement>('kpi-taper').textContent =
      snap.speedKmh >= 25
        ? 'EPAC 25 km/h cap (0%)'
        : snap.speedKmh > 22
        ? `Tapering (${Math.round(pState.speedDerateFactor * 100)}%)`
        : 'EPAC taper 22→25 km/h';

    $<HTMLSpanElement>('kpi-power').textContent = String(Math.round(pState.electricalPowerW));
    $<HTMLDivElement>('kpi-bat-a').textContent = `${pState.batteryCurrent.toFixed(2)} A / 4.58 A max`;
    $<HTMLSpanElement>('kpi-motor-a').textContent = this.lastCtrlOut.motorCurrent.toFixed(2);
    $<HTMLDivElement>('kpi-torque').textContent = `${pState.motorTorqueNm.toFixed(1)} N·m axle`;
    $<HTMLSpanElement>('kpi-volts').textContent = pState.packVoltage.toFixed(1);
    $<HTMLDivElement>('kpi-soc').textContent = `SOC ${Math.round(pState.soc * 100)}% (13S)`;
    $<HTMLSpanElement>('kpi-fet').textContent = pState.tempFet.toFixed(1);
    $<HTMLDivElement>('kpi-fet-sub').textContent =
      pState.tempFet >= 70
        ? `Thermal derate ${Math.round(pState.thermalDerateFactor * 100)}%`
        : 'Derate 70° / Cut 85°';

    $<HTMLSpanElement>('kpi-solar').textContent = `+${Math.round(pState.solarPowerW)}`;
    const netW = Math.round(pState.solarPowerW - Math.max(0, pState.electricalPowerW));
    $<HTMLDivElement>('kpi-net-balance').textContent =
      netW >= 0 ? `Net +${netW} W (charging!)` : `Net ${netW} W (from pack)`;

    $<HTMLSpanElement>('lbl-track-pos').textContent =
      `x = ${snap.chassisX.toFixed(1)} m · z = ${(snap.chassisZ - 0.33).toFixed(2)} m`;

    $<HTMLDivElement>('val-km').textContent = `${this.ride.km.toFixed(2)} km`;
    $<HTMLDivElement>('val-wh').textContent = `${this.ride.wh.toFixed(1)} Wh`;
    const co2G = this.ride.co2SavedG();
    $<HTMLDivElement>('val-co2').textContent =
      Math.abs(co2G) >= 1000 ? `${(co2G / 1000).toFixed(2)} kg` : `${co2G.toFixed(1)} g`;

    if (snap.simTimeS - this.lastChartUpdateS >= 0.08) {
      this.lastChartUpdateS = snap.simTimeS;
      this.chart.push(snap.speedKmh, pState.electricalPowerW);
      this.chart.render();
    }

    if (snap.simTimeS - this.lastUartUpdateS >= 0.5) {
      this.lastUartUpdateS = snap.simTimeS;
      $<HTMLElement>('uart-line').textContent = formatEbkLine({
        ms: snap.simTimeS * 1000,
        state: this.lastCtrlOut.state,
        fault: this.lastCtrlOut.fault,
        speedKmh: snap.speedKmh,
        packV: pState.packVoltage,
        batteryA: pState.batteryCurrent,
        level: this.assistLevel,
        motorA: this.lastCtrlOut.motorCurrent,
        solarV: pState.solarVoltage,
        solarW: pState.solarPowerW,
      });
    }
  }
}

// ============================================================
// SPA HASH ROUTER
// ============================================================
const simApp = new SimulatorApp();
const cadStudio = new CadStudioController();
const pageContent = $<HTMLElement>('page-content');
let pendingCadPart: CadPartId | undefined;
let pendingSimVehicle: VehicleId | undefined;

const navCallbacks: PortalNavCallbacks = {
  openSim: (vehicle) => {
    pendingSimVehicle = vehicle;
    window.location.hash = '#sim';
  },
  openCad: (partId) => {
    pendingCadPart = partId;
    window.location.hash = '#cad';
  },
  navigate: (route) => {
    window.location.hash = `#${route}`;
  },
};

function renderRoute() {
  const raw = window.location.hash.replace(/^#/, '') || 'home';
  const validRoutes = ['home', 'sim', 'components', 'cad', 'ip-legal', 'build'];
  const route = validRoutes.includes(raw) ? raw : 'home';

  document.querySelectorAll<HTMLAnchorElement>('#site-links a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });

  cadStudio.unmount();

  if (route === 'sim') {
    document.body.classList.add('mode-sim');
    pageContent.classList.add('hidden');
    const v = pendingSimVehicle;
    pendingSimVehicle = undefined;
    void simApp.activate(v);
    return;
  }

  document.body.classList.remove('mode-sim');
  simApp.deactivate();
  pageContent.classList.remove('hidden');
  window.scrollTo(0, 0);

  if (route === 'home') {
    renderHomePage(pageContent, navCallbacks);
  } else if (route === 'components') {
    renderComponentsPage(pageContent, navCallbacks);
  } else if (route === 'cad') {
    const p = pendingCadPart;
    pendingCadPart = undefined;
    cadStudio.mount(pageContent, p);
  } else if (route === 'ip-legal') {
    renderIpLegalPage(pageContent);
  } else if (route === 'build') {
    renderBuildGuidePage(pageContent, navCallbacks);
  }
}

window.addEventListener('hashchange', renderRoute);
renderRoute();

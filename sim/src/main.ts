// SPDX-License-Identifier: MIT
// Unified Open E-Bike Kit × Bank on the Climate SPA + Beginner-Friendly MuJoCo Simulator.

import './style.css';
import type { CadPartId } from './data/cadParts';
import { BATTERY_PRESETS, FIRMWARE_PRESETS, MOTOR_PRESETS, SOLAR_PRESETS } from './data/presets';
import { EbikeScene, type CameraMode, type TrikeLivery } from './scene/ebikeScene';
import { EbikeController, EbikeElectricalPlant, type ControllerOutputs } from './sim/controller';
import { formatEbkLine, RideTracker } from './sim/co2';
import { MujocoEbikeEngine, type VehicleId } from './sim/mujocoEngine';
import type { AssemblySimConfig } from './ui/cadAssemblyBuilder';
import { renderBeginnerGuidePage } from './ui/beginnerGuidePage';
import { CadStudioController } from './ui/cadStudio';
import { renderFirmwarePage, renderQcPage } from './ui/firmwareAndQcPages';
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
  private engineerMode = false;

  // Swappable Garage Hardware & Firmware State
  private motorId = 'hub_250w';
  private batteryId = 'pack_48v';
  private solarId = 'solar_260w';
  private firmwareId = 'fw_eu_epac';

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

  public async activate(
    requestedVehicle?: VehicleId,
    requestedLivery?: TrikeLivery,
    requestedBuild?: AssemblySimConfig
  ): Promise<void> {
    this.active = true;
    $<HTMLDivElement>('sim-shell').classList.remove('hidden');

    const targetVehicle = requestedBuild?.vehicle ?? requestedVehicle;

    if (!this.initialized && !this.initializing) {
      this.initializing = true;
      if (requestedLivery) this.livery = requestedLivery;
      await this.boot(targetVehicle ?? this.vehicle, requestedBuild);
      this.initializing = false;
      this.initialized = true;
    } else if (this.initialized) {
      this.scene.resize();
      if (requestedLivery) this.livery = requestedLivery;
      if (requestedBuild) {
        this.motorId = requestedBuild.motorId;
        this.batteryId = requestedBuild.batteryId;
        this.solarId = requestedBuild.solarId;
        this.firmwareId = requestedBuild.firmwareId;
      }
      if (targetVehicle && targetVehicle !== this.vehicle) {
        this.switchVehicle(targetVehicle, this.livery);
      }
      if (requestedBuild) {
        this.applyGaragePresets();
      }
      this.syncUiControls();
    }
    this.lastFrameTime = performance.now();
  }

  public deactivate(): void {
    this.active = false;
    $<HTMLDivElement>('sim-shell').classList.add('hidden');
  }

  private async boot(startVehicle: VehicleId, initialBuild?: AssemblySimConfig): Promise<void> {
    this.vehicle = startVehicle;
    if (initialBuild) {
      this.motorId = initialBuild.motorId;
      this.batteryId = initialBuild.batteryId;
      this.solarId = initialBuild.solarId;
      this.firmwareId = initialBuild.firmwareId;
    } else {
      this.solarId = startVehicle === 'david_solar_trike' ? 'solar_260w' : 'solar_110w';
    }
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

    this.populateGarageSelects();
    this.applyGaragePresets();
    this.bindControls();
    this.syncUiControls();
    this.lastFrameTime = performance.now();
    requestAnimationFrame((t) => this.tick(t));
  }

  private populateGarageSelects(): void {
    $<HTMLSelectElement>('sel-motor').innerHTML = MOTOR_PRESETS.map(
      (m) => `<option value="${m.id}">${m.name}</option>`
    ).join('');
    $<HTMLSelectElement>('sel-battery').innerHTML = BATTERY_PRESETS.map(
      (b) => `<option value="${b.id}">${b.name}</option>`
    ).join('');
    $<HTMLSelectElement>('sel-solar').innerHTML = SOLAR_PRESETS.map(
      (s) => `<option value="${s.id}">${s.name}</option>`
    ).join('');
    $<HTMLSelectElement>('sel-firmware').innerHTML = FIRMWARE_PRESETS.map(
      (f) => `<option value="${f.id}">${f.name}</option>`
    ).join('');
  }

  private applyGaragePresets(): void {
    const motor = MOTOR_PRESETS.find((m) => m.id === this.motorId) ?? MOTOR_PRESETS[0];
    const bat = BATTERY_PRESETS.find((b) => b.id === this.batteryId) ?? BATTERY_PRESETS[1];
    const solar = SOLAR_PRESETS.find((s) => s.id === this.solarId) ?? SOLAR_PRESETS[2];
    const fw = FIRMWARE_PRESETS.find((f) => f.id === this.firmwareId) ?? FIRMWARE_PRESETS[0];

    // Apply live hardware specs to physics plant
    this.plant.wheelTorquePerAmp = motor.wheelTorquePerAmp;
    this.plant.motorEfficiency = motor.efficiency;
    this.plant.seriesCells = bat.seriesCells;
    this.plant.capacityAh = bat.capacityAh;

    // Apply live firmware limits to controller.cpp state machine
    this.controller.cfg.vMax = bat.vMax;
    this.controller.cfg.vMin = bat.vMin;
    this.controller.cfg.maxMotorCurrent = motor.maxMotorCurrentA;
    this.controller.cfg.batteryCurrentLimit = fw.powerCapW / bat.vMax;
    this.controller.cfg.batteryCurrentFault = Math.max(8.0, (fw.powerCapW / bat.vMin) * 1.6);
    this.controller.cfg.taperStartKmh = fw.taperStartKmh;
    this.controller.cfg.speedLimitKmh = fw.speedLimitKmh;
    this.controller.cfg.rampAmpsPerS = fw.rampAmpsPerS;

    this.ride.gridShare = solar.peakWatts > 0 ? 0 : 1;

    // Update selects & summaries
    $<HTMLSelectElement>('sel-motor').value = this.motorId;
    $<HTMLSelectElement>('sel-battery').value = this.batteryId;
    $<HTMLSelectElement>('sel-solar').value = this.solarId;
    $<HTMLSelectElement>('sel-firmware').value = this.firmwareId;

    $<HTMLDivElement>('garage-summary').innerHTML = `
      <strong>Active Setup:</strong> ${motor.shortLabel} · ${bat.shortLabel} · ${solar.shortLabel} · ${fw.shortLabel}
      <span class="garage-desc"> — ${fw.description}</span>
    `;
    $<HTMLDivElement>('active-build-tags').innerHTML = `
      <span>${motor.shortLabel}</span>
      <span>${bat.shortLabel}</span>
      <span>${solar.shortLabel}</span>
      <span>${fw.shortLabel}</span>
    `;
  }

  private switchVehicle(next: VehicleId, nextLivery?: TrikeLivery): void {
    const vehicleChanged = next !== this.vehicle;
    this.vehicle = next;
    if (nextLivery) this.livery = nextLivery;

    if (vehicleChanged) {
      this.engine.loadVehicle(next);
      this.scene.setVehicleVisibility(next);
      this.ride.reset();
      this.chart.reset();
      this.solarId = next === 'david_solar_trike' ? 'solar_260w' : 'solar_110w';
      this.applyGaragePresets();
      this.lastUartUpdateS = -1;
      this.lastChartUpdateS = -1;
      this.lastChassisPos = [0, 0, 0.33];
      this.scene.snapCamera(this.scene.cameraMode, [0, 0, 0.33], next);
    }
    this.syncUiControls();
  }

  private syncUiControls(): void {
    const activeBikeKey =
      this.vehicle === 'ebike_v1'
        ? 'ebike_v1'
        : this.livery === 'ibn_battuta_silver'
        ? 'trike_silver'
        : 'trike_red';

    $<HTMLDivElement>('bike-btns')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', b.dataset.bike === activeBikeKey));

    $<HTMLSpanElement>('lbl-active-bike').textContent =
      activeBikeKey === 'ebike_v1'
        ? '26" Commuter E-Bike'
        : activeBikeKey === 'trike_silver'
        ? 'Silver “Ibn Battuta” Trike'
        : 'David’s Solar Trike (Red)';

    // Simple vs Engineer Lab visibility
    document.querySelectorAll<HTMLElement>('.engineer-only').forEach((el) => {
      el.classList.toggle('hidden', !this.engineerMode);
    });
    $<HTMLDivElement>('mode-pills')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', (b.dataset.mode === 'engineer') === this.engineerMode));

    $<HTMLSpanElement>('val-assist').textContent = String(this.assistLevel);
    const btnPwr = $<HTMLButtonElement>('btn-power');
    btnPwr.classList.toggle('on', this.powerOn);
    btnPwr.textContent = this.powerOn ? 'ON' : 'OFF';
    $<HTMLButtonElement>('btn-brake').classList.toggle('active', this.brakeHeld);
    $<HTMLButtonElement>('btn-solar').classList.toggle('active', this.stationaryCharger);

    $<HTMLInputElement>('sl-cadence').value = String(Math.round(this.targetCadenceRpm));
    $<HTMLElement>('lbl-cadence').textContent =
      this.targetCadenceRpm < 5 ? 'Coasting (0 RPM)' : `${Math.round(this.targetCadenceRpm)} RPM`;

    const sunPct = Math.round(this.sunIrradianceWm2 / 10);
    $<HTMLInputElement>('sl-sun').value = String(Math.round(this.sunIrradianceWm2));
    $<HTMLElement>('lbl-sun').textContent =
      sunPct === 0 ? 'Night (0%)' : sunPct < 55 ? `${sunPct}% Cloudy` : `${sunPct}% Sunny`;
    $<HTMLDivElement>('quick-sun')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', Number(b.dataset.val) === Math.round(this.sunIrradianceWm2)));

    const solarPreset = SOLAR_PRESETS.find((s) => s.id === this.solarId) ?? SOLAR_PRESETS[0];
    $<HTMLDivElement>('row-sun').style.display = solarPreset.peakWatts > 0 ? 'block' : 'none';

    $<HTMLInputElement>('sl-grade').value = String(this.gradePercent);
    $<HTMLElement>('lbl-grade').textContent =
      this.gradePercent === 0
        ? 'Flat (0%)'
        : `${this.gradePercent > 0 ? '+' : ''}${this.gradePercent.toFixed(1)}% Hill`;
    $<HTMLDivElement>('quick-grade')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', Number(b.dataset.val) === this.gradePercent));

    $<HTMLInputElement>('sl-steer').value = String(Math.round(this.steerDeg));
    $<HTMLElement>('lbl-steer').textContent =
      Math.abs(this.steerDeg) < 1
        ? 'Straight (0°)'
        : this.steerDeg > 0
        ? `Left ${Math.round(this.steerDeg)}°`
        : `Right ${Math.abs(Math.round(this.steerDeg))}°`;
    $<HTMLDivElement>('quick-steer')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => b.classList.toggle('active', Number(b.dataset.val) === Math.round(this.steerDeg)));
  }

  private bindControls(): void {
    // 1-Click 3-Bike Switcher!
    $<HTMLDivElement>('bike-btns').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-bike]') as HTMLButtonElement | null;
      if (!btn) return;
      const b = btn.dataset.bike;
      if (b === 'trike_red') this.switchVehicle('david_solar_trike', 'solo_red');
      else if (b === 'trike_silver') this.switchVehicle('david_solar_trike', 'ibn_battuta_silver');
      else if (b === 'ebike_v1') this.switchVehicle('ebike_v1');
    });

    // Simple View vs Engineer Lab Toggle
    $<HTMLDivElement>('mode-pills').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-mode]') as HTMLButtonElement | null;
      if (!btn) return;
      this.engineerMode = btn.dataset.mode === 'engineer';
      if (!this.engineerMode) this.showColliders = false;
      this.syncUiControls();
    });

    // Swap Parts & Firmware Garage Drawer
    const drawer = $<HTMLDivElement>('garage-drawer');
    const btnGarage = $<HTMLButtonElement>('btn-garage');
    const toggleGarage = (open?: boolean) => {
      const next = open ?? drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !next);
      btnGarage.classList.toggle('active', next);
    };
    btnGarage.addEventListener('click', () => toggleGarage());
    $<HTMLButtonElement>('btn-close-garage').addEventListener('click', () => toggleGarage(false));

    $<HTMLSelectElement>('sel-motor').addEventListener('change', (e) => {
      this.motorId = (e.target as HTMLSelectElement).value;
      this.applyGaragePresets();
    });
    $<HTMLSelectElement>('sel-battery').addEventListener('change', (e) => {
      this.batteryId = (e.target as HTMLSelectElement).value;
      this.applyGaragePresets();
    });
    $<HTMLSelectElement>('sel-solar').addEventListener('change', (e) => {
      this.solarId = (e.target as HTMLSelectElement).value;
      this.applyGaragePresets();
      this.syncUiControls();
    });
    $<HTMLSelectElement>('sel-firmware').addEventListener('change', (e) => {
      this.firmwareId = (e.target as HTMLSelectElement).value;
      this.applyGaragePresets();
    });

    // Help Modal
    const helpModal = $<HTMLDivElement>('help-modal');
    $<HTMLButtonElement>('btn-help').addEventListener('click', () => helpModal.classList.toggle('hidden'));
    $<HTMLButtonElement>('btn-close-help').addEventListener('click', () => helpModal.classList.add('hidden'));
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) helpModal.classList.add('hidden');
    });

    // Quick preset buttons (Grade, Sun, Steer)
    $<HTMLDivElement>('quick-grade').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-val]') as HTMLButtonElement | null;
      if (!btn) return;
      this.gradePercent = Number(btn.dataset.val);
      this.syncUiControls();
    });
    $<HTMLDivElement>('quick-sun').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-val]') as HTMLButtonElement | null;
      if (!btn) return;
      this.sunIrradianceWm2 = Number(btn.dataset.val);
      this.syncUiControls();
    });
    $<HTMLDivElement>('quick-steer').addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-val]') as HTMLButtonElement | null;
      if (!btn) return;
      this.steerDeg = Number(btn.dataset.val);
      this.syncUiControls();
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
      this.syncUiControls();
    });
    $<HTMLInputElement>('sl-sun').addEventListener('input', (e) => {
      this.sunIrradianceWm2 = Number((e.target as HTMLInputElement).value);
      this.syncUiControls();
    });
    $<HTMLInputElement>('sl-grade').addEventListener('input', (e) => {
      this.gradePercent = Number((e.target as HTMLInputElement).value);
      this.syncUiControls();
    });
    $<HTMLInputElement>('sl-steer').addEventListener('input', (e) => {
      this.steerDeg = Number((e.target as HTMLInputElement).value);
      this.syncUiControls();
    });

    $<HTMLButtonElement>('btn-solar').addEventListener('click', () => {
      this.stationaryCharger = !this.stationaryCharger;
      if (this.stationaryCharger) this.targetCadenceRpm = 0;
      this.syncUiControls();
    });
    $<HTMLButtonElement>('btn-colliders').addEventListener('click', (e) => {
      this.showColliders = !this.showColliders;
      (e.currentTarget as HTMLButtonElement).classList.toggle('active', this.showColliders);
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
      this.lastPackVoltage = this.controller.cfg.vMin - 0.8;
    });

    const camPills = $<HTMLDivElement>('cam-pills');
    camPills.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-cam]') as HTMLButtonElement | null;
      if (!btn) return;
      camPills.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      this.scene.snapCamera(btn.dataset.cam as CameraMode, this.lastChassisPos, this.vehicle);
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

    window.addEventListener('keydown', (e) => {
      if (!this.active || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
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
      this.syncUiControls();
    }
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
      this.targetCadenceRpm = Math.max(0, this.targetCadenceRpm - 55 * frameDtS);
      this.syncUiControls();
    }
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) {
      this.steerDeg = Math.min(25, this.steerDeg + 50 * frameDtS);
      this.syncUiControls();
    } else if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) {
      this.steerDeg = Math.max(-25, this.steerDeg - 50 * frameDtS);
      this.syncUiControls();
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

    const solarPreset = SOLAR_PRESETS.find((s) => s.id === this.solarId) ?? SOLAR_PRESETS[0];
    const activeSolarW = (this.sunIrradianceWm2 / 1000) * solarPreset.peakWatts;
    const roadSolarW = !this.stationaryCharger ? activeSolarW : 0;

    const pState = this.plant.step(
      this.lastCtrlOut.motorCurrent,
      snap.rearWheelOmega,
      snap.speedMs,
      this.stationaryCharger,
      this.lastCtrlOut.chargeEnable,
      Math.max(110, activeSolarW),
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
      solarActive: this.stationaryCharger || (this.vehicle === 'ebike_v1' && solarPreset.peakWatts > 0),
      solarPowerW: pState.solarPowerW,
      pasPulse: this.pasPulseTimer > 0,
      showColliders: this.showColliders,
      contacts: snap.contacts,
    });

    // Update Plain-English Energy Banner & Simple Readouts
    const statePill = $<HTMLSpanElement>('state-pill');
    statePill.className = `state-pill state-${this.lastCtrlOut.state.toLowerCase()}`;
    statePill.textContent =
      this.lastCtrlOut.state === 'FAULT' ? `STOPPED: ${this.lastCtrlOut.fault}` : this.lastCtrlOut.state;

    const motorDrawW = Math.max(0, pState.electricalPowerW);
    const netW = Math.round(pState.solarPowerW - motorDrawW);
    const banner = $<HTMLDivElement>('energy-banner');
    if (this.lastCtrlOut.state === 'FAULT') {
      banner.className = 'energy-banner banner-fault';
      banner.textContent = `⚠️ Safety Cutoff (${this.lastCtrlOut.fault}) — Toggle ON/OFF to reset`;
    } else if (this.stationaryCharger) {
      banner.className = 'energy-banner banner-solar';
      banner.textContent = `⚡ Parked & Solar Charging (+${Math.round(pState.solarPowerW)} W · Motor Locked)`;
    } else if (netW >= 5) {
      banner.className = 'energy-banner banner-solar';
      banner.textContent = `☀️ Solar Surplus (+${netW} W) — Charging while riding!`;
    } else if (pState.solarPowerW > 10) {
      banner.className = 'energy-banner banner-mix';
      banner.textContent = `⛅ Solar + Battery (${netW} W net · Solar covering ${Math.min(100, Math.round((pState.solarPowerW / Math.max(1, motorDrawW)) * 100))}%)`;
    } else {
      banner.className = 'energy-banner banner-bat';
      banner.textContent = `🔋 Running on Battery (${Math.round(motorDrawW)} W draw)`;
    }

    $<HTMLSpanElement>('kpi-speed').textContent = snap.speedKmh.toFixed(1);
    $<HTMLDivElement>('kpi-mph').textContent = `${(snap.speedKmh * 0.621371).toFixed(1)} mph`;

    const socPct = Math.round(pState.soc * 100);
    $<HTMLSpanElement>('kpi-soc-big').textContent = String(socPct);
    const batPreset = BATTERY_PRESETS.find((b) => b.id === this.batteryId) ?? BATTERY_PRESETS[1];
    const remWh = batPreset.wh * pState.soc;
    const estRangeKm = netW >= 5 ? '∞ in sun!' : `Est. ~${Math.round(remWh / 7.5)} km`;
    $<HTMLDivElement>('kpi-range').textContent = estRangeKm;
    const batBar = $<HTMLDivElement>('bat-bar-fill');
    batBar.style.width = `${socPct}%`;
    batBar.style.background = socPct > 40 ? '#22d3ee' : socPct > 20 ? '#fbbf24' : '#f87171';

    $<HTMLSpanElement>('kpi-solar').textContent = `+${Math.round(pState.solarPowerW)}`;
    $<HTMLDivElement>('kpi-net-balance').textContent = netW >= 0 ? `+${netW} W surplus` : `${netW} W net`;
    $<HTMLSpanElement>('kpi-power').textContent = String(Math.round(motorDrawW));
    $<HTMLDivElement>('kpi-taper').textContent =
      snap.speedKmh >= this.controller.cfg.speedLimitKmh
        ? `At ${this.controller.cfg.speedLimitKmh} km/h cap`
        : `Cap ${this.controller.cfg.speedLimitKmh} km/h`;

    $<HTMLSpanElement>('lbl-track-pos').textContent = `${snap.chassisX.toFixed(0)} m`;
    $<HTMLDivElement>('val-km').textContent = `${this.ride.km.toFixed(2)} km`;
    $<HTMLDivElement>('val-wh').textContent = `${this.ride.wh.toFixed(1)} Wh`;
    const co2G = this.ride.co2SavedG();
    $<HTMLDivElement>('val-co2').textContent =
      Math.abs(co2G) >= 1000 ? `${(co2G / 1000).toFixed(2)} kg` : `${co2G.toFixed(1)} g`;

    // Engineer-only telemetry updates (cheap when active)
    if (this.engineerMode) {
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

      $<HTMLSpanElement>('kpi-motor-a').textContent = this.lastCtrlOut.motorCurrent.toFixed(2);
      $<HTMLDivElement>('kpi-torque').textContent = `${pState.motorTorqueNm.toFixed(1)} N·m axle`;
      $<HTMLSpanElement>('kpi-volts').textContent = pState.packVoltage.toFixed(1);
      $<HTMLDivElement>('kpi-bat-a').textContent = `${pState.batteryCurrent.toFixed(2)} A draw`;
      $<HTMLSpanElement>('kpi-fet').textContent = pState.tempFet.toFixed(1);
      $<HTMLDivElement>('kpi-fet-sub').textContent =
        pState.tempFet >= 70 ? `Derating ${Math.round(pState.thermalDerateFactor * 100)}%` : 'OK (< 70 °C)';
      $<HTMLSpanElement>('kpi-grid-pct').textContent = String(Math.round(this.ride.gridShare * 100));

      if (snap.simTimeS - this.lastChartUpdateS >= 0.08) {
        this.lastChartUpdateS = snap.simTimeS;
        this.chart.push(snap.speedKmh, motorDrawW);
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
}

// ============================================================
// SPA HASH ROUTER
// ============================================================
const simApp = new SimulatorApp();
const cadStudio = new CadStudioController();
const pageContent = $<HTMLElement>('page-content');
let pendingCadPart: CadPartId | undefined;
let pendingSimVehicle: VehicleId | undefined;
let pendingSimLivery: TrikeLivery | undefined;
let pendingSimBuild: AssemblySimConfig | undefined;

const navCallbacks: PortalNavCallbacks = {
  openSim: (vehicle, livery) => {
    pendingSimVehicle = vehicle;
    pendingSimLivery = livery;
    pendingSimBuild = undefined;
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
  const validRoutes = ['home', 'beginner', 'sim', 'components', 'cad', 'firmware', 'qc', 'ip-legal', 'build'];
  const route = validRoutes.includes(raw) ? raw : 'home';

  document.querySelectorAll<HTMLAnchorElement>('#site-nav a[data-route]').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });

  cadStudio.unmount();

  if (route === 'sim') {
    document.body.classList.add('mode-sim');
    pageContent.classList.add('hidden');
    const v = pendingSimVehicle;
    const l = pendingSimLivery;
    const b = pendingSimBuild;
    pendingSimVehicle = undefined;
    pendingSimLivery = undefined;
    pendingSimBuild = undefined;
    void simApp.activate(v, l, b);
    return;
  }

  document.body.classList.remove('mode-sim');
  simApp.deactivate();
  pageContent.classList.remove('hidden');
  window.scrollTo(0, 0);

  if (route === 'home') renderHomePage(pageContent, navCallbacks);
  else if (route === 'beginner') renderBeginnerGuidePage(pageContent, navCallbacks);
  else if (route === 'components') renderComponentsPage(pageContent, navCallbacks);
  else if (route === 'cad') {
    const p = pendingCadPart;
    pendingCadPart = undefined;
    cadStudio.mount(pageContent, p, (cfg) => {
      pendingSimBuild = cfg;
      pendingSimVehicle = cfg.vehicle;
      pendingSimLivery = undefined;
      window.location.hash = '#sim';
    });
  } else if (route === 'firmware') renderFirmwarePage(pageContent, navCallbacks);
  else if (route === 'qc') renderQcPage(pageContent, navCallbacks);
  else if (route === 'ip-legal') renderIpLegalPage(pageContent);
  else if (route === 'build') renderBuildGuidePage(pageContent, navCallbacks);
}

window.addEventListener('hashchange', renderRoute);
renderRoute();

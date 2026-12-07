// SPDX-License-Identifier: MIT
// Main entry point tying together MuJoCo WASM, open-ebike-kit v1 firmware, Three.js, and UI.

import './style.css';
import { EbikeScene, type CameraMode } from './scene/ebikeScene';
import { EbikeController, EbikeElectricalPlant, type ControllerOutputs } from './sim/controller';
import { formatEbkLine, RideTracker } from './sim/co2';
import { MujocoEbikeEngine } from './sim/mujocoEngine';
import { OledDisplay, TelemetryChart } from './ui/oledDisplay';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function main() {
  const loadingOverlay = $<HTMLDivElement>('loading-overlay');
  const loadingStatus = $<HTMLParagraphElement>('loading-status');

  const viewport = $<HTMLDivElement>('viewport');
  const scene = new EbikeScene(viewport);
  const oled = new OledDisplay($<HTMLCanvasElement>('oled-canvas'));
  const chart = new TelemetryChart($<HTMLCanvasElement>('telemetry-chart'));

  const controller = new EbikeController();
  const plant = new EbikeElectricalPlant();
  const ride = new RideTracker();
  const engine = new MujocoEbikeEngine();

  try {
    loadingStatus.textContent = 'Loading @mujoco/mujoco WebAssembly physics engine…';
    await engine.init();
    loadingOverlay.classList.add('hidden');
  } catch (err) {
    loadingStatus.textContent = `MuJoCo init error: ${err instanceof Error ? err.message : String(err)}`;
    console.error(err);
    return;
  }

  // Interactive simulation state
  let paused = false;
  let powerOn = true;
  let assistLevel = 3;
  let targetCadenceRpm = 68;
  let gradePercent = 0;
  let steerDeg = 0;
  let brakeHeld = false;
  let solarCharger = false;
  let showColliders = false;

  // Fault injection triggers
  let dropComms = false;
  let msSinceValues = 0;
  let overcurrentSpikeTicks = 0;

  let lastCtrlOut: ControllerOutputs = {
    state: 'IDLE',
    fault: '',
    motorCurrent: 0,
    chargeEnable: false,
  };
  let lastBatteryCurrent = 0;
  let lastPackVoltage = plant.getOpenCircuitVoltage(plant.soc);
  let lastUartUpdateS = -1;
  let lastChartUpdateS = -1;
  let lastMagnetSector = -1;
  let pasPulseTimer = 0;

  // DOM bindings
  const btnPower = $<HTMLButtonElement>('btn-power');
  const btnPasDown = $<HTMLButtonElement>('btn-pas-down');
  const btnPasUp = $<HTMLButtonElement>('btn-pas-up');
  const btnBrake = $<HTMLButtonElement>('btn-brake');
  const valAssist = $<HTMLSpanElement>('val-assist');
  const statePill = $<HTMLSpanElement>('state-pill');

  const slCadence = $<HTMLInputElement>('sl-cadence');
  const lblCadence = $<HTMLElement>('lbl-cadence');
  const slGrade = $<HTMLInputElement>('sl-grade');
  const lblGrade = $<HTMLElement>('lbl-grade');
  const slSteer = $<HTMLInputElement>('sl-steer');
  const lblSteer = $<HTMLElement>('lbl-steer');

  const btnSolar = $<HTMLButtonElement>('btn-solar');
  const btnMotorTemp = $<HTMLButtonElement>('btn-motor-temp-sensor');
  const btnColliders = $<HTMLButtonElement>('btn-colliders');
  const btnPause = $<HTMLButtonElement>('btn-pause');
  const btnReset = $<HTMLButtonElement>('btn-reset');

  const slGridShare = $<HTMLInputElement>('sl-grid-share');
  const lblGridShare = $<HTMLElement>('lbl-grid-share');

  const kpiSpeed = $<HTMLSpanElement>('kpi-speed');
  const kpiTaper = $<HTMLDivElement>('kpi-taper');
  const kpiPower = $<HTMLSpanElement>('kpi-power');
  const kpiBatA = $<HTMLDivElement>('kpi-bat-a');
  const kpiMotorA = $<HTMLSpanElement>('kpi-motor-a');
  const kpiTorque = $<HTMLDivElement>('kpi-torque');
  const kpiVolts = $<HTMLSpanElement>('kpi-volts');
  const kpiSoc = $<HTMLDivElement>('kpi-soc');
  const kpiFet = $<HTMLSpanElement>('kpi-fet');
  const kpiFetSub = $<HTMLDivElement>('kpi-fet-sub');
  const kpiMotorT = $<HTMLSpanElement>('kpi-motor-t');
  const lblTrackPos = $<HTMLSpanElement>('lbl-track-pos');

  const valKm = $<HTMLDivElement>('val-km');
  const valWh = $<HTMLDivElement>('val-wh');
  const valCo2 = $<HTMLDivElement>('val-co2');
  const uartLine = $<HTMLElement>('uart-line');

  function syncUiControls() {
    valAssist.textContent = String(assistLevel);
    btnPower.classList.toggle('on', powerOn);
    btnBrake.classList.toggle('active', brakeHeld);
    btnSolar.classList.toggle('active', solarCharger);
    slCadence.value = String(Math.round(targetCadenceRpm));
    lblCadence.textContent = `${Math.round(targetCadenceRpm)} RPM`;
    slGrade.value = String(gradePercent);
    lblGrade.textContent = `${gradePercent >= 0 ? '+' : ''}${gradePercent.toFixed(1)}%`;
    slSteer.value = String(Math.round(steerDeg));
    lblSteer.textContent = `${Math.round(steerDeg)}°`;
  }

  btnPower.addEventListener('click', () => {
    powerOn = !powerOn;
    if (!powerOn) {
      dropComms = false;
      msSinceValues = 0;
    }
    syncUiControls();
  });

  btnPasDown.addEventListener('click', () => {
    assistLevel = Math.max(0, assistLevel - 1);
    syncUiControls();
  });

  btnPasUp.addEventListener('click', () => {
    assistLevel = Math.min(5, assistLevel + 1);
    syncUiControls();
  });

  const setBrake = (active: boolean) => {
    brakeHeld = active;
    syncUiControls();
  };
  btnBrake.addEventListener('pointerdown', () => setBrake(true));
  window.addEventListener('pointerup', () => {
    if (brakeHeld && !keys.has('Space')) setBrake(false);
  });

  slCadence.addEventListener('input', () => {
    targetCadenceRpm = Number(slCadence.value);
    lblCadence.textContent = `${Math.round(targetCadenceRpm)} RPM`;
  });

  slGrade.addEventListener('input', () => {
    gradePercent = Number(slGrade.value);
    lblGrade.textContent = `${gradePercent >= 0 ? '+' : ''}${gradePercent.toFixed(1)}%`;
  });

  slSteer.addEventListener('input', () => {
    steerDeg = Number(slSteer.value);
    lblSteer.textContent = `${Math.round(steerDeg)}°`;
  });

  btnSolar.addEventListener('click', () => {
    solarCharger = !solarCharger;
    if (solarCharger) {
      targetCadenceRpm = 0;
      ride.gridShare = 0;
      slGridShare.value = '0';
      lblGridShare.textContent = '0% Grid (100% Solar)';
    }
    syncUiControls();
  });

  btnMotorTemp.addEventListener('click', () => {
    controller.cfg.ignoreMotorTemp = !controller.cfg.ignoreMotorTemp;
    const enabled = !controller.cfg.ignoreMotorTemp;
    btnMotorTemp.classList.toggle('active', enabled);
    btnMotorTemp.textContent = `Hub Temp Sensor: ${enabled ? 'ON' : 'OFF'}`;
  });

  // Fault Injection buttons (testing controller.cpp safety state machine)
  $<HTMLButtonElement>('flt-comms').addEventListener('click', () => {
    dropComms = true;
    msSinceValues = 1200;
  });
  $<HTMLButtonElement>('flt-overa').addEventListener('click', () => {
    overcurrentSpikeTicks = 6;
  });
  $<HTMLButtonElement>('flt-heat').addEventListener('click', () => {
    plant.tempFet = Math.min(95, plant.tempFet + 15);
    plant.tempMotor = Math.min(108, plant.tempMotor + 15);
  });
  $<HTMLButtonElement>('flt-drain').addEventListener('click', () => {
    plant.soc = 0.0;
    lastPackVoltage = 38.4;
  });

  // Camera switching
  const camPills = $<HTMLDivElement>('cam-pills');
  camPills.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('button[data-cam]') as HTMLButtonElement | null;
    if (!btn) return;
    const mode = btn.dataset.cam as CameraMode;
    camPills.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    scene.snapCamera(mode, [lastChassisX, lastChassisY, lastChassisZ]);
  });

  btnColliders.addEventListener('click', () => {
    showColliders = !showColliders;
    btnColliders.classList.toggle('active', showColliders);
  });

  btnPause.addEventListener('click', () => {
    paused = !paused;
    btnPause.textContent = paused ? 'Resume' : 'Pause';
    btnPause.classList.toggle('active', paused);
  });

  btnReset.addEventListener('click', () => {
    engine.reset();
    ride.reset();
    chart.reset();
    plant.soc = 0.86;
    plant.tempFet = 28;
    plant.tempMotor = 26;
    dropComms = false;
    msSinceValues = 0;
    overcurrentSpikeTicks = 0;
    solarCharger = false;
    powerOn = true;
    assistLevel = 3;
    targetCadenceRpm = 68;
    gradePercent = 0;
    steerDeg = 0;
    brakeHeld = false;
    lastUartUpdateS = -1;
    lastChartUpdateS = -1;
    syncUiControls();
    scene.snapCamera(scene.cameraMode, [0, 0, 0.33]);
  });

  slGridShare.addEventListener('input', () => {
    const pct = Number(slGridShare.value);
    ride.gridShare = pct / 100;
    lblGridShare.textContent = pct === 0 ? '0% Grid (100% Solar)' : `${pct}% Grid`;
  });

  // Keyboard controls
  const keys = new Set<string>();
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    keys.add(e.code);
    if (e.code === 'Space') {
      e.preventDefault();
      setBrake(true);
    } else if (e.code === 'KeyE') {
      assistLevel = Math.min(5, assistLevel + 1);
      syncUiControls();
    } else if (e.code === 'KeyQ') {
      assistLevel = Math.max(0, assistLevel - 1);
      syncUiControls();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'Space') setBrake(false);
  });

  syncUiControls();

  let lastFrameTime = performance.now();
  let lastChassisX = 0;
  let lastChassisY = 0;
  let lastChassisZ = 0.33;

  function tick(now: number) {
    requestAnimationFrame(tick);

    const frameDtS = Math.min(0.04, Math.max(0.004, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    // Continuous keyboard input handling
    if (keys.has('KeyW') || keys.has('ArrowUp')) {
      targetCadenceRpm = Math.min(115, targetCadenceRpm + 45 * frameDtS);
      slCadence.value = String(Math.round(targetCadenceRpm));
      lblCadence.textContent = `${Math.round(targetCadenceRpm)} RPM`;
    }
    if (keys.has('KeyS') || keys.has('ArrowDown')) {
      targetCadenceRpm = Math.max(0, targetCadenceRpm - 55 * frameDtS);
      slCadence.value = String(Math.round(targetCadenceRpm));
      lblCadence.textContent = `${Math.round(targetCadenceRpm)} RPM`;
    }
    if (keys.has('KeyA') || keys.has('ArrowLeft')) {
      steerDeg = Math.min(25, steerDeg + 50 * frameDtS);
      slSteer.value = String(Math.round(steerDeg));
      lblSteer.textContent = `${Math.round(steerDeg)}°`;
    } else if (keys.has('KeyD') || keys.has('ArrowRight')) {
      steerDeg = Math.max(-25, steerDeg - 50 * frameDtS);
      slSteer.value = String(Math.round(steerDeg));
      lblSteer.textContent = `${Math.round(steerDeg)}°`;
    } else if (Math.abs(steerDeg) > 0.2 && document.activeElement !== slSteer) {
      // Gentle self-centering when not holding A/D or dragging slider
      steerDeg *= Math.pow(0.08, frameDtS);
      if (Math.abs(steerDeg) < 0.2) steerDeg = 0;
      slSteer.value = String(Math.round(steerDeg));
      lblSteer.textContent = `${Math.round(steerDeg)}°`;
    }

    if (paused) return;

    // 1. Step electrical + thermal plant with previous controller current command
    const spike = overcurrentSpikeTicks > 0;
    if (spike) overcurrentSpikeTicks--;

    // Step MuJoCo physics
    const motorTorque =
      lastCtrlOut.state === 'RUN' ? lastCtrlOut.motorCurrent * plant.wheelTorquePerAmp : 0;

    const snap = engine.step(
      {
        targetCadenceRpm: solarCharger ? 0 : targetCadenceRpm,
        motorTorqueNm: motorTorque,
        brake: brakeHeld || solarCharger,
        steerDeg,
        gradePercent,
        captureContacts: showColliders,
      },
      frameDtS
    );

    lastChassisX = snap.chassisX;
    lastChassisY = snap.chassisY;
    lastChassisZ = snap.chassisZ;

    // 2. Step electrical & thermal plant using real MuJoCo wheel speed
    const pState = plant.step(
      lastCtrlOut.motorCurrent,
      snap.rearWheelOmega,
      snap.speedMs,
      solarCharger,
      lastCtrlOut.chargeEnable,
      110, // 110W MPPT solar array when charging
      spike,
      frameDtS
    );
    lastBatteryCurrent = pState.batteryCurrent;
    lastPackVoltage = pState.packVoltage;

    // 3. Step open-ebike-kit v1 firmware controller (exact controller.cpp logic)
    if (dropComms) msSinceValues += frameDtS * 1000;
    else msSinceValues = 20;

    lastCtrlOut = controller.step(
      {
        powerOn,
        brake: brakeHeld,
        chargerPresent: solarCharger,
        assistLevel,
        cadenceRpm: snap.crankRpm,
        speedKmh: snap.speedKmh,
        packVoltage: lastPackVoltage,
        batteryCurrent: lastBatteryCurrent,
        tempFet: pState.tempFet,
        tempMotor: pState.tempMotor,
        vescFault: 0,
        msSinceValues,
      },
      frameDtS * 1000
    );

    // 4. Detect 8-magnet PAS disc pulse passing sensor
    const magnetSector = Math.floor((((snap.crankAngleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4));
    if (magnetSector !== lastMagnetSector && snap.crankRpm > 3) {
      lastMagnetSector = magnetSector;
      pasPulseTimer = 0.08;
    } else {
      pasPulseTimer = Math.max(0, pasPulseTimer - frameDtS);
    }

    // 5. Update Pi Zero 2 W Ride & CO2 tracker (dashboard/co2.py)
    ride.add(snap.simTimeS * 1000, snap.speedKmh, pState.packVoltage, pState.batteryCurrent);

    // 6. Sync Three.js 3D e-bike & render frame
    scene.sync(snap.poses, {
      soc: pState.soc,
      motorCurrent: lastCtrlOut.motorCurrent,
      tempFet: pState.tempFet,
      brake: brakeHeld,
      solarActive: solarCharger,
      pasPulse: pasPulseTimer > 0,
      showColliders,
      contacts: snap.contacts,
    });

    // 7. Update SH1106 1.3" OLED display
    oled.render({
      speedKmh: snap.speedKmh,
      assistLevel,
      state: lastCtrlOut.state,
      fault: lastCtrlOut.fault,
      packVoltage: pState.packVoltage,
      soc: pState.soc,
      batteryCurrent: pState.batteryCurrent,
      motorCurrent: lastCtrlOut.motorCurrent,
      cadenceRpm: snap.crankRpm,
      brake: brakeHeld,
      solarW: pState.solarPowerW,
    });

    // 8. Update HUD readouts
    const pillClass = `state-pill state-${lastCtrlOut.state.toLowerCase()}`;
    statePill.className = pillClass;
    statePill.textContent =
      lastCtrlOut.state === 'FAULT' ? `FAULT: ${lastCtrlOut.fault}` : lastCtrlOut.state;

    kpiSpeed.textContent = snap.speedKmh.toFixed(1);
    kpiTaper.textContent =
      snap.speedKmh >= 25
        ? 'EPAC 25 km/h cap (0%)'
        : snap.speedKmh > 22
        ? `Tapering (${Math.round(pState.speedDerateFactor * 100)}%)`
        : 'EPAC taper 22→25 km/h';

    kpiPower.textContent = String(Math.round(pState.electricalPowerW));
    kpiBatA.textContent = `${pState.batteryCurrent.toFixed(2)} A / 4.58 A max`;
    kpiMotorA.textContent = lastCtrlOut.motorCurrent.toFixed(2);
    kpiTorque.textContent = `${pState.motorTorqueNm.toFixed(1)} N·m axle`;
    kpiVolts.textContent = pState.packVoltage.toFixed(1);
    kpiSoc.textContent = `SOC ${Math.round(pState.soc * 100)}% (13S)`;
    kpiFet.textContent = pState.tempFet.toFixed(1);
    kpiFetSub.textContent =
      pState.tempFet >= 70
        ? `Thermal derate ${Math.round(pState.thermalDerateFactor * 100)}%`
        : 'Derate 70° / Cut 85°';
    kpiMotorT.textContent = pState.tempMotor.toFixed(1);
    lblTrackPos.textContent = `x = ${snap.chassisX.toFixed(1)} m · z = ${(snap.chassisZ - 0.33).toFixed(2)} m`;

    valKm.textContent = `${ride.km.toFixed(2)} km`;
    valWh.textContent = `${ride.wh.toFixed(1)} Wh`;
    const co2G = ride.co2SavedG();
    valCo2.textContent = Math.abs(co2G) >= 1000 ? `${(co2G / 1000).toFixed(2)} kg` : `${co2G.toFixed(1)} g`;

    // Sparkline chart (~12 Hz)
    if (snap.simTimeS - lastChartUpdateS >= 0.08) {
      lastChartUpdateS = snap.simTimeS;
      chart.push(snap.speedKmh, pState.electricalPowerW);
      chart.render();
    }

    // $EBK UART telemetry stream (every 500 ms per config.h TELEM_EVERY_MS)
    if (snap.simTimeS - lastUartUpdateS >= 0.5) {
      lastUartUpdateS = snap.simTimeS;
      uartLine.textContent = formatEbkLine({
        ms: snap.simTimeS * 1000,
        state: lastCtrlOut.state,
        fault: lastCtrlOut.fault,
        speedKmh: snap.speedKmh,
        packV: pState.packVoltage,
        batteryA: pState.batteryCurrent,
        level: assistLevel,
        motorA: lastCtrlOut.motorCurrent,
        solarV: pState.solarVoltage,
        solarW: pState.solarPowerW,
      });
    }
  }

  requestAnimationFrame(tick);
}

main();

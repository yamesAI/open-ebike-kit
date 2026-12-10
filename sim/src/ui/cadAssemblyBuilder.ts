// SPDX-License-Identifier: MIT
// Interactive Piece-by-Piece 3D CAD Assembly Builder (from Pedals & PAS to Solar Panel)
// with direct handoff to the MuJoCo 3D Physics Simulator.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import type { CadPartId } from '../data/cadParts';
import { BATTERY_PRESETS, FIRMWARE_PRESETS, MOTOR_PRESETS, SOLAR_PRESETS } from '../data/presets';
import type { VehicleId } from '../sim/mujocoEngine';

export type AssemblyStageId =
  | 'frame'
  | 'pedals_pas'
  | 'hub_motor'
  | 'battery'
  | 'controller'
  | 'display_brakes'
  | 'pi_dashboard'
  | 'solar_panel';

export interface AssemblySimConfig {
  vehicle: VehicleId;
  motorId: string;
  batteryId: string;
  solarId: string;
  firmwareId: string;
}

export interface AssemblyStageMeta {
  id: AssemblyStageId;
  step: number;
  title: string;
  shortNote: string;
  required: boolean;
  massKg: number;
  cadPartId?: CadPartId;
}

export const ASSEMBLY_STAGES: AssemblyStageMeta[] = [
  {
    id: 'frame',
    step: 1,
    title: 'Frame, Wheels & Seat',
    shortNote: 'Base donor bicycle or recumbent trike chassis',
    required: true,
    massKg: 13.5,
  },
  {
    id: 'pedals_pas',
    step: 2,
    title: 'Pedals, Crank & 8-Magnet PAS',
    shortNote: 'Crankset, pedals, magnet disc + PETG pas_bracket.scad',
    required: true,
    massKg: 1.4,
    cadPartId: 'pas_bracket',
  },
  {
    id: 'hub_motor',
    step: 3,
    title: 'Geared Rear Hub Motor + Torque Arms',
    shortNote: '250 W–750 W 48 V hub motor laced into rear wheel',
    required: true,
    massKg: 3.2,
  },
  {
    id: 'battery',
    step: 4,
    title: 'Battery Pack, BMS & 60 V+ Fuse',
    shortNote: '36 V–52 V Li-ion pack + 15 A >=60 V DC fuse & main switch',
    required: true,
    massKg: 3.1,
  },
  {
    id: 'controller',
    step: 5,
    title: 'VESC FOC Controller & Vented Box',
    shortNote: '60 V+ VESC inside PETG controller_box.scad + firmware profile',
    required: true,
    massKg: 0.45,
    cadPartId: 'controller_box',
  },
  {
    id: 'display_brakes',
    step: 6,
    title: 'Handlebar OLED, ESP32/Pico & NC Brakes',
    shortNote: '1.3" SH1106 display_mount.scad + fail-safe NC brake levers',
    required: true,
    massKg: 0.35,
    cadPartId: 'display_mount',
  },
  {
    id: 'pi_dashboard',
    step: 7,
    title: 'Pi Zero 2 W Dashboard (Optional)',
    shortNote: 'One-way telemetry logger in pi_zero_case.scad + isolated 5 V buck',
    required: false,
    massKg: 0.25,
    cadPartId: 'pi_zero_case',
  },
  {
    id: 'solar_panel',
    step: 8,
    title: 'Solar Panel, Clamps & MPPT (Optional)',
    shortNote: '110 W rack or 260 W canopy + solar_canopy_clamp.scad + 54.6 V MPPT',
    required: false,
    massKg: 3.4,
    cadPartId: 'solar_canopy_clamp',
  },
];

interface BuilderState {
  vehicle: VehicleId;
  installed: Record<AssemblyStageId, boolean>;
  selectedStage: AssemblyStageId;
  exploded: boolean;
  motorId: string;
  batteryId: string;
  solarId: string;
  firmwareId: string;
}

function tubeBetween(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 14);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function makeWheel(radius: number, tireR: number, tireMat: THREE.Material, rimMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tireR, 14, 36), tireMat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - tireR * 0.9, tireR * 0.45, 10, 32), rimMat);
  g.add(tire, rim);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, (radius - tireR) * 2, 6), rimMat);
    spoke.rotation.z = angle;
    g.add(spoke);
  }
  return g;
}

function buildAssemblySceneGroup(state: BuilderState): THREE.Group {
  const root = new THREE.Group();
  const isTrike = state.vehicle === 'david_solar_trike';
  const ex = state.exploded ? 1 : 0;

  // Shared materials
  const frameMat = new THREE.MeshStandardMaterial({
    color: isTrike ? 0xdc2626 : 0x334155,
    roughness: 0.35,
    metalness: 0.65,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
  const petgMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42, metalness: 0.1 });
  const motorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.78 });
  const batteryMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.3 });
  const greenAccMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4, metalness: 0.2 });
  const oledMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.55 });
  const brakeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.3 });

  const highlightRing = (target: THREE.Group, stage: AssemblyStageId) => {
    if (state.selectedStage !== stage) return;
    const box = new THREE.Box3().setFromObject(target);
    if (box.isEmpty()) return;
    const helper = new THREE.Box3Helper(box, new THREE.Color(0x38bdf8));
    root.add(helper);
  };

  // Coordinates (meters): X = forward, Y = up, Z = right
  const rearAxle = isTrike ? new THREE.Vector3(-0.72, 0.33, 0) : new THREE.Vector3(-0.56, 0.33, 0);
  const bbPos = isTrike ? new THREE.Vector3(0.66, 0.36, 0) : new THREE.Vector3(-0.08, 0.30, 0);
  const frontAxle = isTrike ? new THREE.Vector3(0.28, 0.26, 0) : new THREE.Vector3(0.56, 0.33, 0);
  const headTop = isTrike ? new THREE.Vector3(0.18, 0.62, 0) : new THREE.Vector3(0.42, 0.84, 0);
  const seatTop = isTrike ? new THREE.Vector3(-0.24, 0.66, 0) : new THREE.Vector3(-0.22, 0.80, 0);

  // 1. FRAME & WHEELS
  if (state.installed.frame) {
    const g = new THREE.Group();
    const rearW = makeWheel(0.33, 0.032, tireMat, rimMat);
    rearW.position.copy(rearAxle);
    g.add(rearW);

    if (isTrike) {
      for (const side of [-0.36, 0.36]) {
        const fw = makeWheel(0.26, 0.028, tireMat, rimMat);
        fw.position.set(frontAxle.x, frontAxle.y, side);
        g.add(fw);
      }
      // Trike boom + crossbar + reclined seat
      g.add(tubeBetween(rearAxle, new THREE.Vector3(-0.18, 0.30, 0), 0.024, frameMat));
      g.add(tubeBetween(new THREE.Vector3(-0.18, 0.30, 0), bbPos, 0.024, frameMat));
      g.add(tubeBetween(new THREE.Vector3(0.28, 0.28, -0.34), new THREE.Vector3(0.28, 0.28, 0.34), 0.02, frameMat));
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.34), tireMat);
      seat.position.set(-0.20, 0.48, 0);
      seat.rotation.z = 0.62;
      g.add(seat);
    } else {
      const frontW = makeWheel(0.33, 0.032, tireMat, rimMat);
      frontW.position.copy(frontAxle);
      g.add(frontW);
      // Diamond bicycle frame
      g.add(tubeBetween(bbPos, seatTop, 0.018, frameMat));
      g.add(tubeBetween(bbPos, headTop, 0.021, frameMat));
      g.add(tubeBetween(seatTop, headTop, 0.017, frameMat));
      g.add(tubeBetween(rearAxle, seatTop, 0.014, frameMat));
      g.add(tubeBetween(rearAxle, bbPos, 0.015, frameMat));
      g.add(tubeBetween(frontAxle, headTop, 0.016, frameMat));
      // Handlebar + saddle
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 12), metalMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(headTop.x - 0.02, headTop.y + 0.08, 0);
      g.add(bar);
      g.add(tubeBetween(headTop, new THREE.Vector3(headTop.x - 0.02, headTop.y + 0.08, 0), 0.014, metalMat));
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.13), tireMat);
      saddle.position.set(seatTop.x - 0.03, seatTop.y + 0.11, 0);
      g.add(saddle);
      g.add(tubeBetween(seatTop, new THREE.Vector3(seatTop.x - 0.02, seatTop.y + 0.09, 0), 0.013, metalMat));
    }
    root.add(g);
    highlightRing(g, 'frame');
  }

  // 2. PEDALS, CRANK & 8-MAGNET PAS SENSOR
  if (state.installed.pedals_pas) {
    const g = new THREE.Group();
    const chainring = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 24), metalMat);
    chainring.rotation.x = Math.PI / 2;
    chainring.position.set(bbPos.x, bbPos.y, 0.045);
    g.add(chainring);

    // 8-magnet PAS disc + PETG pas_bracket
    const pasDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 16), batteryMat);
    pasDisc.rotation.x = Math.PI / 2;
    pasDisc.position.set(bbPos.x, bbPos.y, -0.045);
    g.add(pasDisc);

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 8), oledMat);
      mag.rotation.x = Math.PI / 2;
      mag.position.set(bbPos.x + Math.cos(a) * 0.034, bbPos.y + Math.sin(a) * 0.034, -0.048);
      g.add(mag);
    }

    const pasBracket = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.025), petgMat);
    pasBracket.position.set(bbPos.x - 0.042, bbPos.y + 0.02, -0.055);
    g.add(pasBracket);

    // Left & right crank arms + pedals
    for (const [side, dir] of [
      [0.075, 1],
      [-0.075, -1],
    ] as const) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.17, 0.014), metalMat);
      arm.position.set(bbPos.x, bbPos.y + dir * 0.075, side);
      const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.09), petgMat);
      pedal.position.set(bbPos.x, bbPos.y + dir * 0.155, side + Math.sign(side) * 0.055);
      g.add(arm, pedal);
    }

    g.position.set(0, -0.14 * ex, 0.16 * ex);
    root.add(g);
    highlightRing(g, 'pedals_pas');
  }

  // 3. GEARED REAR HUB MOTOR
  if (state.installed.hub_motor) {
    const g = new THREE.Group();
    const motorPreset = MOTOR_PRESETS.find((m) => m.id === state.motorId) ?? MOTOR_PRESETS[0];
    const r = motorPreset.ratedW >= 750 ? 0.115 : motorPreset.ratedW >= 500 ? 0.10 : 0.088;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.11, 28), motorMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.copy(rearAxle);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, 0.015, 28), metalMat);
    flange.rotation.x = Math.PI / 2;
    flange.position.set(rearAxle.x, rearAxle.y, 0.045);
    const torqueArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.01), petgMat);
    torqueArm.position.set(rearAxle.x + 0.05, rearAxle.y + 0.03, -0.068);
    g.add(hub, flange, torqueArm);
    g.position.set(-0.20 * ex, 0, 0);
    root.add(g);
    highlightRing(g, 'hub_motor');
  }

  // 4. BATTERY PACK, BMS & 60 V+ FUSE
  if (state.installed.battery) {
    const g = new THREE.Group();
    const batPreset = BATTERY_PRESETS.find((b) => b.id === state.batteryId) ?? BATTERY_PRESETS[1];
    const len = batPreset.wh >= 700 ? 0.36 : batPreset.wh >= 480 ? 0.31 : 0.25;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(len, 0.105, 0.095), batteryMat);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(len * 0.85, 0.016, 0.098), greenAccMat);
    const fuse = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.03), brakeRedMat);
    if (isTrike) {
      pack.position.set(-0.42, 0.38, 0);
      strip.position.set(-0.42, 0.42, 0);
      fuse.position.set(-0.22, 0.39, 0.06);
    } else {
      pack.position.set(0.13, 0.52, 0);
      pack.rotation.z = 0.78;
      strip.position.set(0.11, 0.54, 0);
      strip.rotation.z = 0.78;
      fuse.position.set(0.01, 0.40, 0.055);
    }
    g.add(pack, strip, fuse);
    g.position.set(0, 0.18 * ex, -0.18 * ex);
    root.add(g);
    highlightRing(g, 'battery');
  }

  // 5. VESC CONTROLLER & VENTED PETG BOX
  if (state.installed.controller) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.068), petgMat);
    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.052), metalMat);
    if (isTrike) {
      box.position.set(-0.08, 0.26, 0);
      heatsink.position.set(-0.08, 0.285, 0);
    } else {
      box.position.set(-0.14, 0.54, 0);
      box.rotation.z = 1.32;
      heatsink.position.set(-0.125, 0.54, 0);
      heatsink.rotation.z = 1.32;
    }
    g.add(box, heatsink);
    g.position.set(-0.14 * ex, 0.12 * ex, 0.20 * ex);
    root.add(g);
    highlightRing(g, 'controller');
  }

  // 6. HANDLEBAR OLED, ESP32/PICO & NC BRAKE LEVERS
  if (state.installed.display_brakes) {
    const g = new THREE.Group();
    const mountPos = isTrike ? new THREE.Vector3(0.24, 0.52, -0.24) : new THREE.Vector3(headTop.x - 0.02, headTop.y + 0.115, 0);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.02, 0.065), petgMat);
    tray.position.copy(mountPos);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.05), oledMat);
    screen.position.set(mountPos.x, mountPos.y + 0.012, mountPos.z);
    g.add(tray, screen);

    // Normally-Closed (NC) brake-cut levers
    for (const side of [-0.21, 0.21]) {
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.02), brakeRedMat);
      lever.position.set(
        isTrike ? 0.22 : headTop.x + 0.03,
        isTrike ? 0.48 : headTop.y + 0.08,
        isTrike ? side * 1.2 : side
      );
      g.add(lever);
    }
    g.position.set(0.16 * ex, 0.20 * ex, 0);
    root.add(g);
    highlightRing(g, 'display_brakes');
  }

  // 7. PI ZERO 2 W TELEMETRY DASHBOARD (OPTIONAL)
  if (state.installed.pi_dashboard) {
    const g = new THREE.Group();
    const piPos = isTrike ? new THREE.Vector3(0.18, 0.56, 0.22) : new THREE.Vector3(headTop.x - 0.05, headTop.y + 0.11, 0.11);
    const piCase = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.022, 0.038), petgMat);
    piCase.position.copy(piPos);
    const piLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.006, 0.024), greenAccMat);
    piLed.position.set(piPos.x, piPos.y + 0.013, piPos.z);
    g.add(piCase, piLed);
    g.position.set(0.12 * ex, 0.24 * ex, 0.18 * ex);
    root.add(g);
    highlightRing(g, 'pi_dashboard');
  }

  // 8. SOLAR PANEL, CLAMPS & MPPT (OPTIONAL)
  if (state.installed.solar_panel && state.solarId !== 'solar_none') {
    const g = new THREE.Group();
    const isCanopy = state.solarId === 'solar_260w';
    const panelL = isCanopy ? 1.18 : 0.56;
    const panelW = isCanopy ? 0.66 : 0.34;
    const panelY = isCanopy ? (isTrike ? 1.24 : 1.48) : 0.78;
    const panelX = isCanopy ? -0.14 : -0.56;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(panelL + 0.04, 0.025, panelW + 0.04), metalMat);
    frame.position.set(panelX, panelY, 0);
    const cells = new THREE.Mesh(new THREE.BoxGeometry(panelL, 0.028, panelW), solarMat);
    cells.position.set(panelX, panelY + 0.003, 0);
    g.add(frame, cells);

    // Support struts + PETG/ASA solar_canopy_clamp collars
    const strutAnchors: Array<[THREE.Vector3, THREE.Vector3]> = isCanopy
      ? [
          [new THREE.Vector3(rearAxle.x + 0.05, 0.45, -0.16), new THREE.Vector3(panelX - panelL * 0.36, panelY - 0.01, -panelW * 0.38)],
          [new THREE.Vector3(rearAxle.x + 0.05, 0.45, 0.16), new THREE.Vector3(panelX - panelL * 0.36, panelY - 0.01, panelW * 0.38)],
          [new THREE.Vector3(headTop.x - 0.05, headTop.y, -0.16), new THREE.Vector3(panelX + panelL * 0.36, panelY - 0.01, -panelW * 0.38)],
          [new THREE.Vector3(headTop.x - 0.05, headTop.y, 0.16), new THREE.Vector3(panelX + panelL * 0.36, panelY - 0.01, panelW * 0.38)],
        ]
      : [
          [new THREE.Vector3(rearAxle.x, rearAxle.y, -0.10), new THREE.Vector3(panelX - 0.14, panelY - 0.01, -0.12)],
          [new THREE.Vector3(rearAxle.x, rearAxle.y, 0.10), new THREE.Vector3(panelX - 0.14, panelY - 0.01, 0.12)],
          [new THREE.Vector3(seatTop.x, seatTop.y - 0.06, -0.06), new THREE.Vector3(panelX + 0.18, panelY - 0.01, -0.12)],
          [new THREE.Vector3(seatTop.x, seatTop.y - 0.06, 0.06), new THREE.Vector3(panelX + 0.18, panelY - 0.01, 0.12)],
        ];

    for (const [bot, top] of strutAnchors) {
      g.add(tubeBetween(bot, top, 0.011, metalMat));
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), petgMat);
      clamp.position.copy(top);
      g.add(clamp);
    }

    // Boost MPPT controller box mounted beneath panel
    const mppt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.075), greenAccMat);
    mppt.position.set(panelX - 0.12, panelY - 0.04, 0);
    g.add(mppt);

    g.position.set(0, 0.28 * ex, 0);
    root.add(g);
    highlightRing(g, 'solar_panel');
  }

  return root;
}

export class CadAssemblyBuilder {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer | null = null;
  private controls!: OrbitControls;
  private assemblyGroup: THREE.Group | null = null;
  private animId = 0;

  private state: BuilderState = {
    vehicle: 'ebike_v1',
    installed: {
      frame: true,
      pedals_pas: true,
      hub_motor: true,
      battery: true,
      controller: true,
      display_brakes: true,
      pi_dashboard: false,
      solar_panel: true,
    },
    selectedStage: 'pedals_pas',
    exploded: false,
    motorId: 'hub_250w',
    batteryId: 'pack_48v',
    solarId: 'solar_110w',
    firmwareId: 'fw_eu_epac',
  };

  public mount(
    container: HTMLElement,
    onTestInSim: (cfg: AssemblySimConfig) => void,
    onInspectSinglePart: (partId: CadPartId) => void
  ): void {
    container.innerHTML = `
      <div class="asm-shell">
        <aside class="asm-sidebar">
          <div class="asm-head-row">
            <span class="section-kicker">BUILD ORDER · PEDALS → SOLAR</span>
            <div class="asm-step-btns">
              <button id="asm-btn-clear" class="btn-mini-link" title="Start from bare frame">Reset</button>
              <button id="asm-btn-next" class="btn-mini-coral">+ Add Next Piece</button>
              <button id="asm-btn-all" class="btn-mini-link">Build All</button>
            </div>
          </div>
          <div id="asm-stage-list" class="asm-stage-list"></div>
        </aside>

        <section class="asm-main">
          <div class="asm-toolbar">
            <div class="asm-chassis-pills" id="asm-chassis-pills">
              <button data-veh="ebike_v1" class="${this.state.vehicle === 'ebike_v1' ? 'active' : ''}">🚲 26" Commuter E-Bike</button>
              <button data-veh="david_solar_trike" class="${this.state.vehicle === 'david_solar_trike' ? 'active' : ''}">☀️ Solar Recumbent Trike</button>
            </div>
            <div class="asm-view-actions">
              <button id="asm-btn-explode" class="btn-secondary-outline">${this.state.exploded ? 'Collapse View' : 'Exploded View'}</button>
              <button id="asm-btn-export-stl" class="btn-secondary-outline">Export Assembly .STL</button>
            </div>
          </div>

          <div class="asm-viewport-wrap">
            <div id="asm-three-host" class="asm-three-host"></div>
            <div class="asm-viewport-hint">Drag to orbit · Scroll to zoom · Click any piece on the left to add, remove, or highlight</div>
          </div>

          <div class="asm-specs-grid">
            <label class="asm-spec-field">
              <span>Step 3 · Hub Motor</span>
              <select id="asm-sel-motor">${MOTOR_PRESETS.map((m) => `<option value="${m.id}">${m.name}</option>`).join('')}</select>
            </label>
            <label class="asm-spec-field">
              <span>Step 4 · Battery Pack</span>
              <select id="asm-sel-battery">${BATTERY_PRESETS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('')}</select>
            </label>
            <label class="asm-spec-field">
              <span>Step 5 · Firmware Profile</span>
              <select id="asm-sel-firmware">${FIRMWARE_PRESETS.map((f) => `<option value="${f.id}">${f.name}</option>`).join('')}</select>
            </label>
            <label class="asm-spec-field">
              <span>Step 8 · Solar Panel</span>
              <select id="asm-sel-solar">${SOLAR_PRESETS.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
            </label>
          </div>

          <div class="asm-footer-bar">
            <div id="asm-summary" class="asm-summary"></div>
            <div class="asm-footer-cta">
              <button id="asm-btn-inspect-part" class="btn-secondary-outline hidden">Inspect Selected .SCAD Part →</button>
              <button id="asm-btn-test-sim" class="btn-primary-coral">🧪 Test This Build in 3D Sim →</button>
            </div>
          </div>
        </section>
      </div>
    `;

    this.initThree(container.querySelector('#asm-three-host')!);
    this.bindEvents(container, onTestInSim, onInspectSinglePart);
    this.renderAll(container);
  }

  public unmount(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }

  private initThree(host: HTMLElement): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);

    const w = Math.max(320, host.clientWidth);
    const h = Math.max(300, host.clientHeight);
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 50);
    this.camera.position.set(1.55, 1.15, 1.85);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.innerHTML = '';
    host.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(-0.05, 0.58, 0);

    this.scene.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(3, 5, 4);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x38bdf8, 0.65);
    fill.position.set(-3, 2, -3);
    this.scene.add(fill);

    const grid = new THREE.GridHelper(4, 24, 0x38bdf8, 0x1e293b);
    this.scene.add(grid);

    const loop = () => {
      if (!this.renderer) return;
      this.animId = requestAnimationFrame(loop);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    loop();

    const ro = new ResizeObserver(() => {
      if (!this.renderer) return;
      const nw = Math.max(240, host.clientWidth);
      const nh = Math.max(240, host.clientHeight);
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    });
    ro.observe(host);
  }

  private bindEvents(
    root: HTMLElement,
    onTestInSim: (cfg: AssemblySimConfig) => void,
    onInspectSinglePart: (partId: CadPartId) => void
  ): void {
    root.querySelectorAll<HTMLButtonElement>('#asm-chassis-pills button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const veh = btn.dataset.veh as VehicleId;
        this.state.vehicle = veh;
        if (veh === 'david_solar_trike' && this.state.solarId === 'solar_110w') {
          this.state.solarId = 'solar_260w';
        }
        root.querySelectorAll('#asm-chassis-pills button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderAll(root);
      });
    });

    root.querySelector('#asm-btn-clear')?.addEventListener('click', () => {
      for (const s of ASSEMBLY_STAGES) {
        this.state.installed[s.id] = s.id === 'frame';
      }
      this.state.selectedStage = 'frame';
      this.renderAll(root);
    });

    root.querySelector('#asm-btn-next')?.addEventListener('click', () => {
      const next = ASSEMBLY_STAGES.find((s) => !this.state.installed[s.id]);
      if (next) {
        this.state.installed[next.id] = true;
        this.state.selectedStage = next.id;
        if (next.id === 'solar_panel' && this.state.solarId === 'solar_none') {
          this.state.solarId = this.state.vehicle === 'david_solar_trike' ? 'solar_260w' : 'solar_110w';
        }
        this.renderAll(root);
      }
    });

    root.querySelector('#asm-btn-all')?.addEventListener('click', () => {
      for (const s of ASSEMBLY_STAGES) this.state.installed[s.id] = true;
      if (this.state.solarId === 'solar_none') {
        this.state.solarId = this.state.vehicle === 'david_solar_trike' ? 'solar_260w' : 'solar_110w';
      }
      this.state.selectedStage = 'solar_panel';
      this.renderAll(root);
    });

    root.querySelector('#asm-btn-explode')?.addEventListener('click', () => {
      this.state.exploded = !this.state.exploded;
      const btn = root.querySelector('#asm-btn-explode')!;
      btn.textContent = this.state.exploded ? 'Collapse View' : 'Exploded View';
      this.rebuildMesh();
    });

    root.querySelector('#asm-btn-export-stl')?.addEventListener('click', () => {
      if (!this.assemblyGroup) return;
      const exporter = new STLExporter();
      const stl = exporter.parse(this.assemblyGroup, { binary: false });
      const blob = new Blob([typeof stl === 'string' ? stl : ''], { type: 'model/stl' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.state.vehicle}-assembly.stl`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    const syncSelect = (selId: string, onChange: (val: string) => void) => {
      root.querySelector<HTMLSelectElement>(selId)?.addEventListener('change', (e) => {
        onChange((e.target as HTMLSelectElement).value);
        this.renderAll(root);
      });
    };

    syncSelect('#asm-sel-motor', (v) => {
      this.state.motorId = v;
      this.state.installed.hub_motor = true;
      this.state.selectedStage = 'hub_motor';
    });
    syncSelect('#asm-sel-battery', (v) => {
      this.state.batteryId = v;
      this.state.installed.battery = true;
      this.state.selectedStage = 'battery';
    });
    syncSelect('#asm-sel-firmware', (v) => {
      this.state.firmwareId = v;
      this.state.installed.controller = true;
      this.state.selectedStage = 'controller';
    });
    syncSelect('#asm-sel-solar', (v) => {
      this.state.solarId = v;
      this.state.installed.solar_panel = v !== 'solar_none';
      this.state.selectedStage = 'solar_panel';
    });

    root.querySelector('#asm-btn-inspect-part')?.addEventListener('click', () => {
      const stage = ASSEMBLY_STAGES.find((s) => s.id === this.state.selectedStage);
      if (stage?.cadPartId) onInspectSinglePart(stage.cadPartId);
    });

    root.querySelector('#asm-btn-test-sim')?.addEventListener('click', () => {
      const effectiveSolar = this.state.installed.solar_panel ? this.state.solarId : 'solar_none';
      onTestInSim({
        vehicle: this.state.vehicle,
        motorId: this.state.motorId,
        batteryId: this.state.batteryId,
        solarId: effectiveSolar,
        firmwareId: this.state.firmwareId,
      });
    });
  }

  private renderAll(root: HTMLElement): void {
    const list = root.querySelector('#asm-stage-list')!;
    list.innerHTML = ASSEMBLY_STAGES.map((stage) => {
      const on = this.state.installed[stage.id];
      const active = this.state.selectedStage === stage.id;
      return `
        <div class="asm-stage-item ${active ? 'active' : ''} ${on ? 'installed' : ''}" data-stage="${stage.id}">
          <label class="asm-check-wrap">
            <input type="checkbox" data-toggle="${stage.id}" ${on ? 'checked' : ''} ${stage.id === 'frame' ? 'disabled' : ''} />
            <span class="asm-step-num">${stage.step}</span>
          </label>
          <div class="asm-stage-body">
            <strong>${stage.title}</strong>
            <span>${stage.shortNote}</span>
          </div>
          ${stage.cadPartId ? `<span class="asm-scad-pill">.scad</span>` : ''}
        </div>
      `;
    }).join('');

    list.querySelectorAll<HTMLElement>('.asm-stage-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).tagName === 'INPUT') return;
        this.state.selectedStage = row.dataset.stage as AssemblyStageId;
        this.renderAll(root);
      });
    });

    list.querySelectorAll<HTMLInputElement>('input[data-toggle]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.toggle as AssemblyStageId;
        this.state.installed[id] = cb.checked;
        this.state.selectedStage = id;
        if (id === 'solar_panel' && cb.checked && this.state.solarId === 'solar_none') {
          this.state.solarId = this.state.vehicle === 'david_solar_trike' ? 'solar_260w' : 'solar_110w';
        }
        this.renderAll(root);
      });
    });

    // Sync dropdowns
    (root.querySelector('#asm-sel-motor') as HTMLSelectElement).value = this.state.motorId;
    (root.querySelector('#asm-sel-battery') as HTMLSelectElement).value = this.state.batteryId;
    (root.querySelector('#asm-sel-firmware') as HTMLSelectElement).value = this.state.firmwareId;
    (root.querySelector('#asm-sel-solar') as HTMLSelectElement).value = this.state.installed.solar_panel
      ? this.state.solarId
      : 'solar_none';

    // Inspect single .scad button
    const curStage = ASSEMBLY_STAGES.find((s) => s.id === this.state.selectedStage);
    const inspectBtn = root.querySelector('#asm-btn-inspect-part')!;
    if (curStage?.cadPartId) {
      inspectBtn.classList.remove('hidden');
      inspectBtn.textContent = `Edit ${curStage.cadPartId}.scad →`;
    } else {
      inspectBtn.classList.add('hidden');
    }

    // Build summary
    const installedCount = ASSEMBLY_STAGES.filter((s) => this.state.installed[s.id]).length;
    const totalMass = ASSEMBLY_STAGES.reduce((acc, s) => acc + (this.state.installed[s.id] ? s.massKg : 0), 0);
    const motor = MOTOR_PRESETS.find((m) => m.id === this.state.motorId) ?? MOTOR_PRESETS[0];
    const bat = BATTERY_PRESETS.find((b) => b.id === this.state.batteryId) ?? BATTERY_PRESETS[1];
    const solar =
      this.state.installed.solar_panel
        ? (SOLAR_PRESETS.find((s) => s.id === this.state.solarId) ?? SOLAR_PRESETS[0])
        : SOLAR_PRESETS[0];
    const missingCore = ASSEMBLY_STAGES.filter((s) => s.required && !this.state.installed[s.id]);

    root.querySelector('#asm-summary')!.innerHTML = `
      <strong>${installedCount} / ${ASSEMBLY_STAGES.length} pieces assembled</strong> ·
      Est. mass <code>${totalMass.toFixed(1)} kg</code> ·
      ${motor.shortLabel} · ${bat.shortLabel} · ${solar.shortLabel}
      ${
        missingCore.length > 0
          ? `<span class="asm-warn"> · Missing core: ${missingCore.map((m) => m.title.split(' ')[0]).join(', ')}</span>`
          : `<span class="asm-ready"> · Ready to test in 3D Sim!</span>`
      }
    `;

    this.rebuildMesh();
  }

  private rebuildMesh(): void {
    if (this.assemblyGroup) {
      this.scene.remove(this.assemblyGroup);
    }
    this.assemblyGroup = buildAssemblySceneGroup(this.state);
    this.scene.add(this.assemblyGroup);
  }
}

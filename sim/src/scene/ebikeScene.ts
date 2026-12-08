// SPDX-License-Identifier: MIT
// High-detail Three.js Z-up renderer synced 1:1 to MuJoCo rigid bodies & contact forces
// for BOTH:
//   1) Open E-Bike Kit v1 (26" upright conversion bike)
//   2) David Ligouy's Solar Recumbent Tadpole Trike (Bank on the Climate — Red Solo & Silver "Ibn Battuta" liveries)

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TRACK_FEATURES, WHEEL_RADIUS_M } from '../sim/ebikeModel';
import type { VehicleId } from '../sim/mujocoEngine';
import { TRIKE_FRONT_WHEEL_R, TRIKE_REAR_WHEEL_R } from '../sim/solarTrikeModel';

export type CameraMode = 'hero' | 'chase' | 'drivetrain' | 'cockpit';
export type TrikeLivery = 'solo_red' | 'ibn_battuta_silver';

export interface BodyPose {
  pos: [number, number, number];
  quat: [number, number, number, number]; // MuJoCo [w, x, y, z]
}

export interface VisualTelemetry {
  vehicle: VehicleId;
  livery: TrikeLivery;
  soc: number;
  motorCurrent: number;
  tempFet: number;
  brake: boolean;
  solarActive: boolean;
  solarPowerW: number;
  pasPulse: boolean;
  showColliders: boolean;
  contacts: Array<{ pos: [number, number, number]; normalForce: number }>;
}

function makeTube(
  p1: [number, number, number],
  p2: [number, number, number],
  radius: number,
  mat: THREE.Material
): THREE.Mesh {
  const a = new THREE.Vector3(...p1);
  const b = new THREE.Vector3(...p2);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 14);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createSolarPanelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f2759';
  ctx.fillRect(0, 0, 512, 256);

  // Monocrystalline PV cell grid (12 x 6 cells with chamfered corners & silver busbars)
  const cols = 12;
  const rows = 6;
  const cw = 512 / cols;
  const ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw + 2;
      const y = r * ch + 2;
      ctx.fillStyle = (r + col) % 2 === 0 ? '#122f6b' : '#16387d';
      ctx.fillRect(x, y, cw - 4, ch - 4);
      // Silver busbars
      ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.fillRect(x, y + (ch - 4) * 0.33, cw - 4, 1.2);
      ctx.fillRect(x, y + (ch - 4) * 0.67, cw - 4, 1.2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  return tex;
}

export class EbikeScene {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;

  private ebikeRoot = new THREE.Group();
  private trikeRoot = new THREE.Group();
  private ebikeBodyGroups = new Map<string, THREE.Group>();
  private trikeBodyGroups = new Map<string, THREE.Group>();

  private colliderGroup = new THREE.Group();
  private ebikeColliders = new Map<string, THREE.Object3D>();
  private trikeColliders = new Map<string, THREE.Object3D>();
  private contactArrows: THREE.ArrowHelper[] = [];

  // Dynamic glowing materials & livery refs
  private socBarMat!: THREE.MeshStandardMaterial;
  private hubGlowMat!: THREE.MeshStandardMaterial;
  private vescGlowMat!: THREE.MeshStandardMaterial;
  private pasLedMat!: THREE.MeshStandardMaterial;
  private solarPanelMat!: THREE.MeshStandardMaterial;
  private trikeFrameMat!: THREE.MeshStandardMaterial;
  private trikeAccentArch!: THREE.Mesh;
  private trikeBlueTarp!: THREE.Mesh;
  private ebikeSolarGroup!: THREE.Group;
  private brakeLeverL!: THREE.Mesh;
  private brakeLeverR!: THREE.Mesh;

  private sunLight!: THREE.DirectionalLight;
  public cameraMode: CameraMode = 'hero';
  private lastChassisPos = new THREE.Vector3(0, 0, WHEEL_RADIUS_M);
  private activeVehicle: VehicleId = 'david_solar_trike';
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);
    this.scene.fog = new THREE.FogExp2(0x0b1220, 0.0075);

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.04, 450);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(2.1, -2.6, 1.55);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 0.5;
    this.controls.maxDistance = 20;
    this.controls.target.set(0.1, 0, 0.65);

    this.setupLighting();
    this.buildEnvironment();
    this.initSharedMaterials();
    this.buildEbikeMeshes();
    this.buildSolarTrikeMeshes();
    this.buildColliderOverlays();

    this.scene.add(this.ebikeRoot);
    this.scene.add(this.trikeRoot);
    this.setVehicleVisibility('david_solar_trike');

    window.addEventListener('resize', () => this.resize());
  }

  public resize(): void {
    const w = Math.max(300, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xcbe8ff, 0x1e293b, 0.95);
    hemi.position.set(0, 0, 40);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5e4, 2.2);
    sun.position.set(22, -26, 36);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 140;
    const d = 22;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-14, 18, 12);
    this.scene.add(rimLight);

    this.sunLight = sun;
  }

  private initSharedMaterials(): void {
    this.socBarMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.4,
    });
    this.hubGlowMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.35,
      metalness: 0.4,
      roughness: 0.3,
    });
    this.vescGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.45,
      metalness: 0.1,
      emissive: 0x000000,
    });
    this.pasLedMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 0.2,
    });
    this.solarPanelMat = new THREE.MeshStandardMaterial({
      map: createSolarPanelTexture(),
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.22,
      metalness: 0.55,
      roughness: 0.18,
    });
    this.trikeFrameMat = new THREE.MeshStandardMaterial({
      color: 0xc82333,
      metalness: 0.55,
      roughness: 0.28,
    });
  }

  private buildEnvironment(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    const groundTex = new THREE.CanvasTexture(canvas);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(140, 140);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 800),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.9, metalness: 0.05 })
    );
    ground.receiveShadow = true;
    this.scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e2633, roughness: 0.88 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(520, 6.4), roadMat);
    road.position.set(220, 0, 0.003);
    road.receiveShadow = true;
    this.scene.add(road);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    for (const y of [-3.1, 3.1]) {
      const edge = new THREE.Mesh(new THREE.PlaneGeometry(520, 0.09), lineMat);
      edge.position.set(220, y, 0.006);
      this.scene.add(edge);
    }
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.55 });
    for (let x = -20; x < 440; x += 6) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.08), dashMat);
      dash.position.set(x, 0, 0.006);
      this.scene.add(dash);
    }

    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    const signGlow = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    for (let x = 0; x <= 300; x += 25) {
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8), postMat);
        post.rotation.x = Math.PI / 2;
        post.position.set(x, side * 3.7, 0.65);
        post.castShadow = true;
        this.scene.add(post);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), signGlow);
        cap.position.set(x, side * 3.7, 1.35);
        this.scene.add(cap);
      }
    }

    for (const f of TRACK_FEATURES) {
      const color = f.kind === 'bump' ? 0xf59e0b : f.kind === 'ramp' ? 0x334155 : 0x273449;
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: f.kind === 'bump' ? 0.6 : 0.82,
        metalness: 0.12,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(f.hx * 2, f.hy * 2, f.hz * 2), mat);
      mesh.position.set(f.x, f.y, f.z);
      mesh.rotation.y = f.pitchRad;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      if (f.kind !== 'bump') {
        const railMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 });
        for (const sy of [-f.hy + 0.08, f.hy - 0.08]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(f.hx * 2, 0.06, 0.06), railMat);
          rail.position.set(0, sy, f.hz + 0.03);
          mesh.add(rail);
        }
      }
    }
  }

  private buildWheelMesh(
    group: THREE.Group,
    radius: number,
    tubeR: number,
    rubberMat: THREE.Material,
    alloyMat: THREE.Material,
    isHubMotor: boolean
  ): void {
    const majorR = radius - tubeR;
    const tire = new THREE.Mesh(new THREE.TorusGeometry(majorR, tubeR, 18, 44), rubberMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    group.add(tire);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(majorR - tubeR * 0.9, 0.011, 10, 44), alloyMat);
    rim.rotation.x = Math.PI / 2;
    group.add(rim);

    const innerR = isHubMotor ? 0.085 : 0.026;
    const spokeLen = Math.max(0.08, majorR - innerR);
    const spokeMid = (majorR + innerR) * 0.5;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, spokeLen, 5), alloyMat);
      spoke.position.set(Math.cos(ang) * spokeMid, (i % 2 === 0 ? 1 : -1) * 0.014, Math.sin(ang) * spokeMid);
      spoke.rotation.z = ang - Math.PI / 2;
      group.add(spoke);
    }

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.003, 24), alloyMat);
    rotor.position.set(0, 0.044, 0);
    group.add(rotor);

    if (isHubMotor) {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.082, 28), alloyMat);
      hub.castShadow = true;
      group.add(hub);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.089, 0.006, 10, 32), this.hubGlowMat);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    } else {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.085, 16), alloyMat);
      group.add(hub);
    }
  }

  private buildCranksetMesh(group: THREE.Group, alloyMat: THREE.Material, rubberMat: THREE.Material, accentMat: THREE.Material): void {
    const chainring = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.006, 28), alloyMat);
    chainring.position.set(0, -0.048, 0);
    group.add(chainring);

    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.17), alloyMat);
    armL.position.set(0, 0.068, 0.085);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.17), alloyMat);
    armR.position.set(0, -0.068, -0.085);
    const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.095, 0.018), rubberMat);
    pedalL.position.set(0, 0.12, 0.168);
    const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.095, 0.018), rubberMat);
    pedalR.position.set(0, -0.12, -0.168);
    group.add(armL, armR, pedalL, pedalR);

    // 8-Magnet PAS Disc
    const pasDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.005, 24), accentMat);
    pasDisc.position.set(0, 0.046, 0);
    group.add(pasDisc);
    const magMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      metalness: 0.9,
      roughness: 0.2,
    });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.007, 10), magMat);
      mag.position.set(Math.cos(ang) * 0.034, 0.047, Math.sin(ang) * 0.034);
      group.add(mag);
    }
  }

  private buildEbikeMeshes(): void {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.28 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 });
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92, metalness: 0.04 });

    const chassis = new THREE.Group();
    this.ebikeRoot.add(chassis);
    this.ebikeBodyGroups.set('ebike_chassis', chassis);

    chassis.add(makeTube([-0.04, 0, -0.02], [0.45, 0, 0.37], 0.022, frameMat));
    chassis.add(makeTube([-0.19, 0, 0.47], [0.415, 0, 0.49], 0.018, frameMat));
    chassis.add(makeTube([-0.04, 0, -0.02], [-0.21, 0, 0.56], 0.018, frameMat));
    chassis.add(makeTube([0.46, 0, 0.35], [0.41, 0, 0.51], 0.024, frameMat));
    chassis.add(makeTube([-0.04, 0.035, -0.02], [-0.48, 0.065, 0], 0.011, frameMat));
    chassis.add(makeTube([-0.04, -0.035, -0.02], [-0.48, -0.065, 0], 0.011, frameMat));
    chassis.add(makeTube([-0.19, 0.025, 0.46], [-0.48, 0.065, 0], 0.009, frameMat));
    chassis.add(makeTube([-0.19, -0.025, 0.46], [-0.48, -0.065, 0], 0.009, frameMat));
    chassis.add(makeTube([-0.20, 0, 0.53], [-0.23, 0, 0.65], 0.014, alloyMat));

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.045), rubberMat);
    saddle.position.set(-0.22, 0, 0.665);
    saddle.castShadow = true;
    chassis.add(saddle);

    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 16), alloyMat);
    bb.position.set(-0.04, 0, -0.02);
    chassis.add(bb);

    // 13S Battery Pack
    const batGroup = new THREE.Group();
    batGroup.position.set(0.19, 0, 0.225);
    batGroup.rotation.y = -0.67;
    const batCase = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.09, 0.105), accentMat);
    batCase.castShadow = true;
    batGroup.add(batCase);
    const socStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.094, 0.012), this.socBarMat);
    socStrip.position.set(0, 0, 0.028);
    batGroup.add(socStrip);
    chassis.add(batGroup);

    // VESC box
    const vescBox = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.056, 0.032), this.vescGlowMat);
    vescBox.position.set(0.14, 0, 0.44);
    vescBox.castShadow = true;
    chassis.add(vescBox);
    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.048, 0.01), alloyMat);
    heatsink.position.set(0.14, 0, 0.42);
    chassis.add(heatsink);

    // PAS bracket + pulse LED
    const pasBracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.045), this.vescGlowMat);
    pasBracket.position.set(-0.04, 0.055, 0.015);
    chassis.add(pasBracket);
    const pasLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), this.pasLedMat);
    pasLed.position.set(-0.04, 0.064, 0.002);
    chassis.add(pasLed);

    // Optional rear solar rack on upright bike
    this.ebikeSolarGroup = new THREE.Group();
    this.ebikeSolarGroup.add(
      makeTube([-0.48, 0.065, 0], [-0.52, 0.065, 0.44], 0.008, alloyMat),
      makeTube([-0.48, -0.065, 0], [-0.52, -0.065, 0.44], 0.008, alloyMat)
    );
    const rackPanel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.016), this.solarPanelMat);
    rackPanel.position.set(-0.58, 0, 0.465);
    this.ebikeSolarGroup.add(rackPanel);
    this.ebikeSolarGroup.visible = false;
    chassis.add(this.ebikeSolarGroup);

    const rearWheel = new THREE.Group();
    this.ebikeRoot.add(rearWheel);
    this.ebikeBodyGroups.set('rear_wheel', rearWheel);
    this.buildWheelMesh(rearWheel, WHEEL_RADIUS_M, 0.031, rubberMat, alloyMat, true);

    const crank = new THREE.Group();
    this.ebikeRoot.add(crank);
    this.ebikeBodyGroups.set('crankset', crank);
    this.buildCranksetMesh(crank, alloyMat, rubberMat, accentMat);

    const fork = new THREE.Group();
    this.ebikeRoot.add(fork);
    this.ebikeBodyGroups.set('front_fork', fork);
    fork.add(makeTube([0.02, 0.045, -0.08], [0.165, 0.052, -0.43], 0.015, frameMat));
    fork.add(makeTube([0.02, -0.045, -0.08], [0.165, -0.052, -0.43], 0.015, frameMat));
    fork.add(makeTube([0.02, -0.05, -0.08], [0.02, 0.05, -0.08], 0.018, alloyMat));
    fork.add(makeTube([-0.02, 0, 0.07], [-0.01, 0, 0.165], 0.016, alloyMat));
    fork.add(makeTube([-0.01, -0.32, 0.165], [-0.01, 0.32, 0.165], 0.012, accentMat));
    fork.add(makeTube([-0.01, -0.32, 0.165], [-0.01, -0.20, 0.165], 0.016, rubberMat));
    fork.add(makeTube([-0.01, 0.20, 0.165], [-0.01, 0.32, 0.165], 0.016, rubberMat));

    const leverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
    this.brakeLeverL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.012), leverMat);
    this.brakeLeverL.position.set(0.035, 0.20, 0.158);
    this.brakeLeverR = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.012), leverMat);
    this.brakeLeverR.position.set(0.035, -0.20, 0.158);
    fork.add(this.brakeLeverL, this.brakeLeverR);

    const oledTray = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.042, 0.012), this.vescGlowMat);
    oledTray.position.set(0.022, 0, 0.195);
    oledTray.rotation.y = 0.35;
    fork.add(oledTray);
    const oledGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.036, 0.026),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff })
    );
    oledGlass.position.set(0.024, 0, 0.202);
    oledGlass.rotation.y = 0.35;
    fork.add(oledGlass);

    const frontWheel = new THREE.Group();
    this.ebikeRoot.add(frontWheel);
    this.ebikeBodyGroups.set('front_wheel', frontWheel);
    this.buildWheelMesh(frontWheel, WHEEL_RADIUS_M, 0.031, rubberMat, alloyMat, false);
  }

  private buildSolarTrikeMeshes(): void {
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, metalness: 0.85, roughness: 0.22 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.35, roughness: 0.55 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92, metalness: 0.04 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.35, roughness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5, metalness: 0.1 });
    const bagRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 });
    const bagBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 });
    const padOliveMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });

    // 1. TRIKE CHASSIS (David Ligouy's Tadpole Recumbent + Overhead Solar Canopy)
    const chassis = new THREE.Group();
    this.trikeRoot.add(chassis);
    this.trikeBodyGroups.set('trike_chassis', chassis);

    // Main central boom & rear triangle (signature red frame in solo mode, silver in Ibn Battuta mode)
    chassis.add(makeTube([-0.42, 0, -0.04], [0.46, 0, -0.05], 0.026, this.trikeFrameMat)); // under-seat spine
    chassis.add(makeTube([0.46, 0, -0.05], [0.88, 0, 0.08], 0.024, this.trikeFrameMat)); // forward pedal boom
    chassis.add(makeTube([0.46, -0.39, -0.075], [0.46, 0.39, -0.075], 0.022, this.trikeFrameMat)); // front crossbar
    // Rear stays to 26" hub motor axle
    chassis.add(makeTube([-0.42, 0.03, -0.04], [-0.78, 0.068, 0], 0.015, this.trikeFrameMat));
    chassis.add(makeTube([-0.42, -0.03, -0.04], [-0.78, -0.068, 0], 0.015, this.trikeFrameMat));
    chassis.add(makeTube([-0.26, 0.04, 0.24], [-0.78, 0.068, 0], 0.012, this.trikeFrameMat));
    chassis.add(makeTube([-0.26, -0.04, 0.24], [-0.78, -0.068, 0], 0.012, this.trikeFrameMat));

    // Signature yellow arch/brace near the seat/crossbar (from David's solo world-tour trike)
    this.trikeAccentArch = makeTube([0.22, -0.22, 0.02], [0.22, 0.22, 0.02], 0.016, yellowMat);
    chassis.add(this.trikeAccentArch);
    chassis.add(makeTube([0.22, 0.22, 0.02], [0.42, 0.28, -0.06], 0.013, yellowMat));
    chassis.add(makeTube([0.22, -0.22, 0.02], [0.42, -0.28, -0.06], 0.013, yellowMat));

    // Reclined Recumbent Mesh Seat + Headrest
    const seatPan = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.045), accentMat);
    seatPan.position.set(0.05, 0, 0.07);
    seatPan.rotation.y = -0.18;
    seatPan.castShadow = true;
    chassis.add(seatPan);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.35, 0.045), accentMat);
    seatBack.position.set(-0.26, 0, 0.33);
    seatBack.rotation.y = -0.78;
    seatBack.castShadow = true;
    chassis.add(seatBack);
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.055), rubberMat);
    headrest.position.set(-0.46, 0, 0.56);
    headrest.rotation.y = -0.65;
    chassis.add(headrest);

    // Under-seat Steering Handles + 1.3" OLED Display Mount
    chassis.add(makeTube([0.16, 0.26, -0.02], [0.16, 0.31, 0.20], 0.012, accentMat));
    chassis.add(makeTube([0.16, -0.26, -0.02], [0.16, -0.31, 0.20], 0.012, accentMat));
    const trikeOled = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.042, 0.014), this.vescGlowMat);
    trikeOled.position.set(0.24, -0.28, 0.22);
    trikeOled.rotation.y = 0.45;
    chassis.add(trikeOled);

    // 13S Li-ion Pack + VESC Box + Boost MPPT mounted low under recumbent seat (optimal low CG!)
    const batCase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.10), accentMat);
    batCase.position.set(-0.18, 0, 0.06);
    batCase.castShadow = true;
    chassis.add(batCase);
    const socStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.115, 0.014), this.socBarMat);
    socStrip.position.set(-0.18, 0, 0.08);
    chassis.add(socStrip);

    const vescBox = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.056, 0.032), this.vescGlowMat);
    vescBox.position.set(-0.44, 0, 0.14);
    chassis.add(vescBox);

    // PAS sensor bracket & pulse LED at forward boom
    const pasBracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.045), this.vescGlowMat);
    pasBracket.position.set(0.86, 0.055, 0.11);
    chassis.add(pasBracket);
    const pasLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), this.pasLedMat);
    pasLed.position.set(0.86, 0.066, 0.095);
    chassis.add(pasLed);

    // FOUR TALL ALUMINUM CANOPY STRUTS + SOLAR CANOPY CLAMPS (cad/solar_canopy_clamp.scad)
    const strutCoords: Array<[[number, number, number], [number, number, number]]> = [
      [[0.44, 0.34, -0.06], [0.64, 0.40, 1.16]],
      [[0.44, -0.34, -0.06], [0.64, -0.40, 1.16]],
      [[-0.68, 0.09, 0.18], [-0.66, 0.40, 1.16]],
      [[-0.68, -0.09, 0.18], [-0.66, -0.40, 1.16]],
    ];
    for (const [p1, p2] of strutCoords) {
      chassis.add(makeTube(p1, p2, 0.012, alloyMat));
      // Orange PETG/ASA canopy clamp collar at each strut top!
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12), this.vescGlowMat);
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(p2[0], p2[1], p2[2] - 0.02);
      chassis.add(clamp);
    }

    // LARGE OVERHEAD RIGID-FRAMED SOLAR CANOPY ROOF (1.72 m x 0.96 m, ~260W)
    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(0.0, 0, 1.18);
    // Silver aluminum perimeter frame + white underside backing
    const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.98, 0.028), alloyMat);
    canopyFrame.castShadow = true;
    canopyGroup.add(canopyFrame);
    const canopyUnder = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.94), whiteMat);
    canopyUnder.rotation.x = Math.PI;
    canopyUnder.position.z = -0.015;
    canopyGroup.add(canopyUnder);
    // Top monocrystalline PV cell glass surface
    const canopyTop = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.92), this.solarPanelMat);
    canopyTop.position.z = 0.016;
    canopyGroup.add(canopyTop);
    // Exposed underside DC junction box & red/black wiring (seen in David's Mumbai photos!)
    const jBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.03), accentMat);
    jBox.position.set(-0.48, 0, -0.03);
    canopyGroup.add(jBox);
    // White front signage strip & rear yellow/red reflective safety bar
    const frontStrip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.92, 0.045), whiteMat);
    frontStrip.position.set(0.87, 0, 0.0);
    canopyGroup.add(frontStrip);
    const rearReflect = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.88, 0.032), yellowMat);
    rearReflect.position.set(-0.87, 0, -0.005);
    canopyGroup.add(rearReflect);
    // Rolled blue waterproof tarp tied along canopy side edge (characteristic of David's "Ibn Battuta" trike!)
    this.trikeBlueTarp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.48, 12), bagBlueMat);
    this.trikeBlueTarp.rotation.z = Math.PI / 2;
    this.trikeBlueTarp.position.set(-0.04, 0.51, 0.01);
    canopyGroup.add(this.trikeBlueTarp);
    chassis.add(canopyGroup);

    // Touring Gear: Red/Black front boom panniers, rolled sleeping pad & rear touring bags
    const pannierL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.24), bagRedMat);
    pannierL.position.set(0.56, 0.14, 0.04);
    pannierL.castShadow = true;
    const pannierR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.24), bagRedMat);
    pannierR.position.set(0.56, -0.14, 0.04);
    pannierR.castShadow = true;
    const sleepPad = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 14), padOliveMat);
    sleepPad.position.set(-0.48, 0, 0.34);
    sleepPad.castShadow = true;
    const rearBag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), bagBlueMat);
    rearBag.position.set(-0.62, 0, 0.52);
    rearBag.castShadow = true;
    const dryBag = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 12), yellowMat);
    dryBag.rotation.z = Math.PI / 2;
    dryBag.position.set(-0.62, 0, 0.70);
    chassis.add(pannierL, pannierR, sleepPad, rearBag, dryBag);

    // 2. REAR 26" HUB MOTOR WHEEL
    const rearWheel = new THREE.Group();
    this.trikeRoot.add(rearWheel);
    this.trikeBodyGroups.set('rear_wheel', rearWheel);
    this.buildWheelMesh(rearWheel, TRIKE_REAR_WHEEL_R, 0.031, rubberMat, alloyMat, true);

    // 3. FORWARD CRANKSET + 8-MAGNET PAS DISC
    const crank = new THREE.Group();
    this.trikeRoot.add(crank);
    this.trikeBodyGroups.set('crankset', crank);
    this.buildCranksetMesh(crank, alloyMat, rubberMat, accentMat);

    // 4. FRONT-LEFT & FRONT-RIGHT KINGPINS + 20" WHEELS
    for (const side of ['l', 'r'] as const) {
      const knuckle = new THREE.Group();
      this.trikeRoot.add(knuckle);
      this.trikeBodyGroups.set(`front_knuckle_${side}`, knuckle);
      const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 12), alloyMat);
      kp.rotation.x = Math.PI / 2;
      knuckle.add(kp);

      const fw = new THREE.Group();
      this.trikeRoot.add(fw);
      this.trikeBodyGroups.set(`front_wheel_${side}`, fw);
      this.buildWheelMesh(fw, TRIKE_FRONT_WHEEL_R, 0.026, rubberMat, alloyMat, false);
    }
  }

  private buildColliderOverlays(): void {
    this.colliderGroup.visible = false;
    this.scene.add(this.colliderGroup);

    const colMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    // E-bike colliders (2 wheels)
    for (const name of ['rear_wheel', 'front_wheel']) {
      const geo = new THREE.SphereGeometry(1, 20, 14);
      geo.scale(WHEEL_RADIUS_M, 0.034, WHEEL_RADIUS_M);
      const mesh = new THREE.Mesh(geo, colMat);
      this.colliderGroup.add(mesh);
      this.ebikeColliders.set(name, mesh);
    }

    // Trike colliders (1 rear 26" + 2 front 20" wheels)
    const trikeSpecs: Array<[string, number, number]> = [
      ['rear_wheel', TRIKE_REAR_WHEEL_R, 0.034],
      ['front_wheel_l', TRIKE_FRONT_WHEEL_R, 0.028],
      ['front_wheel_r', TRIKE_FRONT_WHEEL_R, 0.028],
    ];
    for (const [name, r, w] of trikeSpecs) {
      const geo = new THREE.SphereGeometry(1, 20, 14);
      geo.scale(r, w, r);
      const mesh = new THREE.Mesh(geo, colMat);
      this.colliderGroup.add(mesh);
      this.trikeColliders.set(name, mesh);
    }

    for (let i = 0; i < 6; i++) {
      const arrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 0, 0),
        0.5,
        0xfbbf24,
        0.12,
        0.07
      );
      arrow.visible = false;
      this.colliderGroup.add(arrow);
      this.contactArrows.push(arrow);
    }
  }

  public setVehicleVisibility(vehicle: VehicleId): void {
    this.activeVehicle = vehicle;
    this.ebikeRoot.visible = vehicle === 'ebike_v1';
    this.trikeRoot.visible = vehicle === 'david_solar_trike';
    for (const m of this.ebikeColliders.values()) m.visible = vehicle === 'ebike_v1';
    for (const m of this.trikeColliders.values()) m.visible = vehicle === 'david_solar_trike';
  }

  public sync(poses: Record<string, BodyPose>, vis: VisualTelemetry): void {
    if (vis.vehicle !== this.activeVehicle) {
      this.setVehicleVisibility(vis.vehicle);
    }

    const activeMap = vis.vehicle === 'david_solar_trike' ? this.trikeBodyGroups : this.ebikeBodyGroups;
    const activeCols = vis.vehicle === 'david_solar_trike' ? this.trikeColliders : this.ebikeColliders;

    for (const [name, pose] of Object.entries(poses)) {
      const group = activeMap.get(name);
      if (group) {
        group.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
        group.quaternion.set(pose.quat[1], pose.quat[2], pose.quat[3], pose.quat[0]);
      }
      const col = activeCols.get(name);
      if (col) {
        col.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
        col.quaternion.set(pose.quat[1], pose.quat[2], pose.quat[3], pose.quat[0]);
      }
    }

    // David's Solar Trike livery switcher (Solo Red/Yellow vs Silver "Ibn Battuta")
    if (vis.vehicle === 'david_solar_trike') {
      if (vis.livery === 'ibn_battuta_silver') {
        this.trikeFrameMat.color.setHex(0xcbd5e1);
        this.trikeFrameMat.metalness = 0.82;
        this.trikeBlueTarp.visible = true;
      } else {
        this.trikeFrameMat.color.setHex(0xc82333);
        this.trikeFrameMat.metalness = 0.5;
        this.trikeBlueTarp.visible = false;
      }
    }

    // Dynamic telemetry glow
    const socColor = vis.soc > 0.45 ? 0x22d3ee : vis.soc > 0.2 ? 0xfbbf24 : 0xf87171;
    this.socBarMat.color.setHex(socColor);
    this.socBarMat.emissive.setHex(socColor);

    const motorRatio = Math.min(1, vis.motorCurrent / 6.0);
    this.hubGlowMat.emissiveIntensity = 0.2 + motorRatio * 2.2;
    this.hubGlowMat.emissive.setHex(vis.brake ? 0xf87171 : motorRatio > 0.75 ? 0xf97316 : 0x22d3ee);

    const hotRatio = Math.max(0, Math.min(1, (vis.tempFet - 50) / 35));
    this.vescGlowMat.emissive.setRGB(hotRatio * 0.9, hotRatio * 0.12, 0);
    this.pasLedMat.emissiveIntensity = vis.pasPulse ? 2.5 : 0.15;

    // Solar panel irradiance shimmer
    this.solarPanelMat.emissiveIntensity = 0.1 + Math.min(0.65, vis.solarPowerW / 380);
    this.ebikeSolarGroup.visible = vis.solarActive;

    const leverOffset = vis.brake ? -0.018 : 0;
    this.brakeLeverL.position.x = 0.035 + leverOffset;
    this.brakeLeverR.position.x = 0.035 + leverOffset;

    this.colliderGroup.visible = vis.showColliders;
    for (let i = 0; i < this.contactArrows.length; i++) {
      const arrow = this.contactArrows[i];
      const c = vis.contacts[i];
      if (vis.showColliders && c && c.normalForce > 1) {
        arrow.visible = true;
        arrow.position.set(c.pos[0], c.pos[1], c.pos[2]);
        arrow.setLength(Math.min(1.4, 0.15 + c.normalForce / 750), 0.11, 0.06);
      } else {
        arrow.visible = false;
      }
    }

    const chassisKey = vis.vehicle === 'david_solar_trike' ? 'trike_chassis' : 'ebike_chassis';
    const chassis = poses[chassisKey];
    if (chassis) {
      const newPos = new THREE.Vector3(chassis.pos[0], chassis.pos[1], chassis.pos[2]);
      const delta = new THREE.Vector3().subVectors(newPos, this.lastChassisPos);
      const q = new THREE.Quaternion(chassis.quat[1], chassis.quat[2], chassis.quat[3], chassis.quat[0]);
      const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
      const left = new THREE.Vector3(0, 1, 0).applyQuaternion(q);

      this.sunLight.position.set(newPos.x + 18, newPos.y - 22, newPos.z + 32);
      this.sunLight.target.position.copy(newPos);
      this.sunLight.target.updateMatrixWorld();

      if (this.cameraMode === 'hero') {
        this.camera.position.add(delta);
        this.controls.target.add(delta);
        this.controls.update();
      } else if (this.cameraMode === 'chase') {
        const dist = vis.vehicle === 'david_solar_trike' ? -3.8 : -3.1;
        const desiredCam = newPos.clone().addScaledVector(forward, dist).add(new THREE.Vector3(0, 0, 1.75));
        this.camera.position.lerp(desiredCam, 0.12);
        const look = newPos.clone().addScaledVector(forward, 1.4).add(new THREE.Vector3(0, 0, 0.55));
        this.controls.target.lerp(look, 0.16);
        this.controls.update();
      } else if (this.cameraMode === 'drivetrain') {
        const xOff = vis.vehicle === 'david_solar_trike' ? 0.25 : -0.35;
        const desiredCam = newPos
          .clone()
          .addScaledVector(forward, xOff)
          .addScaledVector(left, 1.45)
          .add(new THREE.Vector3(0, 0, 0.25));
        this.camera.position.lerp(desiredCam, 0.15);
        const look = newPos.clone().addScaledVector(forward, xOff - 0.1).add(new THREE.Vector3(0, 0, 0.1));
        this.controls.target.lerp(look, 0.18);
        this.controls.update();
      } else if (this.cameraMode === 'cockpit') {
        const eyeH = vis.vehicle === 'david_solar_trike' ? 0.72 : 1.05;
        const desiredCam = newPos.clone().addScaledVector(forward, -0.15).add(new THREE.Vector3(0, 0, eyeH));
        this.camera.position.lerp(desiredCam, 0.25);
        const look = newPos.clone().addScaledVector(forward, 3.4).add(new THREE.Vector3(0, 0, 0.45));
        this.controls.target.lerp(look, 0.25);
        this.controls.update();
      }

      this.lastChassisPos.copy(newPos);
    }

    this.renderer.render(this.scene, this.camera);
  }

  public snapCamera(mode: CameraMode, chassisPos: [number, number, number], vehicle?: VehicleId): void {
    this.cameraMode = mode;
    const v = vehicle ?? this.activeVehicle;
    const p = new THREE.Vector3(...chassisPos);
    if (mode === 'hero') {
      if (v === 'david_solar_trike') {
        // Show the iconic 3/4 front-side view of David's solar canopy recumbent trike!
        this.camera.position.set(p.x + 2.2, p.y - 2.6, p.z + 1.35);
        this.controls.target.set(p.x + 0.05, p.y, p.z + 0.48);
      } else {
        this.camera.position.set(p.x - 1.6, p.y - 2.3, p.z + 1.1);
        this.controls.target.set(p.x + 0.1, p.y, p.z + 0.35);
      }
      this.controls.update();
    }
    this.lastChassisPos.copy(p);
  }
}

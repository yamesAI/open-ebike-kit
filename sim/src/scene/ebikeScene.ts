// SPDX-License-Identifier: MIT
// High-detail Three.js Z-up renderer synced 1:1 to MuJoCo rigid bodies & contact forces.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TRACK_FEATURES, WHEEL_RADIUS_M } from '../sim/ebikeModel';

export type CameraMode = 'hero' | 'chase' | 'drivetrain' | 'cockpit';

export interface BodyPose {
  pos: [number, number, number];
  quat: [number, number, number, number]; // MuJoCo [w, x, y, z]
}

export interface VisualTelemetry {
  soc: number;
  motorCurrent: number;
  tempFet: number;
  brake: boolean;
  solarActive: boolean;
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

export class EbikeScene {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;

  private bodyGroups = new Map<string, THREE.Group>();
  private colliderGroup = new THREE.Group();
  private colliderMeshes = new Map<string, THREE.Object3D>();
  private contactArrows: THREE.ArrowHelper[] = [];

  // Dynamic glowing indicators on the 3D bike
  private socBarMat!: THREE.MeshStandardMaterial;
  private hubGlowMat!: THREE.MeshStandardMaterial;
  private vescGlowMat!: THREE.MeshStandardMaterial;
  private pasLedMat!: THREE.MeshStandardMaterial;
  private solarGroup!: THREE.Group;
  private brakeLeverL!: THREE.Mesh;
  private brakeLeverR!: THREE.Mesh;

  public cameraMode: CameraMode = 'hero';
  private lastChassisPos = new THREE.Vector3(0, 0, WHEEL_RADIUS_M);

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);
    this.scene.fog = new THREE.FogExp2(0x0b1220, 0.0085);

    this.camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / container.clientHeight,
      0.04,
      450
    );
    // Z-up right-handed to match MuJoCo 1:1
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(-1.6, -2.3, 1.35);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 0.5;
    this.controls.maxDistance = 18;
    this.controls.target.set(0, 0, 0.6);

    this.setupLighting();
    this.buildEnvironment();
    this.buildBikeMeshes();
    this.buildColliderOverlay();

    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xbbe1ff, 0x1e293b, 0.85);
    hemi.position.set(0, 0, 40);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5e4, 2.1);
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

  private sunLight!: THREE.DirectionalLight;

  private buildEnvironment(): void {
    // Ground asphalt canvas texture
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

    // Asphalt test lane strip along +X
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e2633, roughness: 0.88 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(520, 6.4), roadMat);
    road.position.set(220, 0, 0.003);
    road.receiveShadow = true;
    this.scene.add(road);

    // Lane borders & dashed center line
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

    // Distance marker pylons every 25 m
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

    // Physical 3D track ramps & bumps (exact match to TRACK_FEATURES in MuJoCo XML)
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

      // Side glowing edge rails on bridges/ramps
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

  private buildBikeMeshes(): void {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.28 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 });
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92, metalness: 0.04 });
    const petgOrange = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.45,
      metalness: 0.1,
      emissive: 0x000000,
    });
    this.vescGlowMat = petgOrange;

    // 1. CHASSIS GROUP
    const chassis = new THREE.Group();
    this.scene.add(chassis);
    this.bodyGroups.set('ebike_chassis', chassis);

    // Diamond frame tubes
    chassis.add(makeTube([-0.04, 0, -0.02], [0.45, 0, 0.37], 0.022, frameMat)); // down tube
    chassis.add(makeTube([-0.19, 0, 0.47], [0.415, 0, 0.49], 0.018, frameMat)); // top tube
    chassis.add(makeTube([-0.04, 0, -0.02], [-0.21, 0, 0.56], 0.018, frameMat)); // seat tube
    chassis.add(makeTube([0.46, 0, 0.35], [0.41, 0, 0.51], 0.024, frameMat)); // head tube
    chassis.add(makeTube([-0.04, 0.035, -0.02], [-0.48, 0.065, 0], 0.011, frameMat));
    chassis.add(makeTube([-0.04, -0.035, -0.02], [-0.48, -0.065, 0], 0.011, frameMat));
    chassis.add(makeTube([-0.19, 0.025, 0.46], [-0.48, 0.065, 0], 0.009, frameMat));
    chassis.add(makeTube([-0.19, -0.025, 0.46], [-0.48, -0.065, 0], 0.009, frameMat));
    // Seatpost + Saddle
    chassis.add(makeTube([-0.20, 0, 0.53], [-0.23, 0, 0.65], 0.014, alloyMat));
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.045), rubberMat);
    saddle.position.set(-0.22, 0, 0.665);
    saddle.castShadow = true;
    chassis.add(saddle);

    // Bottom bracket shell
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 16), alloyMat);
    bb.position.set(-0.04, 0, -0.02);
    chassis.add(bb);

    // 13S 48V Li-ion Battery Pack on Down Tube (BOM item 4)
    const batGroup = new THREE.Group();
    batGroup.position.set(0.19, 0, 0.225);
    batGroup.rotation.y = -0.67;
    const batCase = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.09, 0.105), accentMat);
    batCase.castShadow = true;
    batGroup.add(batCase);
    this.socBarMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.4,
    });
    const socStripL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.094, 0.012), this.socBarMat);
    socStripL.position.set(0, 0, 0.028);
    batGroup.add(socStripL);
    chassis.add(batGroup);

    // 3D-Printed VESC Controller Box (cad/controller_box.scad: 91x56x30.5 mm) + Heatsink
    const vescBox = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.056, 0.032), petgOrange);
    vescBox.position.set(0.14, 0, 0.44);
    vescBox.castShadow = true;
    chassis.add(vescBox);
    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.048, 0.01), alloyMat);
    heatsink.position.set(0.14, 0, 0.42);
    chassis.add(heatsink);

    // PAS Sensor Saddle Bracket (cad/pas_bracket.scad) + Pulse LED
    const pasBracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.045), petgOrange);
    pasBracket.position.set(-0.04, 0.055, 0.015);
    chassis.add(pasBracket);
    this.pasLedMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 0.2,
    });
    const pasLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), this.pasLedMat);
    pasLed.position.set(-0.04, 0.064, 0.002);
    chassis.add(pasLed);

    // Rear Rack + Optional MPPT Solar Panel (BOM item 12)
    this.solarGroup = new THREE.Group();
    const rackFrame = makeTube([-0.48, 0.065, 0], [-0.52, 0.065, 0.44], 0.008, alloyMat);
    const rackFrameR = makeTube([-0.48, -0.065, 0], [-0.52, -0.065, 0.44], 0.008, alloyMat);
    const rackTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.014), accentMat);
    rackTop.position.set(-0.56, 0, 0.44);
    const solarPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.34, 0.016),
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x1e40af,
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    solarPanel.position.set(-0.58, 0, 0.465);
    this.solarGroup.add(rackFrame, rackFrameR, rackTop, solarPanel);
    this.solarGroup.visible = false;
    chassis.add(this.solarGroup);

    // 2. REAR WHEEL + 48V 250W GEARED HUB MOTOR
    const rearWheel = new THREE.Group();
    this.scene.add(rearWheel);
    this.bodyGroups.set('rear_wheel', rearWheel);
    this.buildWheelMesh(rearWheel, rubberMat, alloyMat, true);

    // 3. CRANKSET + 8-MAGNET PAS DISC
    const crank = new THREE.Group();
    this.scene.add(crank);
    this.bodyGroups.set('crankset', crank);

    const chainring = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.006, 28), alloyMat);
    chainring.position.set(0, -0.048, 0);
    crank.add(chainring);

    // Left & right 170 mm crank arms + pedals
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.17), alloyMat);
    armL.position.set(0, 0.068, 0.085);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.17), alloyMat);
    armR.position.set(0, -0.068, -0.085);
    const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.095, 0.018), rubberMat);
    pedalL.position.set(0, 0.12, 0.168);
    const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.095, 0.018), rubberMat);
    pedalR.position.set(0, -0.12, -0.168);
    crank.add(armL, armR, pedalL, pedalR);

    // 8-Magnet PAS Disc (BOM item 5, config.h PAS_MAGNETS = 8)
    const pasDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.005, 24), accentMat);
    pasDisc.position.set(0, 0.046, 0);
    crank.add(pasDisc);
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
      crank.add(mag);
    }

    // 4. FRONT FORK + HANDLEBAR + 1.3" OLED DISPLAY MOUNT + NC BRAKE LEVERS
    const fork = new THREE.Group();
    this.scene.add(fork);
    this.bodyGroups.set('front_fork', fork);

    fork.add(makeTube([0.02, 0.045, -0.08], [0.165, 0.052, -0.43], 0.015, frameMat));
    fork.add(makeTube([0.02, -0.045, -0.08], [0.165, -0.052, -0.43], 0.015, frameMat));
    fork.add(makeTube([0.02, -0.05, -0.08], [0.02, 0.05, -0.08], 0.018, alloyMat)); // fork crown
    fork.add(makeTube([-0.02, 0, 0.07], [-0.01, 0, 0.165], 0.016, alloyMat)); // stem
    fork.add(makeTube([-0.01, -0.32, 0.165], [-0.01, 0.32, 0.165], 0.012, accentMat)); // handlebar
    // Grips
    fork.add(makeTube([-0.01, -0.32, 0.165], [-0.01, -0.20, 0.165], 0.016, rubberMat));
    fork.add(makeTube([-0.01, 0.20, 0.165], [-0.01, 0.32, 0.165], 0.016, rubberMat));

    // NC Brake Levers (animate when pulling Space/Brake)
    const leverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
    this.brakeLeverL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.012), leverMat);
    this.brakeLeverL.position.set(0.035, 0.20, 0.158);
    this.brakeLeverR = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.012), leverMat);
    this.brakeLeverR.position.set(0.035, -0.20, 0.158);
    fork.add(this.brakeLeverL, this.brakeLeverR);

    // 1.3" SH1106 OLED Display Tray (cad/display_mount.scad: 40x45x10mm tilted 20 deg)
    const oledTray = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.042, 0.012), petgOrange);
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

    // 5. FRONT WHEEL
    const frontWheel = new THREE.Group();
    this.scene.add(frontWheel);
    this.bodyGroups.set('front_wheel', frontWheel);
    this.buildWheelMesh(frontWheel, rubberMat, alloyMat, false);
  }

  private buildWheelMesh(
    group: THREE.Group,
    rubberMat: THREE.Material,
    alloyMat: THREE.Material,
    isHubMotor: boolean
  ): void {
    const tubeR = 0.031;
    const majorR = WHEEL_RADIUS_M - tubeR;

    // Pneumatic 26" tire (Torus in XZ plane -> rotate X by 90 deg)
    const tire = new THREE.Mesh(new THREE.TorusGeometry(majorR, tubeR, 18, 44), rubberMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    group.add(tire);

    // Alloy rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(majorR - 0.028, 0.012, 10, 44), alloyMat);
    rim.rotation.x = Math.PI / 2;
    group.add(rim);

    // 16 Spokes (visual rotation cue!)
    const spokeLen = majorR - (isHubMotor ? 0.085 : 0.03);
    const spokeMid = (majorR + (isHubMotor ? 0.085 : 0.03)) * 0.5;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, spokeLen, 5), alloyMat);
      spoke.position.set(Math.cos(ang) * spokeMid, (i % 2 === 0 ? 1 : -1) * 0.015, Math.sin(ang) * spokeMid);
      spoke.rotation.z = ang - Math.PI / 2;
      group.add(spoke);
    }

    // Disc brake rotor
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.003, 24), alloyMat);
    rotor.position.set(0, 0.048, 0);
    group.add(rotor);

    if (isHubMotor) {
      // 48V 250W Geared Rear Hub Motor housing
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.082, 28), alloyMat);
      hub.castShadow = true;
      group.add(hub);
      this.hubGlowMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.35,
        metalness: 0.4,
        roughness: 0.3,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.089, 0.006, 10, 32), this.hubGlowMat);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    } else {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 16), alloyMat);
      group.add(hub);
    }
  }

  private buildColliderOverlay(): void {
    this.colliderGroup.visible = false;
    this.scene.add(this.colliderGroup);

    const colMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });

    // Ellipsoid colliders for rear & front tires (exact MuJoCo dimensions)
    for (const name of ['rear_wheel', 'front_wheel']) {
      const geo = new THREE.SphereGeometry(1, 20, 14);
      geo.scale(WHEEL_RADIUS_M, 0.034, WHEEL_RADIUS_M);
      const mesh = new THREE.Mesh(geo, colMat);
      this.colliderGroup.add(mesh);
      this.colliderMeshes.set(name, mesh);
    }

    // Contact force vector arrows (up to 4 contacts)
    for (let i = 0; i < 4; i++) {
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

  public sync(poses: Record<string, BodyPose>, vis: VisualTelemetry): void {
    for (const [name, pose] of Object.entries(poses)) {
      const group = this.bodyGroups.get(name);
      if (group) {
        group.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
        group.quaternion.set(pose.quat[1], pose.quat[2], pose.quat[3], pose.quat[0]);
      }
      const col = this.colliderMeshes.get(name);
      if (col) {
        col.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
        col.quaternion.set(pose.quat[1], pose.quat[2], pose.quat[3], pose.quat[0]);
      }
    }

    // Dynamic visual feedback
    const socColor = vis.soc > 0.45 ? 0x22d3ee : vis.soc > 0.2 ? 0xfbbf24 : 0xf87171;
    this.socBarMat.color.setHex(socColor);
    this.socBarMat.emissive.setHex(socColor);

    const motorRatio = Math.min(1, vis.motorCurrent / 6.0);
    this.hubGlowMat.emissiveIntensity = 0.2 + motorRatio * 2.2;
    this.hubGlowMat.emissive.setHex(vis.brake ? 0xf87171 : motorRatio > 0.75 ? 0xf97316 : 0x22d3ee);

    const hotRatio = Math.max(0, Math.min(1, (vis.tempFet - 50) / 35));
    this.vescGlowMat.emissive.setRGB(hotRatio * 0.9, hotRatio * 0.12, 0);

    this.pasLedMat.emissiveIntensity = vis.pasPulse ? 2.5 : 0.15;
    this.solarGroup.visible = vis.solarActive;

    const leverOffset = vis.brake ? -0.018 : 0;
    this.brakeLeverL.position.x = 0.035 + leverOffset;
    this.brakeLeverR.position.x = 0.035 + leverOffset;

    // MuJoCo collider & contact forces overlay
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

    // Follow camera smoothly with bike chassis
    const chassis = poses['ebike_chassis'];
    if (chassis) {
      const newPos = new THREE.Vector3(chassis.pos[0], chassis.pos[1], chassis.pos[2]);
      const delta = new THREE.Vector3().subVectors(newPos, this.lastChassisPos);
      const q = new THREE.Quaternion(chassis.quat[1], chassis.quat[2], chassis.quat[3], chassis.quat[0]);
      const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
      const left = new THREE.Vector3(0, 1, 0).applyQuaternion(q);

      // Keep shadow frustum centered on bike
      this.sunLight.position.set(newPos.x + 18, newPos.y - 22, newPos.z + 32);
      this.sunLight.target.position.copy(newPos);
      this.sunLight.target.updateMatrixWorld();

      if (this.cameraMode === 'hero') {
        this.camera.position.add(delta);
        this.controls.target.add(delta);
        this.controls.update();
      } else if (this.cameraMode === 'chase') {
        const desiredCam = newPos
          .clone()
          .addScaledVector(forward, -3.1)
          .add(new THREE.Vector3(0, 0, 1.45));
        this.camera.position.lerp(desiredCam, 0.12);
        const look = newPos.clone().addScaledVector(forward, 1.4).add(new THREE.Vector3(0, 0, 0.5));
        this.controls.target.lerp(look, 0.16);
        this.controls.update();
      } else if (this.cameraMode === 'drivetrain') {
        const desiredCam = newPos
          .clone()
          .addScaledVector(forward, -0.35)
          .addScaledVector(left, 1.15)
          .add(new THREE.Vector3(0, 0, 0.15));
        this.camera.position.lerp(desiredCam, 0.15);
        const look = newPos.clone().addScaledVector(forward, -0.25).add(new THREE.Vector3(0, 0, 0.05));
        this.controls.target.lerp(look, 0.18);
        this.controls.update();
      } else if (this.cameraMode === 'cockpit') {
        const desiredCam = newPos
          .clone()
          .addScaledVector(forward, -0.15)
          .add(new THREE.Vector3(0, 0, 1.05));
        this.camera.position.lerp(desiredCam, 0.25);
        const look = newPos.clone().addScaledVector(forward, 3.0).add(new THREE.Vector3(0, 0, 0.45));
        this.controls.target.lerp(look, 0.25);
        this.controls.update();
      }

      this.lastChassisPos.copy(newPos);
    }

    this.renderer.render(this.scene, this.camera);
  }

  public snapCamera(mode: CameraMode, chassisPos: [number, number, number]): void {
    this.cameraMode = mode;
    const p = new THREE.Vector3(...chassisPos);
    if (mode === 'hero') {
      this.camera.position.set(p.x - 1.6, p.y - 2.3, p.z + 1.1);
      this.controls.target.set(p.x + 0.1, p.y, p.z + 0.35);
      this.controls.update();
    }
  }
}

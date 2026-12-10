// SPDX-License-Identifier: MIT
// Interactive 3D CAD Studio, Parametric Customizer, 2D Orthographic Engineering Blueprint SVG,
// and client-side OpenSCAD (.scad) + 3D-printable STL (.stl) exporter.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { CAD_PARTS, type CadPartId, type CadPartSpec } from '../data/cadParts';
import { CadAssemblyBuilder, type AssemblySimConfig } from './cadAssemblyBuilder';

function downloadText(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Build a millimeter-accurate Three.js Group for the selected CAD part & parameters. */
function buildPartMeshGroup(partId: CadPartId, p: Record<string, number>): THREE.Group {
  const group = new THREE.Group();
  const petgMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.42,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xc2410c,
    roughness: 0.48,
    metalness: 0.12,
  });
  const hardwareMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.75,
  });

  if (partId === 'controller_box') {
    const wall = p.wall ?? 2.5;
    const inL = (p.ctrl_l ?? 80) + 6;
    const inW = (p.ctrl_w ?? 45) + 6;
    const inH = (p.ctrl_h ?? 25) + 3;
    const outL = inL + 2 * wall;
    const outW = inW + 2 * wall;
    const outH = inH + wall;

    // Base floor + 4 vented walls (hollow cavity matching controller_box.scad)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(outL, wall, outW), petgMat);
    floor.position.y = wall / 2;
    group.add(floor);

    const endL = new THREE.Mesh(new THREE.BoxGeometry(wall, inH, outW), petgMat);
    endL.position.set(-outL / 2 + wall / 2, wall + inH / 2, 0);
    const endR = endL.clone();
    endR.position.x = outL / 2 - wall / 2;
    group.add(endL, endR);

    // Vented side ribs along front/back walls
    const slots = Math.max(4, Math.floor((inL - 10) / 7));
    const ribW = (inL - slots * 3) / (slots + 1);
    for (const side of [-1, 1]) {
      const z = side * (outW / 2 - wall / 2);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(inL, 4, wall), petgMat);
      topRail.position.set(0, outH - 2, z);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(inL, 4, wall), petgMat);
      botRail.position.set(0, wall + 2, z);
      group.add(topRail, botRail);
      for (let i = 0; i <= slots; i++) {
        const x = -inL / 2 + ribW / 2 + i * (ribW + 3);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.8, ribW), inH - 8, wall), accentMat);
        rib.position.set(x, wall + inH / 2, z);
        group.add(rib);
      }
    }

    // Two frame-strap loops underneath
    for (const frac of [-0.25, 0.25]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(25, 5.5, outW), accentMat);
      strap.position.set(outL * frac, -2.75, 0);
      group.add(strap);
    }
  } else if (partId === 'display_mount') {
    const barD = p.bar_d ?? 22.2;
    const trayW = p.tray_w ?? 40;
    const trayL = p.tray_l ?? 45;
    const tiltRad = ((p.tilt ?? 20) * Math.PI) / 180;
    const wall = 3;

    // Split handlebar clamp ring
    const clampGeo = new THREE.CylinderGeometry(barD / 2 + wall, barD / 2 + wall, 14, 36, 1, false, 0.12, Math.PI * 2 - 0.24);
    clampGeo.rotateZ(Math.PI / 2);
    const clamp = new THREE.Mesh(clampGeo, petgMat);
    group.add(clamp);

    // Inner bore visual reference
    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(barD / 2, barD / 2, 16, 24).rotateZ(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 })
    );
    group.add(bore);

    // M3 pinch bolt ear below clamp
    const ear = new THREE.Mesh(new THREE.BoxGeometry(14, barD / 2 + 9, 10), accentMat);
    ear.position.set(0, -(barD / 2 + wall + 2), 0);
    group.add(ear);

    // Tilted 1.3" OLED tray
    const trayGroup = new THREE.Group();
    trayGroup.position.set(0, barD / 2 + wall + 5, 0);
    trayGroup.rotation.x = -tiltRad;
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(trayW, 2.5, trayL), petgMat);
    const wallF = new THREE.Mesh(new THREE.BoxGeometry(trayW, 10, 2), accentMat);
    wallF.position.set(0, 4, trayL / 2 - 1);
    const wallB = wallF.clone();
    wallB.position.z = -trayL / 2 + 1;
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(2, 10, trayL), accentMat);
    wallL.position.set(-trayW / 2 + 1, 4, 0);
    const wallR = wallL.clone();
    wallR.position.x = trayW / 2 - 1;
    const oledRef = new THREE.Mesh(
      new THREE.BoxGeometry(trayW - 6, 1.5, trayL - 8),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.5 })
    );
    oledRef.position.y = 2.5;
    trayGroup.add(trayBase, wallF, wallB, wallL, wallR, oledRef);
    group.add(trayGroup);
  } else if (partId === 'pas_bracket') {
    const tubeD = p.tube_d ?? 35;
    const offsetZ = p.offset_z ?? 25;
    const sensorL = p.sensor_l ?? 22;
    const wall = p.wall ?? 4;
    const R = tubeD / 2;

    // Lower half-shell tube saddle
    const saddleGeo = new THREE.CylinderGeometry(R + wall, R + wall, 30, 32, 1, false, Math.PI * 0.65, Math.PI * 0.7);
    saddleGeo.rotateZ(Math.PI / 2);
    const saddle = new THREE.Mesh(saddleGeo, petgMat);
    group.add(saddle);

    // Drop arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(30, offsetZ + 2, 5), accentMat);
    arm.position.set(0, -(R + wall) - offsetZ / 2, 0);
    group.add(arm);

    // Hall PAS sensor cradle
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(sensorL + 2 * wall, 12, 6 + 2 * wall), petgMat);
    cradle.position.set(0, -(R + wall) - offsetZ - 6, 0);
    group.add(cradle);
  } else if (partId === 'pi_zero_case') {
    const boardL = p.board_l ?? 65;
    const boardW = p.board_w ?? 30;
    const innerH = p.inner_h ?? 14;
    const wall = p.wall ?? 2;
    const outL = boardL + 3 + 2 * wall;
    const outW = boardW + 3 + 2 * wall;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(outL, wall, outW), petgMat);
    floor.position.y = wall / 2;
    group.add(floor);

    const sideF = new THREE.Mesh(new THREE.BoxGeometry(outL, innerH, wall), accentMat);
    sideF.position.set(0, wall + innerH / 2, outW / 2 - wall / 2);
    const sideB = sideF.clone();
    sideB.position.z = -(outW / 2 - wall / 2);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(wall, innerH, outW), petgMat);
    sideL.position.set(-outL / 2 + wall / 2, wall + innerH / 2, 0);
    const sideR = sideL.clone();
    sideR.position.x = outL / 2 - wall / 2;
    group.add(sideF, sideB, sideL, sideR);

    // 4× M2.5 mounting standoffs (58 x 23 mm spacing)
    for (const sx of [-29, 29]) {
      for (const sz of [-11.5, 11.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.5, 14), hardwareMat);
        post.position.set(sx, wall + 1.75, sz);
        group.add(post);
      }
    }

    // Handlebar strap loop underneath
    const strap = new THREE.Mesh(new THREE.BoxGeometry(24, 5, outW), accentMat);
    strap.position.set(0, -2.5, 0);
    group.add(strap);
  } else if (partId === 'solar_canopy_clamp') {
    const strutD = p.strut_d ?? 22;
    const railW = p.rail_w ?? 30;
    const railH = p.rail_h ?? 22;
    const tiltRad = ((p.tilt_deg ?? 0) * Math.PI) / 180;
    const wall = 4;
    const clampH = 28;

    // Vertical strut pinch collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(strutD / 2 + wall, strutD / 2 + wall, clampH, 36, 1, false, 0.14, Math.PI * 2 - 0.28),
      petgMat
    );
    group.add(collar);
    const strutRef = new THREE.Mesh(
      new THREE.CylinderGeometry(strutD / 2, strutD / 2, clampH + 14, 24),
      hardwareMat
    );
    group.add(strutRef);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(12, clampH, 14), accentMat);
    ear.position.set(strutD / 2 + wall + 4, 0, 0);
    group.add(ear);

    // Top solar panel frame U-saddle
    const saddleGroup = new THREE.Group();
    saddleGroup.position.set(0, clampH / 2 + (railH + wall) / 2 - 2, 0);
    saddleGroup.rotation.z = tiltRad;
    const base = new THREE.Mesh(new THREE.BoxGeometry(railW + 2 * wall, wall, railW), petgMat);
    base.position.y = -railH / 2;
    const cheekL = new THREE.Mesh(new THREE.BoxGeometry(wall, railH, railW), accentMat);
    cheekL.position.set(-(railW / 2 + wall / 2), 0, 0);
    const cheekR = cheekL.clone();
    cheekR.position.x = railW / 2 + wall / 2;
    saddleGroup.add(base, cheekL, cheekR);
    group.add(saddleGroup);
  }

  // Center bounding box cleanly
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.position.sub(center);
  return group;
}

/** Generate a crisp 2D orthographic engineering blueprint SVG with ISO dimensions & title block. */
export function buildBlueprintSvg(part: CadPartSpec, p: Record<string, number>): string {
  let dimW = 91;
  let dimD = 56;
  let dimH = 30.5;
  let note1 = '';
  let note2 = '';

  if (part.id === 'controller_box') {
    const w = p.wall ?? 2.5;
    dimW = (p.ctrl_l ?? 80) + 6 + 2 * w;
    dimD = (p.ctrl_w ?? 45) + 6 + 2 * w;
    dimH = (p.ctrl_h ?? 25) + 3 + w;
    note1 = `VENT SLOTS: 3.0 mm × ${(dimH - 8).toFixed(1)} mm`;
    note2 = `CABLE GLANDS: Ø12.0 mm (BOTH ENDS)`;
  } else if (part.id === 'display_mount') {
    dimW = p.tray_w ?? 40;
    dimD = p.tray_l ?? 45;
    dimH = (p.bar_d ?? 22.2) + 22;
    note1 = `CLAMP BORE: Ø${(p.bar_d ?? 22.2).toFixed(1)} mm · M3 BOLT`;
    note2 = `TRAY TILT: ${p.tilt ?? 20}° TOWARD RIDER`;
  } else if (part.id === 'pas_bracket') {
    dimW = 30;
    dimD = (p.tube_d ?? 35) + 2 * (p.wall ?? 4);
    dimH = (p.tube_d ?? 35) / 2 + (p.wall ?? 4) + (p.offset_z ?? 25) + 12;
    note1 = `TUBE SADDLE: Ø${p.tube_d ?? 35} mm · 2× ZIP-TIE SLOTS`;
    note2 = `DROP OFFSET: ${p.offset_z ?? 25} mm (1–3 mm MAGNET GAP)`;
  } else if (part.id === 'pi_zero_case') {
    const w = p.wall ?? 2;
    dimW = (p.board_l ?? 65) + 3 + 2 * w;
    dimD = (p.board_w ?? 30) + 3 + 2 * w;
    dimH = (p.inner_h ?? 14) + w;
    note1 = `M2.5 STANDOFF GRID: 58.0 × 23.0 mm`;
    note2 = `UART / POWER SLOT: 12.0 mm WIDE`;
  } else {
    dimW = (p.rail_w ?? 30) + 8;
    dimD = Math.max(p.rail_w ?? 30, (p.strut_d ?? 22) + 20);
    dimH = 28 + (p.rail_h ?? 22) + 2;
    note1 = `STRUT COLLAR: Ø${p.strut_d ?? 22} mm · M5 PINCH BOLT`;
    note2 = `PANEL RAIL SADDLE: ${p.rail_w ?? 30}×${p.rail_h ?? 22} mm · TILT ${p.tilt_deg ?? 0}°`;
  }

  // Normalize drawing scale to fit cleanly inside the 640×310 blueprint canvas
  const maxDim = Math.max(dimW, dimD, dimH, 40);
  const s = 145 / maxDim;
  const rw = dimW * s;
  const rd = dimD * s;
  const rh = dimH * s;

  const topX = 65;
  const topY = 44;
  const frontX = 65;
  const frontY = 216;
  const sideX = 335;
  const sideY = 216;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="100%" height="100%">
  <defs>
    <pattern id="bpGrid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="0.7"/>
    </pattern>
  </defs>
  <rect width="640" height="340" fill="#091526"/>
  <rect width="640" height="340" fill="url(#bpGrid)"/>
  <rect x="8" y="8" width="624" height="324" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.65"/>

  <!-- TOP VIEW (PLAN) -->
  <text x="${topX}" y="30" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">TOP VIEW (PLAN · MM)</text>
  <rect x="${topX}" y="${topY}" width="${rw.toFixed(1)}" height="${rd.toFixed(1)}" fill="rgba(56,189,248,0.08)" stroke="#e2e8f0" stroke-width="1.6"/>
  <rect x="${(topX + 4).toFixed(1)}" y="${(topY + 4).toFixed(1)}" width="${Math.max(8, rw - 8).toFixed(1)}" height="${Math.max(8, rd - 8).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="0.9" stroke-dasharray="4 3"/>
  <!-- Width dimension -->
  <line x1="${topX}" y1="${(topY + rd + 14).toFixed(1)}" x2="${(topX + rw).toFixed(1)}" y2="${(topY + rd + 14).toFixed(1)}" stroke="#fbbf24" stroke-width="1"/>
  <text x="${(topX + rw / 2).toFixed(1)}" y="${(topY + rd + 26).toFixed(1)}" text-anchor="middle" fill="#fbbf24" font-family="JetBrains Mono, monospace" font-size="10">${dimW.toFixed(1)} mm</text>
  <!-- Depth dimension -->
  <line x1="${(topX + rw + 14).toFixed(1)}" y1="${topY}" x2="${(topX + rw + 14).toFixed(1)}" y2="${(topY + rd).toFixed(1)}" stroke="#fbbf24" stroke-width="1"/>
  <text x="${(topX + rw + 20).toFixed(1)}" y="${(topY + rd / 2 + 4).toFixed(1)}" fill="#fbbf24" font-family="JetBrains Mono, monospace" font-size="10">${dimD.toFixed(1)} mm</text>

  <!-- FRONT VIEW (ELEVATION) -->
  <text x="${frontX}" y="${frontY - 12}" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">FRONT ELEVATION</text>
  <rect x="${frontX}" y="${frontY}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="rgba(249,115,22,0.12)" stroke="#e2e8f0" stroke-width="1.6"/>
  <line x1="${frontX - 14}" y1="${frontY}" x2="${frontX - 14}" y2="${(frontY + rh).toFixed(1)}" stroke="#fbbf24" stroke-width="1"/>
  <text x="${frontX - 18}" y="${(frontY + rh / 2 + 3).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-family="JetBrains Mono, monospace" font-size="10">${dimH.toFixed(1)}</text>

  <!-- SIDE VIEW (PROFILE) -->
  <text x="${sideX}" y="${sideY - 12}" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">RIGHT PROFILE</text>
  <rect x="${sideX}" y="${sideY}" width="${rd.toFixed(1)}" height="${rh.toFixed(1)}" fill="rgba(52,211,153,0.1)" stroke="#e2e8f0" stroke-width="1.6"/>
  <circle cx="${(sideX + rd / 2).toFixed(1)}" cy="${(sideY + rh / 2).toFixed(1)}" r="${Math.min(rd, rh) * 0.24}" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 2"/>

  <!-- ENGINEERING CALLOUTS -->
  <text x="335" y="48" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="10">NOTES &amp; TOLERANCES (±0.2 mm)</text>
  <text x="335" y="68" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="9.5">• ${note1}</text>
  <text x="335" y="86" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="9.5">• ${note2}</text>
  <text x="335" y="104" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="9.5">• UNITS: MILLIMETERS (ISO 3RD ANGLE)</text>
  <text x="335" y="122" fill="#f87171" font-family="JetBrains Mono, monospace" font-size="9.5">• NON-STRUCTURAL PETG / ASA PRINT</text>

  <!-- ISO TITLE BLOCK -->
  <rect x="330" y="258" width="294" height="66" fill="rgba(15,23,42,0.9)" stroke="#38bdf8" stroke-width="1"/>
  <line x1="330" y1="280" x2="624" y2="280" stroke="#38bdf8" stroke-width="0.7" opacity="0.6"/>
  <line x1="330" y1="302" x2="624" y2="302" stroke="#38bdf8" stroke-width="0.7" opacity="0.6"/>
  <text x="338" y="273" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${part.title.toUpperCase()}</text>
  <text x="338" y="295" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-size="9.5">FILE: cad/${part.filename} · REV v1</text>
  <text x="338" y="317" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="9">OPEN-EBIKE-KIT × BANK ON THE CLIMATE · LICENSE: ${part.license}</text>
</svg>`;
}

export class CadStudioController {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private activeMeshGroup: THREE.Group | null = null;
  private currentPart: CadPartSpec = CAD_PARTS[0];
  private currentParams: Record<string, number> = {};
  private animId = 0;
  private assemblyBuilder = new CadAssemblyBuilder();
  private mode: 'assembly' | 'single' = 'assembly';
  private onTestInSim: ((cfg: AssemblySimConfig) => void) | null = null;

  public mount(
    root: HTMLElement,
    initialPartId?: CadPartId,
    onTestInSim?: (cfg: AssemblySimConfig) => void
  ): void {
    this.onTestInSim = onTestInSim ?? null;
    this.mode = initialPartId ? 'single' : 'assembly';
    const startPart = CAD_PARTS.find((p) => p.id === initialPartId) ?? CAD_PARTS[0];
    this.selectPartData(startPart);

    root.innerHTML = `
      <div class="editorial-wrap cad-studio-wrap">
        <div class="cad-mode-bar">
          <div>
            <div class="section-kicker">3D CAD STUDIO · BUILD PIECE BY PIECE → TEST IN SIM</div>
            <h1>Build Your Kit Piece by Piece, Then Test It in 3D Sim</h1>
          </div>
          <div class="cad-mode-tabs" id="cad-mode-tabs">
            <button data-mode="assembly" class="${this.mode === 'assembly' ? 'active' : ''}">1. Piece-by-Piece Assembly (Pedals → Solar)</button>
            <button data-mode="single" class="${this.mode === 'single' ? 'active' : ''}">2. Single Part &amp; Blueprints (.scad / .stl)</button>
          </div>
        </div>
        <div id="cad-mode-host"></div>
      </div>
    `;

    root.querySelectorAll<HTMLButtonElement>('#cad-mode-tabs button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode as 'assembly' | 'single';
        if (nextMode === this.mode) return;
        this.mode = nextMode;
        this.syncModeTabs(root);
        this.mountActiveMode(root);
      });
    });

    this.mountActiveMode(root);
  }

  private syncModeTabs(root: HTMLElement): void {
    root.querySelectorAll<HTMLButtonElement>('#cad-mode-tabs button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === this.mode);
    });
  }

  private disposeSingleRenderer(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }

  private mountActiveMode(root: HTMLElement): void {
    const host = root.querySelector<HTMLElement>('#cad-mode-host')!;
    this.disposeSingleRenderer();
    this.assemblyBuilder.unmount();

    if (this.mode === 'assembly') {
      this.assemblyBuilder.mount(
        host,
        (cfg) => this.onTestInSim?.(cfg),
        (partId) => {
          const found = CAD_PARTS.find((p) => p.id === partId);
          if (found) this.selectPartData(found);
          this.mode = 'single';
          this.syncModeTabs(root);
          this.mountActiveMode(root);
        }
      );
      return;
    }

    host.innerHTML = `
      <div class="cad-shell">
        <div class="cad-sidebar">
          <h3>Printable CAD Library</h3>
          <p class="cad-side-sub">All parametric OpenSCAD files from <code>cad/</code> — customize dimensions, inspect 3D geometry &amp; 2D blueprints, and export <code>.scad</code>, <code>.stl</code>, or <code>.svg</code>.</p>
          <div class="cad-part-list" id="cad-part-list"></div>
          <div class="cad-params-card">
            <div class="cad-params-head">
              <span>Parametric Dimensions</span>
              <button id="cad-reset-params" class="btn-mini">Reset</button>
            </div>
            <div id="cad-param-sliders"></div>
          </div>
          <div class="cad-downloads">
            <button id="cad-dl-scad" class="btn-primary-coral">Download .SCAD</button>
            <button id="cad-dl-stl" class="btn-secondary-dark">Export 3D .STL</button>
            <button id="cad-dl-svg" class="btn-secondary-outline">Download 2D Blueprint .SVG</button>
          </div>
        </div>

        <div class="cad-main">
          <div class="cad-header-bar">
            <div>
              <h2 id="cad-title"></h2>
              <p id="cad-subtitle"></p>
            </div>
            <div class="cad-badges">
              <span class="pill-license" id="cad-license">MIT</span>
              <span class="pill-material" id="cad-material"></span>
            </div>
          </div>

          <div class="cad-view-grid">
            <div class="cad-viewport-card">
              <div class="cad-card-label">Interactive 3D Part Inspector (Drag to Orbit · Scroll to Zoom)</div>
              <div id="cad-3d-canvas" class="cad-3d-canvas"></div>
            </div>
            <div class="cad-blueprint-card">
              <div class="cad-card-label">2D Orthographic Engineering Blueprint (ISO · Millimeters)</div>
              <div id="cad-svg-wrap" class="cad-svg-wrap"></div>
            </div>
          </div>

          <div class="cad-safety-banner" id="cad-safety-note"></div>

          <details class="cad-code-drawer">
            <summary>Inspect Generated OpenSCAD Source (<code id="cad-filename"></code>)</summary>
            <pre><code id="cad-scad-preview"></code></pre>
          </details>
        </div>
      </div>
    `;

    this.initThree(host.querySelector<HTMLElement>('#cad-3d-canvas')!);
    this.renderPartList(host);
    this.renderCurrentPart(host);

    host.querySelector('#cad-reset-params')?.addEventListener('click', () => {
      this.selectPartData(this.currentPart);
      this.renderCurrentPart(host);
    });
    host.querySelector('#cad-dl-scad')?.addEventListener('click', () => {
      downloadText(this.currentPart.filename, this.currentPart.buildScad(this.currentParams));
    });
    host.querySelector('#cad-dl-stl')?.addEventListener('click', () => {
      if (!this.activeMeshGroup) return;
      const exporter = new STLExporter();
      const stl = exporter.parse(this.activeMeshGroup);
      const outName = this.currentPart.filename.replace(/\.scad$/, '.stl');
      downloadText(outName, typeof stl === 'string' ? stl : new TextDecoder().decode(stl));
    });
    host.querySelector('#cad-dl-svg')?.addEventListener('click', () => {
      const svg = buildBlueprintSvg(this.currentPart, this.currentParams);
      const outName = this.currentPart.filename.replace(/\.scad$/, '-blueprint.svg');
      downloadText(outName, svg, 'image/svg+xml;charset=utf-8');
    });
  }

  public unmount(): void {
    this.disposeSingleRenderer();
    this.assemblyBuilder.unmount();
  }

  private selectPartData(part: CadPartSpec): void {
    this.currentPart = part;
    this.currentParams = {};
    for (const prm of part.params) {
      this.currentParams[prm.key] = prm.defaultVal;
    }
  }

  private initThree(container: HTMLElement): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);

    const w = Math.max(320, container.clientWidth);
    const h = Math.max(260, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(42, w / h, 1, 2000);
    this.camera.position.set(110, 82, 115);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(140, 200, 120);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x38bdf8, 0.7);
    fill.position.set(-120, 60, -100);
    this.scene.add(fill);

    const grid = new THREE.GridHelper(200, 20, 0x38bdf8, 0x1e293b);
    grid.position.y = -32;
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
      const nw = Math.max(240, container.clientWidth);
      const nh = Math.max(220, container.clientHeight);
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    });
    ro.observe(container);
  }

  private renderPartList(root: HTMLElement): void {
    const list = root.querySelector('#cad-part-list')!;
    list.innerHTML = CAD_PARTS.map(
      (part) => `
      <button class="cad-part-btn ${part.id === this.currentPart.id ? 'active' : ''}" data-id="${part.id}">
        <strong>${part.title}</strong>
        <span>cad/${part.filename}</span>
      </button>
    `
    ).join('');

    list.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = CAD_PARTS.find((x) => x.id === btn.dataset.id);
        if (!found) return;
        this.selectPartData(found);
        this.renderPartList(root);
        this.renderCurrentPart(root);
      });
    });
  }

  private renderCurrentPart(root: HTMLElement): void {
    root.querySelector('#cad-title')!.textContent = this.currentPart.title;
    root.querySelector('#cad-subtitle')!.textContent = this.currentPart.subtitle;
    root.querySelector('#cad-license')!.textContent = `License: ${this.currentPart.license}`;
    root.querySelector('#cad-material')!.textContent = this.currentPart.material;
    root.querySelector('#cad-safety-note')!.innerHTML = `<strong>Engineering &amp; Print Note:</strong> ${this.currentPart.safetyNote}`;
    root.querySelector('#cad-filename')!.textContent = `cad/${this.currentPart.filename}`;

    const sliders = root.querySelector('#cad-param-sliders')!;
    sliders.innerHTML = this.currentPart.params
      .map(
        (prm) => `
        <div class="cad-slider-row">
          <div class="cad-slider-lbl">
            <span>${prm.label}</span>
            <strong id="cad-val-${prm.key}">${this.currentParams[prm.key]} ${prm.unit}</strong>
          </div>
          <input type="range" data-key="${prm.key}" min="${prm.min}" max="${prm.max}" step="${prm.step}" value="${this.currentParams[prm.key]}" />
        </div>
      `
      )
      .join('');

    sliders.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.key!;
        const val = Number(inp.value);
        this.currentParams[k] = val;
        const spec = this.currentPart.params.find((x) => x.key === k)!;
        root.querySelector(`#cad-val-${k}`)!.textContent = `${val} ${spec.unit}`;
        this.updateGeometryAndBlueprint(root);
      });
    });

    this.updateGeometryAndBlueprint(root);
  }

  private updateGeometryAndBlueprint(root: HTMLElement): void {
    if (this.activeMeshGroup) {
      this.scene.remove(this.activeMeshGroup);
    }
    this.activeMeshGroup = buildPartMeshGroup(this.currentPart.id, this.currentParams);
    this.scene.add(this.activeMeshGroup);

    root.querySelector('#cad-svg-wrap')!.innerHTML = buildBlueprintSvg(this.currentPart, this.currentParams);
    root.querySelector('#cad-scad-preview')!.textContent = this.currentPart.buildScad(this.currentParams);
  }
}

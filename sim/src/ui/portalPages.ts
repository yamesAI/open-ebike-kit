// SPDX-License-Identifier: MIT
// Renders the editorial light-mode pages (inspired by bankontheclimate.com):
//   - Home / Mission & Kit Overview
//   - Modular Components & BOM Catalog
//   - Open Source, Patents, Prior Art & Safety Hub
//   - Interactive Build & Wiring Guide (EN / ES / FR)

import { BOM_ITEMS, type ComponentCategory } from '../data/bom';
import type { CadPartId } from '../data/cadParts';
import {
  DEFENSIVE_PUBLICATION_STEPS,
  LICENSE_BOUNDARIES,
  PATENT_LANDSCAPE,
  SAFETY_COMPLIANCE_MATRIX,
} from '../data/legal';
import type { VehicleId } from '../sim/mujocoEngine';

export interface PortalNavCallbacks {
  openSim: (vehicle: VehicleId, livery?: 'solo_red' | 'ibn_battuta_silver') => void;
  openCad: (partId?: CadPartId) => void;
  navigate: (route: string) => void;
}

export function renderHomePage(root: HTMLElement, nav: PortalNavCallbacks): void {
  root.innerHTML = `
    <div class="editorial-wrap">
      <!-- Hero -->
      <section class="hero-card">
        <div class="hero-eyebrow">OPEN-SOURCE HARDWARE · BANK ON THE CLIMATE INITIATIVE</div>
        <h1>The Open E-Bike &amp; Solar Conversion Kit</h1>
        <p class="hero-lead">
          Complete open-source plans, firmware, parametric CAD drawings, BOM, and live MuJoCo physics
          simulations for turning everyday bicycles and recumbent trikes into clean, self-maintainable
          solar-assisted micro-mobility.
        </p>
        <div class="hero-actions">
          <button class="btn-primary-coral" id="cta-david-trike">☀️ Try David’s Solar Trike in 3D</button>
          <button class="btn-secondary-dark" id="cta-ebike-v1">🚲 Try 26" Commuter E-Bike</button>
          <button class="btn-secondary-outline" id="cta-run-qc">✅ Run Quality Control (QC)</button>
        </div>
        <div class="quick-start-strip">
          <div class="qs-step" data-nav="sim"><strong>Step 1 · Try &amp; Swap</strong><span>Switch between 3 bikes and swap motors, batteries &amp; solar roofs live in 3D.</span></div>
          <div class="qs-step" data-nav="components"><strong>Step 2 · Get Parts &amp; CAD</strong><span>View the 22 modular parts and download ready-to-print 3D STLs &amp; blueprints.</span></div>
          <div class="qs-step" data-nav="firmware"><strong>Step 3 · Flash &amp; Pass QC</strong><span>Generate custom firmware with dropdowns and run our 10 automated safety QC tests.</span></div>
        </div>
      </section>

      <!-- Founder Spotlight: David Ligouy & Bank on the Climate -->
      <section class="founder-band">
        <div class="founder-copy">
          <div class="section-kicker">FOUNDER &amp; INSPIRATION</div>
          <h2>Inspired by David Ligouy &amp; Bank on the Climate</h2>
          <p>
            Since 2018, French climate champion and renewable energy engineer <strong>David Ligouy</strong>
            (<em>Le Mouvement de la Paix</em> · MSc Renewable Energy Technology) has ridden over
            <strong>43,000 km across 30 countries on 5 continents</strong> aboard his self-built solar-assisted
            recumbent trikes—from his iconic red canopy solo trike to his 2024 silver tandem solar trike
            <em>“Ibn Battuta”</em>—championing divestment from fossil fuels and nuclear weapons
            (<em>“Don’t Bank on the Bomb — Bank on the Climate”</em>).
          </p>
          <p>
            This open-source platform brings David’s vision to life: publishing every circuit, firmware safety
            cutoff, 3D-printable mount, component source, and defensive prior-art record so communities and
            workshops worldwide can build, repair, and scale clean solar mobility without vendor lock-in.
          </p>
          <div class="founder-links">
            <a href="https://www.bankontheclimate.com" target="_blank" rel="noopener" class="text-link-coral">Visit bankontheclimate.com ↗</a>
            <a href="https://github.com/yamesAI/open-ebike-kit" target="_blank" rel="noopener" class="text-link-coral">GitHub Repository ↗</a>
            <a href="https://velo-solaire.com" target="_blank" rel="noopener" class="text-link-coral">Velo-Solaire Community ↗</a>
          </div>
        </div>
        <div class="founder-vehicles">
          <div class="vehicle-card">
            <span class="veh-tag tag-solar">NEW · SOLAR EXPEDITION</span>
            <h3>David’s Solar Recumbent Trike</h3>
            <p>3-wheel tadpole recumbent with Ackermann steering, 260 W overhead monocrystalline solar canopy, live sun irradiance physics, and Red Solo / Silver <em>Ibn Battuta</em> liveries.</p>
            <button class="btn-inline-coral" id="card-sim-trike">Open in MuJoCo Sim →</button>
          </div>
          <div class="vehicle-card">
            <span class="veh-tag tag-kit">v1 REFERENCE BUILD</span>
            <h3>26" Commuter E-Bike Kit</h3>
            <p>48 V geared rear hub motor, 13S Li-ion pack (54.6 V), unmodified VESC FOC controller, 8-magnet PAS, NC brake cutoffs, ESP32 / Pico 2 safety brain &amp; Pi Zero 2 W CO₂ logger.</p>
            <button class="btn-inline-coral" id="card-sim-bike">Open in MuJoCo Sim →</button>
          </div>
        </div>
      </section>

      <!-- Four Pillars Grid -->
      <section class="pillars-grid">
        <article class="pillar-card" data-nav="components">
          <div class="pillar-num">01</div>
          <h3>Separate Components &amp; BOM</h3>
          <p>All 22 modular parts from hub motors and VESC FOC controllers to 13S BMS packs, DC ≥ 60 V protection, and Raspberry Pi variants—with transparent verification badges.</p>
          <span class="pillar-link">Browse Components →</span>
        </article>
        <article class="pillar-card" data-nav="cad">
          <div class="pillar-num">02</div>
          <h3>CAD Drawings &amp; Printable STLs</h3>
          <p>Customize OpenSCAD parameters in your browser, inspect 3D geometry &amp; 2D ISO millimeter blueprints, and export <code>.scad</code>, <code>.stl</code>, and <code>.svg</code> drawings.</p>
          <span class="pillar-link">Open CAD Studio →</span>
        </article>
        <article class="pillar-card" data-nav="firmware">
          <div class="pillar-num">03</div>
          <h3>Firmware &amp; Open-Source Apps</h3>
          <p>Zero-code <code>config.h</code> builder for ESP32 &amp; Pico 2, browser flashing via ESP Web Tools, plus curated GitHub &amp; Hugging Face CAD/sim apps we build upon.</p>
          <span class="pillar-link">Configure Firmware &amp; Apps →</span>
        </article>
        <article class="pillar-card" data-nav="qc">
          <div class="pillar-num">04</div>
          <h3>Quality Control (QC) &amp; IP</h3>
          <p>Run 10 live automated safety &amp; firmware QC tests, complete the physical Pre-Ride QC Gate, and review MIT/GPL licenses &amp; defensive patent prior-art.</p>
          <span class="pillar-link">Open QC Center →</span>
        </article>
      </section>

      <div class="notice-strip">
        <strong>Safety &amp; Certification Notice:</strong> Open plans only — not certified and makes no claim of legal compliance in any jurisdiction. Always read <code>SAFETY.md</code> and obtain a qualified electrical/mechanical review before building or riding.
      </div>
    </div>
  `;

  root.querySelector('#cta-david-trike')?.addEventListener('click', () => nav.openSim('david_solar_trike', 'solo_red'));
  root.querySelector('#card-sim-trike')?.addEventListener('click', () => nav.openSim('david_solar_trike', 'solo_red'));
  root.querySelector('#cta-ebike-v1')?.addEventListener('click', () => nav.openSim('ebike_v1'));
  root.querySelector('#card-sim-bike')?.addEventListener('click', () => nav.openSim('ebike_v1'));
  root.querySelector('#cta-run-qc')?.addEventListener('click', () => nav.navigate('qc'));
  root.querySelectorAll<HTMLElement>('.pillar-card, .qs-step').forEach((card) => {
    card.addEventListener('click', () => nav.navigate(card.dataset.nav!));
  });
}

export function renderComponentsPage(root: HTMLElement, nav: PortalNavCallbacks): void {
  const categories: Array<'All' | ComponentCategory> = [
    'All',
    'Drive & Motor',
    'Controller & Power',
    'Battery & Protection',
    'Sensors & Safety',
    'Electronics & Dashboard',
    'MPPT Solar Add-On',
    '3D-Printed Mounts',
  ];
  let selectedCat: 'All' | ComponentCategory = 'All';
  let search = '';

  root.innerHTML = `
    <div class="editorial-wrap">
      <div class="page-head">
        <div>
          <div class="section-kicker">MODULAR BILL OF MATERIALS · BOM.CSV + SOLAR EXTENSION</div>
          <h1>Separate Components &amp; Subsystem Catalog</h1>
          <p>Every mechanical, electrical, safety, and solar component in the kit—structured for local sourcing, community workshops, and future product kits.</p>
        </div>
        <button id="btn-export-bom" class="btn-secondary-outline">Export BOM (.CSV)</button>
      </div>

      <div class="filter-bar">
        <div class="cat-pills" id="bom-cats"></div>
        <input type="search" id="bom-search" class="search-input" placeholder="Search parts, specs, VESC, Pico 2, MPPT..." />
      </div>

      <div class="bom-grid" id="bom-grid"></div>
    </div>
  `;

  const catWrap = root.querySelector('#bom-cats')!;
  const grid = root.querySelector('#bom-grid')!;
  const searchInp = root.querySelector<HTMLInputElement>('#bom-search')!;

  function draw() {
    catWrap.innerHTML = categories
      .map(
        (c) => `<button class="cat-pill ${c === selectedCat ? 'active' : ''}" data-cat="${c}">${c}</button>`
      )
      .join('');
    catWrap.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.addEventListener('click', () => {
        selectedCat = b.dataset.cat as 'All' | ComponentCategory;
        draw();
      });
    });

    const q = search.trim().toLowerCase();
    const filtered = BOM_ITEMS.filter((item) => {
      if (selectedCat !== 'All' && item.category !== selectedCat) return false;
      if (!q) return true;
      return (
        item.part.toLowerCase().includes(q) ||
        item.spec.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    grid.innerHTML = filtered
      .map(
        (item) => `
      <article class="bom-card">
        <div class="bom-card-top">
          <span class="bom-num">#${String(item.item).padStart(2, '0')} · ${item.category}</span>
          <span class="status-badge status-${item.status.toLowerCase()}">${item.status}</span>
        </div>
        <h3>${item.part} ${item.optional ? '<span class="opt-tag">Optional</span>' : ''}</h3>
        <div class="bom-spec">${item.spec}</div>
        <p class="bom-notes">${item.notes}</p>
        <div class="bom-foot">
          <span class="bom-price">Qty ${item.qty} · ${item.priceDisplay}</span>
          <div class="bom-actions">
            ${item.cadId ? `<button class="btn-mini-coral" data-cad="${item.cadId}">View CAD</button>` : ''}
            ${item.sourceUrl ? `<a href="${item.sourceUrl}" target="_blank" rel="noopener" class="btn-mini-link">Ref ↗</a>` : ''}
          </div>
        </div>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll<HTMLButtonElement>('button[data-cad]').forEach((btn) => {
      btn.addEventListener('click', () => nav.openCad(btn.dataset.cad as CadPartId));
    });
  }

  searchInp.addEventListener('input', () => {
    search = searchInp.value;
    draw();
  });

  root.querySelector('#btn-export-bom')?.addEventListener('click', () => {
    const header = 'item,qty,category,part,spec,price,status,notes\n';
    const rows = BOM_ITEMS.map(
      (i) =>
        `${i.item},${i.qty},"${i.category}","${i.part.replace(/"/g, '""')}","${i.spec.replace(/"/g, '""')}","${i.priceDisplay}","${i.status}","${i.notes.replace(/"/g, '""')}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'open-ebike-kit-bom.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  draw();
}

export function renderIpLegalPage(root: HTMLElement): void {
  root.innerHTML = `
    <div class="editorial-wrap">
      <div class="page-head">
        <div>
          <div class="section-kicker">OPEN-SOURCE HARDWARE GOVERNANCE · PRIOR ART · COMPLIANCE</div>
          <h1>Licensing, Patents &amp; Safety Governance</h1>
          <p>Keeping the Open E-Bike Kit permanently open, verifiable, and safe to build worldwide through transparent license boundaries and defensive prior-art publication.</p>
        </div>
      </div>

      <div class="disclaimer-box">
        <strong>Informational Engineering Documentation Only:</strong> This page tracks open-source licenses, public prior-art strategy, and patent search areas for engineering planning. It is <strong>not formal legal or patent counsel</strong>. Obtain a qualified patent attorney or regulatory compliance review before commercial manufacturing or public road certification.
      </div>

      <!-- 1. License Boundary Matrix -->
      <section class="doc-section">
        <h2>1. Software &amp; Hardware License Architecture</h2>
        <p class="section-desc">Clean separation between our permissive MIT hardware/firmware code and unmodified external GPL v3 VESC firmware.</p>
        <div class="table-scroll">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Subsystem / Module</th>
                <th>License</th>
                <th>Bundled?</th>
                <th>Scope &amp; Boundary Notes</th>
              </tr>
            </thead>
            <tbody>
              ${LICENSE_BOUNDARIES.map(
                (l) => `
                <tr>
                  <td><strong>${l.module}</strong></td>
                  <td><span class="pill-license-inline">${l.license}</span></td>
                  <td>${l.bundled}</td>
                  <td><div>${l.scope}</div><small class="muted-note">${l.notes}</small></td>
                </tr>
              `
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 2. Defensive Prior-Art Strategy -->
      <section class="doc-section">
        <h2>2. Defensive Prior-Art &amp; Open Hardware Protection</h2>
        <p class="section-desc">Rather than enclosing community mobility behind proprietary patents, every kit revision is publicly disclosed as dated prior art so no third party can patent or restrict it.</p>
        <div class="steps-grid">
          ${DEFENSIVE_PUBLICATION_STEPS.map(
            (s) => `
            <div class="step-card">
              <h3>${s.step}</h3>
              <p>${s.detail}</p>
            </div>
          `
          ).join('')}
        </div>
      </section>

      <!-- 3. Patent Landscape & FTO Reference -->
      <section class="doc-section">
        <h2>3. Patent Landscape &amp; Freedom-to-Operate (FTO) Reference</h2>
        <p class="section-desc">Key Cooperative Patent Classification (CPC) areas audited so our kit relies on commodity, expired, or established open prior-art designs.</p>
        <div class="table-scroll">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Technical Domain</th>
                <th>CPC Class</th>
                <th>FTO Posture</th>
                <th>Open Kit Approach</th>
                <th>Prior-Art Search</th>
              </tr>
            </thead>
            <tbody>
              ${PATENT_LANDSCAPE.map(
                (p) => `
                <tr>
                  <td><strong>${p.domain}</strong></td>
                  <td><code>${p.cpcCode}</code></td>
                  <td><span class="risk-pill ${p.riskLevel.startsWith('Low') ? 'risk-low' : 'risk-med'}">${p.riskLevel}</span></td>
                  <td>${p.openDesignApproach}</td>
                  <td><a href="${p.searchUrl}" target="_blank" rel="noopener" class="text-link-coral">Google Patents ↗</a></td>
                </tr>
              `
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 4. Safety & Regulatory Compliance -->
      <section class="doc-section">
        <h2>4. Regulatory &amp; Safety Standards Tracker (SAFETY.md)</h2>
        <div class="table-scroll">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Standard / Rule</th>
                <th>Region</th>
                <th>Core Requirement</th>
                <th>Current Kit Status</th>
              </tr>
            </thead>
            <tbody>
              ${SAFETY_COMPLIANCE_MATRIX.map(
                (s) => `
                <tr>
                  <td><strong>${s.standard}</strong></td>
                  <td>${s.region}</td>
                  <td>${s.requirement}</td>
                  <td>${s.kitStatus}</td>
                </tr>
              `
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

export function renderBuildGuidePage(root: HTMLElement, nav: PortalNavCallbacks): void {
  const CHECKLIST_KEY = 'open_ebike_kit_build_checks_v1';
  const saved: Record<string, boolean> = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');

  const checklistItems = [
    { id: 'c1', text: 'Print PETG or ASA mounts (never PLA) from the CAD Studio and verify clearances before mounting.' },
    { id: 'c2', text: 'Install torque arms on rear hub motor dropouts and confirm mechanical brakes stop the wheel under full load.' },
    { id: 'c3', text: 'Install main DC >= 60 V fuse (15 A ref.) and main anti-spark switch; verify polarity with a multimeter before connecting VESC.' },
    { id: 'c4', text: 'Flash unmodified GPL v3 VESC firmware via VESC Tool; set Battery Current Max = 4.58 A, Motor Current = 6 A, MOSFET cutoff 70–85 °C, App Timeout = 0.5 s.' },
    { id: 'c5', text: 'Flash MIT firmware to ESP32 (pio run -e esp32dev -t upload) or Pico 2 (pio run -e pico2 -t upload) after verifying pole pairs and wheel circumference.' },
    { id: 'c6', text: 'Wheel-off-the-ground bench test: verify NC brake cutoff cuts motor to 0 A immediately—including when unplugging either brake connector (open-wire fail-safe).' },
    { id: 'c7', text: 'Unplug VESC UART while running: verify FAULT "NO VESC" latches until power cycle, and VESC app timeout stops the hub.' },
    { id: 'c8', text: 'Optional Solar MPPT test: verify charger present enters CHARGE (0 A drive) and optional Pi Zero 2 W uses its own isolated 5 V buck.' },
  ];

  let lang: 'en' | 'es' | 'fr' = 'en';
  const safetyBannerByLang: Record<'en' | 'es' | 'fr', string> = {
    en: 'Read SAFETY.md first. This design needs a qualified review before anyone builds or rides it. Not certified; no claim of legal compliance.',
    es: 'Lee SAFETY.es.md primero. Este diseño necesita una revisión calificada antes de que alguien lo construya o conduzca. No está certificado.',
    fr: 'Lisez SAFETY.fr.md d’abord. Cette conception nécessite une revue qualifiée avant toute construction ou utilisation. Non certifié.',
  };

  root.innerHTML = `
    <div class="editorial-wrap">
      <div class="page-head">
        <div>
          <div class="section-kicker">WORKSHOP MANUAL · BUILD-GUIDE.MD &amp; WIRING.MD</div>
          <h1>Assembly, Wiring &amp; Safety Bench Checklist</h1>
          <p>Complete mechanical, VESC FOC, ESP32 / Raspberry Pi Pico 2, and MPPT solar integration workflow.</p>
        </div>
        <div class="lang-pills" id="build-lang">
          <button data-lang="en" class="active">EN</button>
          <button data-lang="es">ES</button>
          <button data-lang="fr">FR</button>
        </div>
      </div>

      <div class="disclaimer-box" id="build-safety-lang">${safetyBannerByLang.en}</div>

      <!-- Visual Wiring Architecture -->
      <section class="doc-section">
        <h2>Electrical &amp; Control Architecture (ESP32 &amp; Pico 2 Variants)</h2>
        <p class="section-desc">Safety-critical cutoffs run strictly on the microcontroller + VESC—never on the optional Raspberry Pi Zero 2 W Linux dashboard.</p>
        <div class="wiring-grid">
          <div class="wire-block">
            <span class="wire-tag">HIGH-POWER BUS (39–54.6 V DC)</span>
            <h4>13S Li-ion Pack + Smart BMS</h4>
            <ul>
              <li>14 AWG silicone leads &lt; 1 m, XT60 connectors</li>
              <li>Main Fuse: <strong>DC ≥ 60 V</strong> (15 A ref.; never 32 V blade fuse)</li>
              <li>Main Anti-Spark Switch (DC ≥ 60 V) → VESC FOC (≥ 60 V rated)</li>
              <li>VESC Phase A/B/C + 5-wire Hall → 48 V 250 W Geared Rear Hub</li>
            </ul>
          </div>
          <div class="wire-block">
            <span class="wire-tag">SAFETY BRAIN (3.3 V LOGIC · MIT)</span>
            <h4>ESP32 or Raspberry Pi Pico 2 (RP2350)</h4>
            <ul>
              <li>Dedicated 60 V→5 V Buck (BOM #9 — never shared with Pi Zero)</li>
              <li>VESC UART 115200 baud (ESP32 GPIO16/17 · Pico GP0/GP1)</li>
              <li>8-Magnet PAS Cadence (GPIO27 · GP2) &amp; NC Brakes L/R (GPIO25/26 · GP6/7)</li>
              <li>1.3" SH1106 OLED I2C + UP/DOWN/PWR buttons</li>
            </ul>
          </div>
          <div class="wire-block">
            <span class="wire-tag">OPTIONAL SOLAR &amp; TELEMETRY</span>
            <h4>MPPT Solar + Pi Zero 2 W Dashboard</h4>
            <ul>
              <li>PV Canopy/Panel → Boost MPPT (CV 54.6 V) → Default-Open Relay (<code>CHARGE_EN</code> + 10 kΩ pull-down)</li>
              <li>Separate 60 V→5 V ≥1.5 A Buck (BOM #21) → Pi Zero 2 W</li>
              <li>One-way UART <code>$EBK</code> NMEA telemetry → CSV log &amp; CO₂ estimate</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Interactive Bench Checklist -->
      <section class="doc-section">
        <div class="checklist-head">
          <h2>Interactive First Power-Up &amp; Workshop Checklist</h2>
          <span id="check-progress" class="pill-license-inline">0 / 8 Complete</span>
        </div>
        <div class="checklist-list" id="checklist-list"></div>
        <div class="checklist-foot">
          <button class="btn-primary-coral" id="build-open-sim">Test All Safety Faults in MuJoCo Sim →</button>
          <button class="btn-secondary-outline" id="build-open-cad">Download Printable Mounts (.STL) →</button>
        </div>
      </section>
    </div>
  `;

  const langWrap = root.querySelector('#build-lang')!;
  langWrap.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      lang = btn.dataset.lang as 'en' | 'es' | 'fr';
      langWrap.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      root.querySelector('#build-safety-lang')!.textContent = safetyBannerByLang[lang];
    });
  });

  const list = root.querySelector('#checklist-list')!;
  const progress = root.querySelector('#check-progress')!;

  function renderChecks() {
    const doneCount = checklistItems.filter((c) => saved[c.id]).length;
    progress.textContent = `${doneCount} / ${checklistItems.length} Complete`;
    list.innerHTML = checklistItems
      .map(
        (c) => `
      <label class="check-row ${saved[c.id] ? 'done' : ''}">
        <input type="checkbox" data-id="${c.id}" ${saved[c.id] ? 'checked' : ''} />
        <span>${c.text}</span>
      </label>
    `
      )
      .join('');

    list.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        saved[cb.dataset.id!] = cb.checked;
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved));
        renderChecks();
      });
    });
  }

  renderChecks();
  root.querySelector('#build-open-sim')?.addEventListener('click', () => nav.openSim('david_solar_trike'));
  root.querySelector('#build-open-cad')?.addEventListener('click', () => nav.openCad());
}

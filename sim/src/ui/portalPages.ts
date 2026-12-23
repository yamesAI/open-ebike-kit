// SPDX-License-Identifier: MIT
// Renders the editorial light-mode pages (inspired by bankontheclimate.com):
//   - Home / Mission & Kit Overview
//   - Modular Components & BOM Catalog
//   - Open Source, Patents, Prior Art & Safety Hub
//   - Interactive Build & Wiring Guide (EN / ES / FR)

import { BOM_ITEMS, type ComponentCategory } from '../data/bom';
import type { CadPartId } from '../data/cadParts';
import {
  renderHowItWorksGraphic,
  renderPartSvg,
  SIMPLE_PART_MAP,
} from '../data/simpleParts';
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
        <div class="hero-eyebrow">OPENSOURCEALTERNATIVEENERGY · MIT OPEN PLANS · BUILT IN ANY COUNTRY</div>
        <h1>Open-Source Alternative Energy Kits — Simple, Affordable, Built Anywhere.</h1>
        <p class="hero-lead">
          Economically viable, easy-to-build alternative-energy kits designed around generic, locally
          sourceable parts. The <strong>Open E-Bike Kit</strong> is our first reference example — and our
          browser 3D simulator is a side test lab so you can verify builds before buying hardware.
        </p>
        <div class="hero-actions">
          <button class="btn-primary-coral" id="cta-beginner">🌱 Complete Beginner? Start Here &amp; Shop Cards</button>
          <button class="btn-secondary-dark" id="cta-cad-builder">Build Piece-by-Piece in CAD</button>
          <button class="btn-secondary-outline" id="cta-build-guide">Read Build Guide (EN/ES/FR)</button>
          <button class="btn-secondary-outline" id="cta-bom">Browse Local Parts &amp; BOM</button>
          <button class="btn-secondary-outline" id="cta-test-sim">🧪 Test Builds in 3D Sim</button>
        </div>
        <div class="quick-start-strip">
          <div class="qs-step" data-nav="components"><strong>Step 1 · Source Locally</strong><span>Filter <code>BOM.csv</code> by <code>core</code> and use local equivalents in any country.</span></div>
          <div class="qs-step" data-nav="build"><strong>Step 2 · Print, Wire &amp; Flash</strong><span>Follow the simple EN / ES / FR build guide with OpenSCAD mounts and ESP32 / Pico 2 code.</span></div>
          <div class="qs-step" data-nav="qc"><strong>Step 3 · Verify &amp; Test Safely</strong><span>Run automated safety QC checks and test your setup in the optional 3D simulator.</span></div>
        </div>
      </section>

      <!-- Open Kits Catalog -->
      <section class="kits-section">
        <div class="section-kicker">ALL 3 LIVE OPEN KITS · UNIFIED HUB AVAILABLE</div>
        <h2>Start With a Live Reference Kit — Or Visit the All-Kits Landing Page</h2>
        <div class="kits-grid">
          <article class="vehicle-card">
            <span class="veh-tag tag-kit">KIT #1 · LIVE (48 V)</span>
            <h3>Open E-Bike &amp; Solar Conversion Kit</h3>
            <p>
              Turn any standard bicycle into a 250 W pedal-assist e-bike with optional solar charging.
              48 V geared hub motor, sealed BMS pack, VESC FOC controller, ESP32 or Pico 2 brain,
              fail-safe NC brakes, and PETG mounts.
            </p>
            <div class="kit-card-actions">
              <button class="btn-inline-coral" id="card-guide-bike">Build Guide →</button>
              <button class="btn-inline-coral" id="card-sim-bike">Test in 3D Sim →</button>
            </div>
          </article>

          <article class="vehicle-card">
            <span class="veh-tag tag-solar">KIT #2 · LIVE (THERMAL PCM)</span>
            <h3>Open Solar Cold Room Kit</h3>
            <p>
              Preserve 1–5 tons of farm produce off-grid using a low-cost salt-water ice-jug thermal
              battery instead of huge lithium packs. Includes 24h/48h thermal simulator, visual
              posters, and printable Shopkeeper Cards.
            </p>
            <div class="kit-card-actions">
              <a href="https://open-solar-coldroom-kit.yamesai.workers.dev/" target="_blank" rel="noopener" class="text-link-coral">Open Cold Room Sim ↗</a>
              <a href="https://github.com/yamesAI/open-solar-coldroom-kit" target="_blank" rel="noopener" class="text-link-coral">GitHub ↗</a>
            </div>
          </article>

          <article class="vehicle-card">
            <span class="veh-tag tag-template">KIT #3 · LIVE (12 V EASIEST)</span>
            <h3>Open Permaculture &amp; Biodiversity Hub</h3>
            <p>
              Safe 12 V solar soil moisture sensing, fail-safe drip irrigation valve, and privacy-safe
              bird &amp; pollinator acoustic biodiversity monitoring (SDG 2, 6, 13, 15). Great first
              build for total beginners.
            </p>
            <div class="kit-card-actions">
              <a href="https://open-permaculture-biohub-kit.yamesai.workers.dev/" target="_blank" rel="noopener" class="text-link-coral">Open BioHub Sim ↗</a>
              <a href="https://github.com/yamesAI/open-permaculture-biohub-kit" target="_blank" rel="noopener" class="text-link-coral">GitHub ↗</a>
            </div>
          </article>

          <article class="vehicle-card">
            <span class="veh-tag tag-solar">SOLAR EXPEDITION · LIVE</span>
            <h3>David’s Solar Recumbent Trike</h3>
            <p>
              3-wheel tadpole recumbent with a 260 W overhead monocrystalline solar canopy, Ackermann
              steering, and live sun-irradiance physics — inspired by David Ligouy’s 43,000 km across
              30 countries (<em>Bank on the Climate</em>).
            </p>
            <div class="kit-card-actions">
              <button class="btn-inline-coral" id="card-sim-trike">Test in 3D Sim →</button>
              <button class="btn-inline-coral" id="card-cad-solar">Solar Clamp CAD →</button>
              <a href="https://open-alternative-energy.yamesai.workers.dev/" target="_blank" rel="noopener" class="text-link-coral">All-Kits Hub ↗</a>
            </div>
          </article>
        </div>
      </section>

      <!-- Four Pillars Grid -->
      <section class="pillars-grid">
        <article class="pillar-card" data-nav="components">
          <div class="pillar-num">01</div>
          <h3>Country-Adaptable BOM</h3>
          <p>Core vs. optional parts, sourcing tiers, and local equivalents so builders in any country can price and source without vendor lock-in.</p>
          <span class="pillar-link">Browse Parts &amp; BOM →</span>
        </article>
        <article class="pillar-card" data-nav="cad">
          <div class="pillar-num">02</div>
          <h3>Parametric CAD &amp; Prints</h3>
          <p>Adjust OpenSCAD parameters in your browser, inspect 3D geometry &amp; 2D ISO millimeter blueprints, and export PETG/ASA-ready STLs.</p>
          <span class="pillar-link">Open CAD Studio →</span>
        </article>
        <article class="pillar-card" data-nav="firmware">
          <div class="pillar-num">03</div>
          <h3>Simple Firmware &amp; Apps</h3>
          <p>Zero-code <code>config.h</code> builder for ESP32 &amp; Pico 2, browser flashing via ESP Web Tools, and open-source companion tools.</p>
          <span class="pillar-link">Configure Firmware →</span>
        </article>
        <article class="pillar-card" data-nav="qc">
          <div class="pillar-num">04</div>
          <h3>Safety QC &amp; Open IP</h3>
          <p>Run 10 automated safety &amp; firmware QC tests, follow the physical power-up gate, and review MIT/GPL boundaries &amp; defensive prior art.</p>
          <span class="pillar-link">Open QC Center →</span>
        </article>
      </section>

      <!-- Community & Inspiration -->
      <section class="founder-band">
        <div class="founder-copy">
          <div class="section-kicker">COMMUNITY &amp; INSPIRATION</div>
          <h2>Rooted in Real-World Solar Mobility &amp; Open Sharing</h2>
          <p>
            Inspired by renewable energy engineer <strong>David Ligouy</strong> (<em>Bank on the Climate</em>),
            who has ridden over <strong>43,000 km across 30 countries on 5 continents</strong> on self-built
            solar recumbent trikes, <strong>OpenSourceAlternativeEnergy</strong> publishes every wiring
            diagram, firmware safety cutoff, printable mount, and local BOM so workshops anywhere can build,
            repair, and adapt clean energy hardware without proprietary lock-in.
          </p>
          <div class="founder-links">
            <a href="https://github.com/yamesAI/open-ebike-kit" target="_blank" rel="noopener" class="text-link-coral">GitHub Repository ↗</a>
            <a href="https://www.bankontheclimate.com" target="_blank" rel="noopener" class="text-link-coral">bankontheclimate.com ↗</a>
            <a href="https://velo-solaire.com" target="_blank" rel="noopener" class="text-link-coral">Velo-Solaire Community ↗</a>
          </div>
        </div>
        <div class="founder-vehicles">
          <div class="vehicle-card">
            <span class="veh-tag tag-kit">SIDE PROJECT · TEST LAB</span>
            <h3>3D MuJoCo Build Simulator</h3>
            <p>Want to test how a 250 W vs. 750 W motor, different battery voltage, or solar roof handles steep hills before buying parts? Launch the interactive 3D simulator anytime.</p>
            <button class="btn-inline-coral" id="card-open-lab">Launch 3D Test Lab →</button>
          </div>
        </div>
      </section>

      <div class="notice-strip">
        <strong>Safety &amp; Certification Notice:</strong> Open plans only — not certified and makes no claim of legal compliance in any jurisdiction. Always read <code>SAFETY.md</code> and obtain a qualified electrical/mechanical review before building or riding.
      </div>
    </div>
  `;

  root.querySelector('#cta-beginner')?.addEventListener('click', () => nav.navigate('beginner'));
  root.querySelector('#cta-cad-builder')?.addEventListener('click', () => nav.openCad());
  root.querySelector('#cta-build-guide')?.addEventListener('click', () => nav.navigate('build'));
  root.querySelector('#cta-bom')?.addEventListener('click', () => nav.navigate('components'));
  root.querySelector('#cta-test-sim')?.addEventListener('click', () => nav.openSim('ebike_v1'));
  root.querySelector('#card-guide-bike')?.addEventListener('click', () => nav.navigate('build'));
  root.querySelector('#card-sim-bike')?.addEventListener('click', () => nav.openSim('ebike_v1'));
  root.querySelector('#card-sim-trike')?.addEventListener('click', () => nav.openSim('david_solar_trike', 'solo_red'));
  root.querySelector('#card-cad-solar')?.addEventListener('click', () => nav.openCad('solar_canopy_clamp'));
  root.querySelector('#card-open-lab')?.addEventListener('click', () => nav.openSim('ebike_v1'));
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
  let viewMode: 'simple' | 'engineer' = 'simple';
  let simpleFilter: 'must_have' | 'all' | 'optional' = 'must_have';
  let selectedCat: 'All' | ComponentCategory = 'All';
  let search = '';

  root.innerHTML = `
    <div class="editorial-wrap">
      <div class="page-head">
        <div>
          <div class="section-kicker">PARTS GUIDE · SIMPLE PICTURES + FULL BOM</div>
          <h1>What Each Piece Does (Simple Picture Guide)</h1>
          <p>No engineering jargon required. Start with the <strong>Must-Have</strong> pieces to build a working bike in any country, or switch to Full Engineer BOM for exact numbers.</p>
        </div>
        <div class="page-head-actions">
          <button id="btn-go-cad-asm" class="btn-primary-coral">Build Piece-by-Piece in CAD →</button>
          <button id="btn-export-bom" class="btn-secondary-outline">Export BOM (.CSV)</button>
        </div>
      </div>

      ${renderHowItWorksGraphic()}

      <div class="parts-mode-bar">
        <div class="cad-mode-tabs" id="bom-view-tabs">
          <button data-v="simple" class="active">Simple Picture Guide</button>
          <button data-v="engineer">Full Engineer BOM (Specs)</button>
        </div>
        <input type="search" id="bom-search" class="search-input" placeholder="Search: battery, motor, sun, fuse, brain..." />
      </div>

      <div class="filter-bar" id="bom-filter-bar">
        <div class="cat-pills" id="bom-cats"></div>
      </div>

      <div class="bom-grid" id="bom-grid"></div>
    </div>
  `;

  const catWrap = root.querySelector('#bom-cats')!;
  const grid = root.querySelector('#bom-grid')!;
  const searchInp = root.querySelector<HTMLInputElement>('#bom-search')!;

  root.querySelector('#btn-go-cad-asm')?.addEventListener('click', () => nav.openCad());
  root.querySelectorAll<HTMLButtonElement>('#bom-view-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.v as 'simple' | 'engineer';
      root.querySelectorAll('#bom-view-tabs button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      draw();
    });
  });

  function draw() {
    if (viewMode === 'simple') {
      const mustCount = BOM_ITEMS.filter((i) => !i.optional).length;
      const optCount = BOM_ITEMS.filter((i) => i.optional).length;
      catWrap.innerHTML = `
        <button class="cat-pill ${simpleFilter === 'must_have' ? 'active' : ''}" data-sf="must_have">✅ Must-Have Pieces (${mustCount})</button>
        <button class="cat-pill ${simpleFilter === 'optional' ? 'active' : ''}" data-sf="optional">☀️ Optional Extras: Solar &amp; Diary (${optCount})</button>
        <button class="cat-pill ${simpleFilter === 'all' ? 'active' : ''}" data-sf="all">Show All (${BOM_ITEMS.length})</button>
      `;
      catWrap.querySelectorAll<HTMLButtonElement>('button[data-sf]').forEach((b) => {
        b.addEventListener('click', () => {
          simpleFilter = b.dataset.sf as 'must_have' | 'all' | 'optional';
          draw();
        });
      });
    } else {
      catWrap.innerHTML = categories
        .map(
          (c) => `<button class="cat-pill ${c === selectedCat ? 'active' : ''}" data-cat="${c}">${c}</button>`
        )
        .join('');
      catWrap.querySelectorAll<HTMLButtonElement>('button[data-cat]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedCat = b.dataset.cat as 'All' | ComponentCategory;
          draw();
        });
      });
    }

    const q = search.trim().toLowerCase();
    const filtered = BOM_ITEMS.filter((item) => {
      if (viewMode === 'simple') {
        if (simpleFilter === 'must_have' && item.optional) return false;
        if (simpleFilter === 'optional' && !item.optional) return false;
      } else if (selectedCat !== 'All' && item.category !== selectedCat) {
        return false;
      }
      if (!q) return true;
      const simple = SIMPLE_PART_MAP[item.item];
      return (
        item.part.toLowerCase().includes(q) ||
        item.spec.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (simple?.kidName.toLowerCase().includes(q) ?? false) ||
        (simple?.whatItDoes.toLowerCase().includes(q) ?? false) ||
        (simple?.whereToFind.toLowerCase().includes(q) ?? false)
      );
    });

    if (viewMode === 'simple') {
      grid.innerHTML = filtered
        .map((item) => {
          const simple = SIMPLE_PART_MAP[item.item];
          return `
            <article class="bom-card simple-part-card">
              <div class="simple-card-header">
                <div class="simple-svg-box">${simple ? renderPartSvg(simple.iconKey) : ''}</div>
                <div class="simple-card-title">
                  <span class="simple-badge ${item.optional ? 'badge-extra' : 'badge-must'}">
                    ${item.optional ? 'Optional Extra' : 'Must Have'} · Need ${item.qty}
                  </span>
                  <h3>${simple ? simple.kidName : item.part}</h3>
                </div>
              </div>
              <p class="simple-what-it-does">${simple ? simple.whatItDoes : item.notes}</p>
              <div class="simple-where"><strong>Where to get it:</strong> ${simple ? simple.whereToFind : 'Local or online shop'}</div>
              <details class="simple-eng-details">
                <summary>Engineer Details (Part #${item.item} · ${item.priceDisplay})</summary>
                <div class="simple-eng-body">
                  <div><strong>Technical Name:</strong> ${item.part}</div>
                  <div><strong>Spec:</strong> <code>${item.spec}</code></div>
                  <div><strong>Notes:</strong> ${item.notes}</div>
                </div>
              </details>
              <div class="bom-foot">
                <span class="bom-price">${item.priceDisplay}</span>
                <div class="bom-actions">
                  ${item.cadId ? `<button class="btn-mini-coral" data-cad="${item.cadId}">See 3D Part</button>` : ''}
                  ${item.sourceUrl ? `<a href="${item.sourceUrl}" target="_blank" rel="noopener" class="btn-mini-link">Example Link ↗</a>` : ''}
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    } else {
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
    }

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

// SPDX-License-Identifier: MIT
// Complete Beginner's Guide, Printable "Show This to the Shopkeeper" Cards,
// No-Code Firmware Install Flow (ESP Web Tools / Pico 2 UF2),
// and 30-Second Phone Photo Safety Check Prompt (#beginner).

import type { PortalNavCallbacks } from './portalPages';

type SkillLevel = 'beginner' | 'shop_help' | 'pro_check';

interface ShopkeeperCard {
  id: string;
  tier: 'core' | 'optional';
  store: string;
  title: string;
  qty: string;
  skill: SkillLevel;
  skillLabel: string;
  clerkScript: string;
  watchOut: string;
  reuseTip: string;
}

const SHOPKEEPER_CARDS: ShopkeeperCard[] = [
  {
    id: 'hub-motor',
    tier: 'core',
    store: '🏪 Local Bike / E-Bike Shop',
    title: '48 V Geared Rear Motor Wheel + Safety Brake Levers',
    qty: '1× wheel + 2× brake levers',
    skill: 'shop_help',
    skillLabel: '🟡 Local Bike Shop Help',
    clerkScript:
      'Hi, I need 1× 48 V, 250 W–350 W geared rear hub motor wheel (matching my bike tire size: 26", 27.5", or 700c) plus normally-closed (NC) brake cut-off levers or magnetic brake sensors.',
    watchOut:
      'DO NOT buy normally-open (NO) brake switches—our fail-safe design requires normally-closed (NC) switches so an unplugged wire stops the motor. Ask the shop to test with a meter.',
    reuseTip:
      'A used e-bike rear wheel or retired rental bike hub works great—ask a shop to spin-check the motor first.',
  },
  {
    id: 'battery-pack',
    tier: 'core',
    store: '🏪 Local E-Bike / Solar Battery Builder',
    title: '48 V Sealed Battery Pack (with Built-In Safety BMS & Charger)',
    qty: '1× sealed pack + matching charger',
    skill: 'pro_check',
    skillLabel: '🔴 Qualified Builder / Never DIY Raw Cells',
    clerkScript:
      'Hi, I need 1× sealed 48 V e-bike battery pack (13S Li-ion charging to 54.6 V, or 15S/16S LiFePO4) with a documented smart BMS safety board and matching charger.',
    watchOut:
      'NEVER buy an unlabeled pack without a BMS safety board, and NEVER try to weld or tape raw lithium cells together at home.',
    reuseTip:
      'Reputable local battery workshops often rebuild packs with graded second-life LFP/EV cells at lower cost.',
  },
  {
    id: 'main-fuse-switch',
    tier: 'core',
    store: '🏪 Solar / EV Electrical Shop',
    title: '60 V+ DC Main Safety Fuse (15 A) + ON/OFF Isolator Switch',
    qty: '1× fuse + holder, 1× DC switch',
    skill: 'pro_check',
    skillLabel: '🔴 Qualified Review Recommended',
    clerkScript:
      'Hi, I need 1× 15 A DC-rated fuse (rated 60 V DC or higher, MIDI/ANL/solar cartridge) with inline holder, plus 1× 60 V+ DC isolator switch or solar DC breaker.',
    watchOut:
      'DO NOT buy a regular 12 V / 32 V car blade fuse or house AC wall switch—they can arc and weld shut on 48 V DC.',
    reuseTip:
      'Surplus solar combiner boxes or decommissioned PV disconnects often have 60 V+ DC fuses and isolators.',
  },
  {
    id: 'vesc-controller',
    tier: 'core',
    store: '🏪 Online Robotics / E-Skate / Maker Shop',
    title: 'Speed Controller (VESC-Class FOC, 60 V+ Rated)',
    qty: '1× controller',
    skill: 'shop_help',
    skillLabel: '🟡 DIY with Care / Shop Help',
    clerkScript:
      'Hi, I need 1× open-source VESC 6 compatible motor controller rated 60 V or higher (such as a 75 V Flipsky 75100, MakerX, or Spintend) with a UART port.',
    watchOut:
      'DO NOT buy a controller rated below 60 V—a full 48 V battery sits at 54.6 V and will instantly destroy lower-voltage boards.',
    reuseTip:
      'Second-hand electric skateboard or e-scooter VESC controllers can be reused after checking connectors.',
  },
  {
    id: 'brain-screen',
    tier: 'core',
    store: '🏪 Local Electronics / Hobby Shop',
    title: 'Tiny Brain Board (ESP32 or Raspberry Pi Pico 2) + 1.3" OLED Screen',
    qty: '1× board + 1× 4-wire I2C screen + 3× push buttons',
    skill: 'beginner',
    skillLabel: '🟢 Anyone Can Do',
    clerkScript:
      'Hi, I need 1× ESP32 DevKit (with USB port and pins already soldered) OR 1× Raspberry Pi Pico 2 (RP2350), plus 1× 1.3" SH1106 (or 0.96" SSD1306) 4-wire I2C OLED display and 3× handlebar push buttons.',
    watchOut:
      'DO NOT buy a bare microchip without a USB port or pre-soldered header pins unless you already know how to solder.',
    reuseTip:
      'Any old school STEM Raspberry Pi Pico 2 or hobby ESP32 board works—both cost around $5–$7.',
  },
  {
    id: 'pas-sensor',
    tier: 'core',
    store: '🏪 Local Bike / E-Bike Shop',
    title: 'Pedal Magnet Disc & Sensor (Cadence PAS)',
    qty: '1× magnet ring + pickup sensor',
    skill: 'beginner',
    skillLabel: '🟢 Anyone Can Do',
    clerkScript:
      'Hi, I need 1× standard e-bike pedal assist (PAS) Hall-effect sensor with an 8-magnet (or 5–12 magnet) clip-on crank disc.',
    watchOut:
      'Make sure the disc fits your crank side (left or right). If you buy a 12-magnet disc, just select "12 Magnets" in our Firmware Customizer.',
    reuseTip:
      'Easy to salvage from any discarded e-bike bottom bracket.',
  },
  {
    id: 'buck-5v',
    tier: 'core',
    store: '🏪 Electronics / Solar Shop',
    title: 'Power Step-Down Box (60 V+ DC to 5 V, 1 A+)',
    qty: '1× DC-DC buck module',
    skill: 'shop_help',
    skillLabel: '🟡 DIY with Care / Shop Help',
    clerkScript:
      'Hi, I need 1× DC-DC step-down (buck) voltage converter with an input rated 60 V DC or higher (e.g., 48–72 V in) and a steady 5 V, 1 A+ output for my microcontroller.',
    watchOut:
      'DO NOT use a 12 V / 24 V car USB charger—plugging 54.6 V into a 24 V converter will make it pop and smoke.',
    reuseTip:
      '48 V telecom / PoE power converters or scrap e-scooter 48 V-to-5 V modules work if rated >= 60 V input.',
  },
  {
    id: 'wires-connectors',
    tier: 'core',
    store: '🏪 Hardware / Solar / Electrical Shop',
    title: 'Thick Copper Battery Wire (14 AWG / 2.5 mm²) + XT60 Plugs',
    qty: '2 m red/black wire + XT60/Anderson plugs + heat shrink',
    skill: 'pro_check',
    skillLabel: '🔴 Qualified Review Recommended',
    clerkScript:
      'Hi, I need 2 meters of flexible 14 AWG (2.0–2.5 mm²) red & black copper wire, XT60 or Anderson Powerpole plugs, thin 22–26 AWG signal wire, electrical tape, and heat-shrink tubing.',
    watchOut:
      'DO NOT use thin speaker wire for the battery or motor leads—thin wire overheats and can melt insulation.',
    reuseTip:
      'Heavy-gauge flexible copper wire from old UPS battery banks or solar cable offcuts works well once inspected.',
  },
  {
    id: 'mounts-3d',
    tier: 'core',
    store: '🏪 Local 3D Print Shop / FabLab / Hardware Store',
    title: 'Weatherproof Box & Handlebar Mounts (PETG or ASA)',
    qty: '1× set of brackets',
    skill: 'beginner',
    skillLabel: '🟢 Anyone Can Do',
    clerkScript:
      'Hi, please print these .STL files from my USB stick in outdoor PETG or ASA plastic (not PLA). Alternatively, I just need simple aluminum or PVC pipe clamps.',
    watchOut:
      'DO NOT print bike mounts in standard PLA plastic—it softens and warps in hot sunlight.',
    reuseTip:
      'No 3D printer nearby? Bend brackets from scrap aluminum strip, old bike inner-tube rubber shims, and hose clamps.',
  },
  {
    id: 'solar-mppt',
    tier: 'optional',
    store: '🏪 Off-Grid Solar Shop (Optional Add-On)',
    title: 'Boost Solar Charge Controller (MPPT) + 60 V+ Charge Relay',
    qty: '1× boost MPPT + 1× NO relay + 10 kΩ pull-down',
    skill: 'shop_help',
    skillLabel: '🟡 Optional Add-On (Skip Until Bike Rides!)',
    clerkScript:
      'Hi, I need 1× programmable boost MPPT solar charger (CTK-EV300 / MPT-7210A class) that can be set to 54.6 V CV for a 13S Li-ion pack, plus a normally-open 60 V+ DC solid-state relay.',
    watchOut:
      'Skip this entire add-on until your basic pedal-assist bike works safely. Always match the MPPT voltage cap to your battery BMS!',
    reuseTip:
      'Used solar-trike or off-grid MPPT gear works—always verify the voltage setpoint with a multimeter before connecting the pack.',
  },
];

const PHOTO_SAFETY_PROMPT = `I am a beginner building an open-source 48 V e-bike conversion kit and have NOT plugged in the battery yet. Please inspect my photo for dangerous mistakes before I turn on power:
1. Are any bare copper wire strands sticking out where they could touch a neighboring terminal?
2. Is the main 60 V+ DC fuse placed on the RED (+) battery lead close to the battery connector?
3. Do the RED (+) and BLACK (-) wires match the + and - markings on the 5 V step-down converter and speed controller?
4. Do you see anything loose, pinched by moving bike parts, or wired backward?
Give me a simple PASS or STOP checklist in plain everyday English.`;

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function renderBeginnerGuidePage(root: HTMLElement, nav: PortalNavCallbacks): void {
  let activeFilter: 'all' | SkillLevel = 'all';
  let includeOptional = false;

  const hasWebSerial = typeof navigator !== 'undefined' && 'serial' in navigator;

  root.innerHTML = `
    <div class="editorial-wrap beginner-page">
      <div class="page-head">
        <div>
          <div class="section-kicker">ZERO-EXPERIENCE START HERE · LOCAL SHOP CARDS · NO-CODE FLASHING</div>
          <h1>Beginner’s Guide &amp; Printable Shopkeeper Cards</h1>
          <p>
            Never wired anything before? Start here. Plain everyday language, printable cards to show real local
            shopkeepers, a no-code way to load the bike’s brain, and a 30-second phone photo safety check before you ever plug in power.
          </p>
        </div>
        <div class="ebike-head-actions no-print">
          <button type="button" class="btn-primary-coral" id="beg-print-cards">🖨️ Print / Save PDF Shop Cards</button>
          <button type="button" class="btn-secondary-outline" id="beg-open-sim">🧪 Test in 3D Sim →</button>
        </div>
      </div>

      <!-- Honest Safety Guard -->
      <div class="ebike-safety-banner" role="note">
        <strong>⚠️ Honest Safety First (Not Certified):</strong>
        These free open-source plans are <strong>not certified</strong>. Have a local bike mechanic or qualified technician inspect your brakes, battery, and 48&nbsp;V wiring before riding on public roads. Never build a raw lithium battery pack from loose cells at home—buy a sealed pack with a built-in BMS safety board.
      </div>

      <!-- Plain-English 5 Main Pieces + Visual Instruction Posters -->
      <section class="doc-section">
        <h2>1. Visual Instruction Posters &amp; The 5 Main Pieces</h2>
        <p class="section-desc">Tap any poster to open full-size or save to your phone—designed like an IKEA/iFixit sheet so you can see every wire before touching a tool:</p>

        <div class="ebike-poster-grid">
          <figure class="ebike-poster-card">
            <a href="./images/ebike-5-pieces-overview.jpg" target="_blank" rel="noopener" title="Open full-size overview graphic">
              <img src="./images/ebike-5-pieces-overview.jpg" alt="48V Electric Bicycle Conversion Kit beginner overview showing 5 numbered pieces: Motor Wheel, 48V Sealed Battery, 60V+ DC Fuse and Switch, Speed Controller, and Handlebar Brain with Brake Cut-Off and Pedal Magnet" loading="lazy" decoding="async" />
            </a>
            <figcaption>
              <strong>Diagram A · How the 5 Main Pieces Connect</strong> — Color-coded RED (+) &amp; BLACK (−) overview. <a href="./images/ebike-5-pieces-overview.jpg" target="_blank" rel="noopener" class="no-print">Open Full Size ↗</a>
            </figcaption>
          </figure>

          <figure class="ebike-poster-card">
            <a href="./images/ebike-step-by-step-guide.jpg" target="_blank" rel="noopener" title="Open full-size 4-step assembly sheet">
              <img src="./images/ebike-step-by-step-guide.jpg" alt="4-step beginner e-bike safety and assembly sheet: 1. 10-Min First Win over USB, 2. Fit Rear Wheel and 1-2mm Pedal Magnet Gap, 3. Wire With Battery Unplugged and 60V+ Fuse on Red Wire, 4. Safe Wheel-Off-Ground Brake Cut-Off Test" loading="lazy" decoding="async" />
            </a>
            <figcaption>
              <strong>Diagram B · 4-Step Safe Assembly Cheat Sheet</strong> — Print or save to your phone before wiring. <a href="./images/ebike-step-by-step-guide.jpg" target="_blank" rel="noopener" class="no-print">Open Full Size ↗</a>
            </figcaption>
          </figure>
        </div>

        <div class="ebike-5-grid no-print">
          <div class="ebike-5-item">
            <span class="ebike-5-num">1</span>
            <strong>The Muscle (Motor Wheel)</strong>
            <p>A normal rear bike wheel with a quiet electric motor sealed inside the center hub.</p>
          </div>
          <div class="ebike-5-item">
            <span class="ebike-5-num">2</span>
            <strong>The Fuel Tank (48 V Battery)</strong>
            <p>A sealed rechargeable pack with a built-in safety board (BMS) and matching charger.</p>
          </div>
          <div class="ebike-5-item">
            <span class="ebike-5-num">3</span>
            <strong>The Safety Weak-Link (Fuse)</strong>
            <p>A 60 V+ DC fuse on the red wire—if wires ever touch by mistake, it breaks first so nothing burns.</p>
          </div>
          <div class="ebike-5-item">
            <span class="ebike-5-num">4</span>
            <strong>The Gas Pedal Helper (Controller)</strong>
            <p>Takes energy from the battery and feeds smooth, controlled power to the rear wheel.</p>
          </div>
          <div class="ebike-5-item">
            <span class="ebike-5-num">5</span>
            <strong>The Tiny Brain ($5 Board)</strong>
            <p>Watches your pedals and brake levers. It only helps when you pedal and cuts power the instant you brake.</p>
          </div>
        </div>
      </section>

      <!-- Printable "Show This to the Shopkeeper" Cards -->
      <section class="doc-section" id="shopkeeper-cards-section">
        <div class="ebike-section-bar">
          <div>
            <h2>2. “Show This to the Shopkeeper” Sourcing Cards</h2>
            <p class="section-desc">
              Walk into a local bike shop, electrical store, or maker shop—or tap <strong>Copy Script</strong> to send via WhatsApp. Start with <strong>Core Parts</strong> first!
            </p>
          </div>
          <button type="button" class="btn-secondary-outline no-print" id="beg-print-inline">🖨️ Print Cards</button>
        </div>

        <div class="ebike-filter-bar no-print" role="group" aria-label="Filter shopping cards by skill level">
          <button type="button" class="ebike-filter-btn active" data-filter="all" aria-pressed="true">All Core Parts</button>
          <button type="button" class="ebike-filter-btn" data-filter="beginner" aria-pressed="false">🟢 Anyone Can Do</button>
          <button type="button" class="ebike-filter-btn" data-filter="shop_help" aria-pressed="false">🟡 Local Shop Help</button>
          <button type="button" class="ebike-filter-btn" data-filter="pro_check" aria-pressed="false">🔴 Qualified Review</button>
          <label class="ebike-opt-toggle">
            <input type="checkbox" id="beg-toggle-opt" />
            <span>Show Optional Solar Add-On</span>
          </label>
        </div>

        <div class="ebike-shop-grid" id="beg-shop-grid"></div>
      </section>

      <!-- No-Code Firmware Install Flow -->
      <section class="doc-section no-print" id="nocode-flasher-section">
        <h2>3. No-Code Brain Setup (USB Drag-and-Drop or Browser Flasher)</h2>
        <p class="section-desc">
          You do <strong>not</strong> need to learn programming to put software on the $5 brain board. Pick whichever board is easiest to buy near you:
        </p>

        <div class="ebike-flash-status ${hasWebSerial ? 'status-ok' : 'status-info'}">
          <span>${
            hasWebSerial
              ? '✅ Your current browser supports <strong>Web Serial</strong> (ready for 1-click ESP Web Tools flashing once a release binary is published).'
              : 'ℹ️ Web Serial is not active in this browser. Use desktop <strong>Chrome / Edge</strong> for ESP Web Tools, Android <strong>ESPFlash</strong> over USB OTG, or a <strong>Raspberry Pi Pico 2</strong> (works on any computer like a USB flash drive!).'
          }</span>
        </div>

        <div class="ebike-flash-grid">
          <article class="ebike-flash-card">
            <span class="ebike-skill-pill skill-beginner">Easiest · Zero Drivers</span>
            <h3>Option A: Raspberry Pi Pico 2 (Drag-and-Drop .UF2)</h3>
            <ol class="ebike-mini-steps">
              <li>Hold down the tiny white <code>BOOTSEL</code> button on the Pico 2.</li>
              <li>Plug it into any computer with a USB data cable, then let go.</li>
              <li>A drive named <code>RP2350</code> appears like a normal USB stick.</li>
              <li>Drag and drop the compiled <code>.uf2</code> file onto that drive—it reboots automatically!</li>
            </ol>
          </article>

          <article class="ebike-flash-card">
            <span class="ebike-skill-pill skill-shop_help">1-Click Browser · Chrome / Edge / Android</span>
            <h3>Option B: ESP32 Dev Board (ESP Web Tools / ESPFlash)</h3>
            <ol class="ebike-mini-steps">
              <li>Plug your ESP32 board into Chrome/Edge via a USB data cable (not a charge-only cable).</li>
              <li>Use <a href="https://esphome.github.io/esp-web-tools/" target="_blank" rel="noopener">ESP Web Tools ↗</a> (or the free Android <strong>ESPFlash</strong> app with a USB-OTG adapter) to flash a compiled <code>.bin</code> image in one click.</li>
              <li>Plug in the 4-wire OLED screen (<code>+</code> to <code>3.3V</code>, <code>-</code> to <code>GND</code>) to verify it lights up!</li>
            </ol>
          </article>
        </div>

        <div class="ebike-honest-note">
          <strong>📦 Pre-Compiled v1.0.0 Binaries Live!</strong> Ready-to-flash <code>open-ebike-kit-esp32-merged.bin</code> and <code>open-ebike-kit-pico2.uf2</code> releases are published on GitHub Releases and ready for 1-click browser flashing—zero coding required! Need custom wheel size or PAS magnet counts? Use our dropdown <code>config.h</code> customizer below.
          <div style="margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px;">
            <a href="https://open-alternative-energy.yamesai.workers.dev/#flasher" target="_blank" rel="noopener" class="btn-primary-coral" style="text-decoration:none;">⚡ Open 1-Click Browser Flasher ↗</a>
            <a href="https://github.com/yamesAI/open-ebike-kit/releases/tag/v1.0.0" target="_blank" rel="noopener" class="btn-secondary-outline" style="text-decoration:none;">⬇ Download v1.0.0 (.bin / .uf2) ↗</a>
            <button type="button" class="btn-secondary-outline" id="beg-go-firmware">Customize config.h →</button>
            <button type="button" class="btn-secondary-outline" id="beg-go-build">Full Wiring Guide →</button>
          </div>
        </div>
      </section>

      <!-- 5-Step Zero-Jargon Walkthrough -->
      <section class="doc-section no-print">
        <h2>4. 5-Step Weekend Walkthrough (With Safety Checkpoints)</h2>
        <p class="section-desc">Estimated time: 5–7 relaxed hours. Basic home tools: Phillips screwdriver, Allen/hex keys, wire cutters, electrical tape, zip ties, and a $10 voltage meter.</p>

        <div class="ebike-steps-list">
          <div class="ebike-step-card">
            <div class="ebike-step-head">
              <span class="ebike-step-badge">Step 1</span>
              <h3>10-Minute “First Win” (Before Buying Big Parts!)</h3>
              <span class="ebike-skill-pill skill-beginner">🟢 Anyone Can Do</span>
            </div>
            <p>Load the software onto your $5 ESP32 or Pico 2 brain board over USB and plug in the tiny 4-wire screen. <strong>✋ Stop &amp; Check:</strong> Does the screen light up and show text? Unplug USB before moving on.</p>
          </div>

          <div class="ebike-step-card">
            <div class="ebike-step-head">
              <span class="ebike-step-badge">Step 2</span>
              <h3>Fit the Motor Wheel, Safety Brakes &amp; Pedal Magnet</h3>
              <span class="ebike-skill-pill skill-shop_help">🟡 Local Bike Shop Recommended ($10–$20)</span>
            </div>
            <p>Swap your regular rear wheel for the motor rear wheel, install the normally-closed (NC) brake levers, and clip the pedal magnet disc onto your crank. <strong>✋ Stop &amp; Check:</strong> Spin the wheel by hand—no rubbing, and both brakes stop the wheel firmly.</p>
          </div>

          <div class="ebike-step-card">
            <div class="ebike-step-head">
              <span class="ebike-step-badge">Step 3</span>
              <h3>Connect Brain, Controller &amp; 60 V+ Fuse (Battery UNPLUGGED!)</h3>
              <span class="ebike-skill-pill skill-pro_check">🔴 Keep Battery Across the Room</span>
            </div>
            <p>Put the 60 V+ DC fuse and ON/OFF switch on the <strong>RED (+)</strong> battery wire right near the plug. Connect small signal wires using our color map and wrap every exposed metal joint in heat-shrink or tape. <strong>✋ Stop &amp; Check:</strong> Tug every wire gently; verify RED (+) never touches BLACK (−).</p>
          </div>

          <div class="ebike-step-card">
            <div class="ebike-step-head">
              <span class="ebike-step-badge">Step 4</span>
              <h3>📸 30-Second Phone Photo Safety Check (Before First Power-On!)</h3>
              <span class="ebike-skill-pill skill-beginner">🟢 Anyone Can Do</span>
            </div>
            <p>Before plugging in the battery for the first time, take <strong>one bright overhead photo</strong> of your wired controller, fuse, and battery connector. Send it to a knowledgeable friend or paste it into Gemini / any vision AI with the exact safety check prompt below:</p>

            <div class="ebike-photo-box">
              <pre id="beg-photo-prompt">${PHOTO_SAFETY_PROMPT}</pre>
              <div class="ebike-photo-actions">
                <button type="button" class="btn-primary-coral" id="beg-copy-prompt">📋 Copy Phone Photo Safety Prompt</button>
                <span class="ebike-copy-msg" id="beg-copy-status" aria-live="polite"></span>
              </div>
            </div>
          </div>

          <div class="ebike-step-card">
            <div class="ebike-step-head">
              <span class="ebike-step-badge">Step 5</span>
              <h3>Wheel-Off-the-Ground First Test (Never Sit on the Bike First!)</h3>
              <span class="ebike-skill-pill skill-shop_help">🟡 Safe Bench Test</span>
            </div>
            <p>Prop the rear wheel completely off the ground. Switch main power OFF, plug in battery, then switch ON. Spin the pedals by hand—the wheel should smoothly assist. <strong>Critical Fail-Safe Test:</strong> Squeeze a brake lever (motor must stop immediately), then unplug one brake plug (motor must refuse to spin!).</p>
          </div>
        </div>
      </section>

      <!-- Plain-English Troubleshooting -->
      <section class="doc-section no-print">
        <h2>5. Plain-English Troubleshooting (“If Something Goes Wrong”)</h2>
        <div class="ebike-faq-list">
          <details class="ebike-faq-item">
            <summary>Screen stays completely black when I flip the switch</summary>
            <p>Turn the main switch <strong>OFF</strong>. Check if the 60 V+ main fuse blew or if a wire slipped out of the 5 V step-down box. Test the 5 V output with your $10 voltage meter before reconnecting.</p>
          </details>
          <details class="ebike-faq-item">
            <summary>Screen turns on, but the motor refuses to help when I pedal</summary>
            <p>Check both brake lever plugs! Our fail-safe safety mode intentionally locks out the motor if a brake lever is stuck or a brake wire is unplugged.</p>
          </details>
          <details class="ebike-faq-item">
            <summary>Pedaling does nothing and no brake fault is shown</summary>
            <p>Slide the pedal magnet disc closer to the pickup sensor so the air gap is about the thickness of a coin (1–2 mm), and verify the magnet disc spins in the arrow direction.</p>
          </details>
          <details class="ebike-faq-item">
            <summary>Rear wheel spins backward when I pedal forward</summary>
            <p>Turn power OFF, then swap any two of the 3 thick motor wires—or run the motor auto-detect wizard in VESC Tool.</p>
          </details>
          <details class="ebike-faq-item">
            <summary>Anything smells hot, crackles, or sparks</summary>
            <p><strong>STOP immediately:</strong> flip the main DC switch OFF and unplug the battery pack. Do not try again until a qualified technician inspects the wiring and voltage ratings.</p>
          </details>
        </div>
      </section>
    </div>
  `;

  const renderCards = () => {
    const grid = root.querySelector<HTMLDivElement>('#beg-shop-grid')!;
    const filtered = SHOPKEEPER_CARDS.filter((c) => {
      if (!includeOptional && c.tier === 'optional') return false;
      if (activeFilter !== 'all' && c.skill !== activeFilter) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<p class="section-desc">No cards match this filter. Try switching to “All Core Parts”.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (c) => `
      <article class="ebike-shop-card">
        <div class="ebike-shop-top">
          <span class="ebike-store-tag">${c.store}</span>
          <span class="ebike-skill-pill skill-${c.skill}">${c.skillLabel}</span>
        </div>
        <h3>${c.title}</h3>
        <div class="ebike-qty-line">Quantity: <strong>${c.qty}</strong> · <span>${c.tier === 'core' ? 'CORE PART' : 'OPTIONAL ADD-ON'}</span></div>
        <div class="ebike-clerk-quote">
          <div class="ebike-clerk-label">🗣️ Show or read to the shopkeeper:</div>
          <p>“${c.clerkScript}”</p>
        </div>
        <div class="ebike-dont-buy">
          <strong>⛔ Watch out:</strong> ${c.watchOut}
        </div>
        <div class="ebike-reuse-line">
          <strong>♻️ Low-cost reuse:</strong> ${c.reuseTip}
        </div>
        <div class="ebike-card-foot no-print">
          <button type="button" class="btn-mini ebike-copy-card" data-card-id="${c.id}">📋 Copy Clerk Script</button>
        </div>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll<HTMLButtonElement>('.ebike-copy-card').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const card = SHOPKEEPER_CARDS.find((x) => x.id === btn.dataset.cardId);
        if (!card) return;
        const ok = await copyTextWithFallback(
          `${card.title} (${card.qty})\n${card.clerkScript}\nWatch out: ${card.watchOut}`
        );
        const orig = btn.textContent;
        btn.textContent = ok ? '✅ Copied!' : 'Copy failed — select text above';
        setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      });
    });
  };

  root.querySelectorAll<HTMLButtonElement>('.ebike-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = (btn.dataset.filter as 'all' | SkillLevel) || 'all';
      root.querySelectorAll<HTMLButtonElement>('.ebike-filter-btn').forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle('active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });
      renderCards();
    });
  });

  root.querySelector<HTMLInputElement>('#beg-toggle-opt')!.addEventListener('change', (e) => {
    includeOptional = (e.target as HTMLInputElement).checked;
    renderCards();
  });

  const triggerPrint = () => window.print();
  root.querySelector('#beg-print-cards')!.addEventListener('click', triggerPrint);
  root.querySelector('#beg-print-inline')!.addEventListener('click', triggerPrint);
  root.querySelector('#beg-open-sim')!.addEventListener('click', () => nav.openSim('ebike_v1'));
  root.querySelector('#beg-go-firmware')!.addEventListener('click', () => nav.navigate('firmware'));
  root.querySelector('#beg-go-build')!.addEventListener('click', () => nav.navigate('build'));

  root.querySelector('#beg-copy-prompt')!.addEventListener('click', async () => {
    const ok = await copyTextWithFallback(PHOTO_SAFETY_PROMPT);
    const status = root.querySelector('#beg-copy-status')!;
    status.textContent = ok
      ? '✅ Prompt copied! Paste it + your wiring photo into Gemini or send to a mechanic.'
      : 'Select the text above and copy manually.';
    setTimeout(() => {
      status.textContent = '';
    }, 4000);
  });

  renderCards();
}

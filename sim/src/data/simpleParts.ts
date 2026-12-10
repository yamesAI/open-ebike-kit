// SPDX-License-Identifier: MIT
// Grade-1-simple explanations, plain-English names, and crisp SVG graphics for every BOM item,
// plus a visual "How the Bike Works" overview diagram.

export interface SimplePartGuide {
  kidName: string;
  whatItDoes: string;
  whereToFind: string;
  iconKey:
    | 'motor_wheel'
    | 'muscle_box'
    | 'battery'
    | 'pedal_sensor'
    | 'brain_chip'
    | 'screen'
    | 'buttons'
    | 'power_reducer'
    | 'fuse'
    | 'switch'
    | 'solar_charger'
    | 'relay'
    | 'resistor'
    | 'wires'
    | 'printed_mount'
    | 'mini_computer'
    | 'sd_card'
    | 'solar_panel';
}

export const SIMPLE_PART_MAP: Record<number, SimplePartGuide> = {
  1: {
    kidName: 'Rear Hub Motor Wheel & Brake Levers',
    whatItDoes: 'Adds electric assist to the rear wheel and cuts motor power the instant you squeeze either brake.',
    whereToFind: 'Any local bicycle or e-bike shop',
    iconKey: 'motor_wheel',
  },
  2: {
    kidName: 'Motor Controller (VESC)',
    whatItDoes: 'Takes power from the battery and feeds it smoothly to the hub motor so acceleration stays controlled.',
    whereToFind: 'Online robotics or e-bike electronics shop',
    iconKey: 'muscle_box',
  },
  3: {
    kidName: 'High-Voltage Motor Controller (Alternative)',
    whatItDoes: 'Same job as the Motor Controller above, with extra voltage headroom for steep hills or hot climates.',
    whereToFind: 'Online robotics or e-bike electronics shop',
    iconKey: 'muscle_box',
  },
  4: {
    kidName: '48 V Battery Pack & Safety BMS',
    whatItDoes: 'Stores clean electricity for your ride, with a built-in protection board that prevents overcharging or shorts.',
    whereToFind: 'Local e-bike or solar battery builder',
    iconKey: 'battery',
  },
  5: {
    kidName: 'Pedal Assist Sensor (PAS)',
    whatItDoes: 'Detects when you are pedalling so the motor only assists while you pedal and cuts out when you coast.',
    whereToFind: 'Local e-bike shop or online',
    iconKey: 'pedal_sensor',
  },
  6: {
    kidName: 'Main Control Board (ESP32)',
    whatItDoes: 'Reads your pedals, buttons, and brakes, enforces safety cut-offs, and tells the motor controller how much assist to send.',
    whereToFind: 'Any local electronics or hobby shop',
    iconKey: 'brain_chip',
  },
  7: {
    kidName: 'Handlebar Display (1.3" OLED)',
    whatItDoes: 'Shows your live speed, battery level, and assist setting clearly on the handlebars.',
    whereToFind: 'Any local electronics shop',
    iconKey: 'screen',
  },
  8: {
    kidName: 'Handlebar Control Buttons (3×)',
    whatItDoes: 'Turns the system on or off and lets you step assist power up or down while riding.',
    whereToFind: 'Any hardware, motorcycle, or electronics shop',
    iconKey: 'buttons',
  },
  9: {
    kidName: '5 V Power Converter (Control Board)',
    whatItDoes: 'Steps the 48 V battery down to a steady 5 V to safely power the control board.',
    whereToFind: 'Any local electronics shop',
    iconKey: 'power_reducer',
  },
  10: {
    kidName: 'Main Safety Fuse & Holder',
    whatItDoes: 'Breaks the circuit immediately if a short occurs, protecting the battery and wiring from sparks or fire.',
    whereToFind: 'Local solar or EV electrical shop',
    iconKey: 'fuse',
  },
  11: {
    kidName: 'Main Power Switch (60 V+ DC)',
    whatItDoes: 'Physically disconnects the battery when parked or servicing the bike so nothing can power on unexpectedly.',
    whereToFind: 'Local solar or electrical supply shop',
    iconKey: 'switch',
  },
  12: {
    kidName: 'Solar Charge Controller (MPPT)',
    whatItDoes: 'Converts variable solar panel power into the exact 54.6 V needed to charge the battery safely.',
    whereToFind: 'Solar supply store or online',
    iconKey: 'solar_charger',
  },
  13: {
    kidName: 'Charge Control Relay',
    whatItDoes: 'Lets the control board safely connect or isolate the solar charger—defaults to OFF at startup.',
    whereToFind: 'Local electronics or solar shop',
    iconKey: 'relay',
  },
  14: {
    kidName: 'Charger Sense Resistors',
    whatItDoes: 'Safely scales charger voltage so the control board knows when a charger is plugged in and locks out the motor.',
    whereToFind: 'Any electronics shop (costs pennies)',
    iconKey: 'resistor',
  },
  15: {
    kidName: 'Power Cables & Connectors',
    whatItDoes: 'Flexible copper battery cables, quick-disconnect plugs, and signal wires linking every component.',
    whereToFind: 'Any local hardware or hobby shop',
    iconKey: 'wires',
  },
  16: {
    kidName: '3D-Printed Mounting Brackets',
    whatItDoes: 'Custom PETG/ASA brackets that mount the display, sensor, and controller box cleanly onto your frame.',
    whereToFind: 'Local 3D print shop (or simple metal/PVC brackets)',
    iconKey: 'printed_mount',
  },
  17: {
    kidName: 'Alternative Control Board (Pico 2)',
    whatItDoes: 'Runs the exact same firmware as the ESP32 (#6)—use whichever board is cheaper or easier to source locally.',
    whereToFind: 'Raspberry Pi resellers or electronics shops',
    iconKey: 'brain_chip',
  },
  18: {
    kidName: 'Ride Logger Computer (Pi Zero 2 W)',
    whatItDoes: 'Optional mini-computer that logs trips and estimates CO₂ saved. Not required to ride.',
    whereToFind: 'Raspberry Pi resellers',
    iconKey: 'mini_computer',
  },
  19: {
    kidName: 'Dashboard Screen (for Pi Zero)',
    whatItDoes: 'Optional screen to display live ride stats and CO₂ savings from the Ride Logger.',
    whereToFind: 'Electronics shop',
    iconKey: 'screen',
  },
  20: {
    kidName: 'microSD Storage Card',
    whatItDoes: 'Stores the operating system and saved ride logs for the optional Ride Logger.',
    whereToFind: 'Any phone or electronics store',
    iconKey: 'sd_card',
  },
  21: {
    kidName: 'Dedicated 5 V Converter (for Pi Zero)',
    whatItDoes: 'Gives the optional Ride Logger its own isolated power so it can never interrupt the bike’s safety controller.',
    whereToFind: 'Any electronics shop',
    iconKey: 'power_reducer',
  },
  22: {
    kidName: 'Solar Panel & Mounting Struts',
    whatItDoes: 'Captures sunlight while riding or parked to recharge your battery off-grid.',
    whereToFind: 'Local solar installer or online',
    iconKey: 'solar_panel',
  },
};

export function renderPartSvg(iconKey: SimplePartGuide['iconKey']): string {
  const icons: Record<SimplePartGuide['iconKey'], string> = {
    motor_wheel: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#1e293b" stroke-width="6"/>
        <circle cx="40" cy="40" r="24" fill="none" stroke="#94a3b8" stroke-width="2"/>
        <line x1="40" y1="16" x2="40" y2="64" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="16" y1="40" x2="64" y2="40" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="23" y1="23" x2="57" y2="57" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="57" y1="23" x2="23" y2="57" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="40" cy="40" r="13" fill="#ea580c"/>
        <path d="M42 31 L35 41 H40 L38 49 L45 39 H40 Z" fill="#fff"/>
      </svg>`,
    muscle_box: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="14" y="22" width="52" height="36" rx="6" fill="#334155"/>
        <rect x="20" y="16" width="40" height="8" rx="2" fill="#94a3b8"/>
        <line x1="26" y1="16" x2="26" y2="24" stroke="#475569" stroke-width="2"/>
        <line x1="35" y1="16" x2="35" y2="24" stroke="#475569" stroke-width="2"/>
        <line x1="45" y1="16" x2="45" y2="24" stroke="#475569" stroke-width="2"/>
        <line x1="54" y1="16" x2="54" y2="24" stroke="#475569" stroke-width="2"/>
        <path d="M42 29 L34 41 H40 L38 51 L46 39 H40 Z" fill="#facc15"/>
        <line x1="6" y1="34" x2="14" y2="34" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
        <line x1="6" y1="46" x2="14" y2="46" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <line x1="66" y1="32" x2="74" y2="32" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
        <line x1="66" y1="40" x2="74" y2="40" stroke="#10b981" stroke-width="3" stroke-linecap="round"/>
        <line x1="66" y1="48" x2="74" y2="48" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
    battery: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="14" y="22" width="48" height="36" rx="7" fill="#0f172a"/>
        <rect x="62" y="32" width="6" height="16" rx="2" fill="#64748b"/>
        <rect x="20" y="28" width="10" height="24" rx="2" fill="#10b981"/>
        <rect x="33" y="28" width="10" height="24" rx="2" fill="#10b981"/>
        <rect x="46" y="28" width="10" height="24" rx="2" fill="#34d399"/>
      </svg>`,
    pedal_sensor: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <circle cx="38" cy="42" r="22" fill="#1e293b"/>
        <circle cx="38" cy="42" r="8" fill="#e2e8f0"/>
        <circle cx="38" cy="25" r="3.5" fill="#38bdf8"/>
        <circle cx="50" cy="30" r="3.5" fill="#38bdf8"/>
        <circle cx="55" cy="42" r="3.5" fill="#38bdf8"/>
        <circle cx="50" cy="54" r="3.5" fill="#38bdf8"/>
        <circle cx="38" cy="59" r="3.5" fill="#38bdf8"/>
        <circle cx="26" cy="54" r="3.5" fill="#38bdf8"/>
        <circle cx="21" cy="42" r="3.5" fill="#38bdf8"/>
        <circle cx="26" cy="30" r="3.5" fill="#38bdf8"/>
        <rect x="58" y="18" width="14" height="18" rx="3" fill="#ea580c"/>
      </svg>`,
    brain_chip: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="20" y="18" width="40" height="44" rx="5" fill="#0369a1"/>
        <rect x="28" y="28" width="24" height="24" rx="3" fill="#0f172a"/>
        <circle cx="40" cy="40" r="5" fill="#38bdf8"/>
        <rect x="31" y="12" width="18" height="7" rx="2" fill="#cbd5e1"/>
        <g stroke="#94a3b8" stroke-width="2.5">
          <line x1="14" y1="26" x2="20" y2="26"/><line x1="14" y1="35" x2="20" y2="35"/>
          <line x1="14" y1="45" x2="20" y2="45"/><line x1="14" y1="54" x2="20" y2="54"/>
          <line x1="60" y1="26" x2="66" y2="26"/><line x1="60" y1="35" x2="66" y2="35"/>
          <line x1="60" y1="45" x2="66" y2="45"/><line x1="60" y1="54" x2="66" y2="54"/>
        </g>
      </svg>`,
    screen: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="12" y="18" width="56" height="40" rx="6" fill="#0f172a"/>
        <rect x="17" y="23" width="46" height="30" rx="3" fill="#0284c7"/>
        <text x="40" y="42" text-anchor="middle" fill="#fff" font-size="14" font-weight="800" font-family="sans-serif">22</text>
        <text x="40" y="50" text-anchor="middle" fill="#bae6fd" font-size="7" font-family="sans-serif">km/h</text>
        <rect x="34" y="58" width="12" height="8" rx="2" fill="#ea580c"/>
      </svg>`,
    buttons: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="12" y="24" width="56" height="32" rx="10" fill="#1e293b"/>
        <circle cx="25" cy="40" r="8" fill="#10b981"/>
        <circle cx="40" cy="40" r="8" fill="#38bdf8"/>
        <circle cx="55" cy="40" r="8" fill="#ef4444"/>
        <text x="25" y="43" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">+</text>
        <text x="40" y="43" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">-</text>
        <text x="55" y="43" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">ON</text>
      </svg>`,
    power_reducer: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="16" y="22" width="48" height="36" rx="6" fill="#0f766e"/>
        <text x="27" y="43" text-anchor="middle" fill="#fef08a" font-size="10" font-weight="800">48V</text>
        <path d="M36 40 H45 M42 36 L46 40 L42 44" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <text x="54" y="43" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">5V</text>
      </svg>`,
    fuse: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="10" y="28" width="60" height="24" rx="12" fill="#fee2e2" stroke="#ef4444" stroke-width="3"/>
        <rect x="10" y="28" width="16" height="24" rx="5" fill="#94a3b8"/>
        <rect x="54" y="28" width="16" height="24" rx="5" fill="#94a3b8"/>
        <path d="M26 40 Q33 32 40 40 T54 40" stroke="#dc2626" stroke-width="3" fill="none"/>
      </svg>`,
    switch: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="18" y="20" width="44" height="40" rx="8" fill="#1e293b"/>
        <circle cx="40" cy="40" r="14" fill="#ef4444"/>
        <path d="M40 31 V40" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path d="M34 35 A8 8 0 1 0 46 35" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`,
    solar_charger: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="14" y="20" width="52" height="40" rx="6" fill="#047857"/>
        <circle cx="30" cy="40" r="7" fill="#facc15"/>
        <path d="M41 40 H50 M47 36 L51 40 L47 44" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <rect x="54" y="33" width="7" height="14" rx="1.5" fill="#fff"/>
      </svg>`,
    relay: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="18" y="20" width="44" height="40" rx="6" fill="#2563eb"/>
        <circle cx="29" cy="44" r="4" fill="#fff"/>
        <circle cx="51" cy="44" r="4" fill="#fff"/>
        <line x1="29" y1="44" x2="49" y2="32" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`,
    resistor: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <line x1="8" y1="40" x2="72" y2="40" stroke="#94a3b8" stroke-width="4"/>
        <rect x="22" y="30" width="36" height="20" rx="8" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
        <rect x="30" y="31" width="4" height="18" fill="#dc2626"/>
        <rect x="38" y="31" width="4" height="18" fill="#2563eb"/>
        <rect x="46" y="31" width="4" height="18" fill="#16a34a"/>
      </svg>`,
    wires: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <path d="M12 30 C28 30, 30 22, 46 28" stroke="#ef4444" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M12 50 C28 50, 30 58, 46 52" stroke="#1e293b" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect x="46" y="22" width="22" height="36" rx="5" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>
        <circle cx="57" cy="33" r="4" fill="#92400e"/>
        <circle cx="57" cy="47" r="4" fill="#92400e"/>
      </svg>`,
    printed_mount: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="16" y="22" width="48" height="36" rx="5" fill="#ea580c"/>
        <rect x="22" y="28" width="36" height="24" rx="2" fill="#c2410c"/>
        <line x1="28" y1="22" x2="28" y2="58" stroke="#fed7aa" stroke-width="2"/>
        <line x1="40" y1="22" x2="40" y2="58" stroke="#fed7aa" stroke-width="2"/>
        <line x1="52" y1="22" x2="52" y2="58" stroke="#fed7aa" stroke-width="2"/>
      </svg>`,
    mini_computer: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <rect x="12" y="24" width="56" height="32" rx="4" fill="#15803d"/>
        <rect x="26" y="33" width="16" height="14" rx="2" fill="#1e293b"/>
        <circle cx="18" cy="30" r="2.5" fill="#facc15"/>
        <circle cx="62" cy="30" r="2.5" fill="#facc15"/>
        <circle cx="18" cy="50" r="2.5" fill="#facc15"/>
        <circle cx="62" cy="50" r="2.5" fill="#facc15"/>
        <rect x="48" y="34" width="10" height="12" rx="2" fill="#cbd5e1"/>
      </svg>`,
    sd_card: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <path d="M24 16 H50 L58 24 V64 H24 Z" fill="#1e293b"/>
        <rect x="30" y="42" width="22" height="14" rx="2" fill="#38bdf8"/>
        <rect x="29" y="20" width="4" height="10" fill="#facc15"/>
        <rect x="36" y="20" width="4" height="10" fill="#facc15"/>
        <rect x="43" y="20" width="4" height="10" fill="#facc15"/>
      </svg>`,
    solar_panel: `
      <svg viewBox="0 0 80 80" class="part-svg" aria-hidden="true">
        <circle cx="64" cy="16" r="8" fill="#facc15"/>
        <rect x="10" y="28" width="58" height="34" rx="4" fill="#1d4ed8" stroke="#cbd5e1" stroke-width="3"/>
        <line x1="29" y1="28" x2="29" y2="62" stroke="#93c5fd" stroke-width="1.5"/>
        <line x1="49" y1="28" x2="49" y2="62" stroke="#93c5fd" stroke-width="1.5"/>
        <line x1="10" y1="45" x2="68" y2="45" stroke="#93c5fd" stroke-width="1.5"/>
      </svg>`,
  };
  return icons[iconKey];
}

export function renderHowItWorksGraphic(): string {
  return `
    <div class="how-works-card">
      <div class="how-works-head">
        <div>
          <span class="section-kicker">SYSTEM OVERVIEW · PLAIN ENGLISH</span>
          <h2>How the Kit Works (6 Simple Steps)</h2>
          <p>Every part in the kit has one clear job. Follow the energy flow from charging to the rear wheel:</p>
        </div>
      </div>
      <div class="flow-diagram-grid">
        <div class="flow-step">
          <div class="flow-emoji">☀️</div>
          <strong>1. Power Source</strong>
          <span>Wall charger or <em>Solar Panel</em> charges the pack.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🔋</div>
          <strong>2. Battery Pack</strong>
          <span>Stores 48 V energy with built-in BMS protection.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🛡️</div>
          <strong>3. Fuse &amp; Switch</strong>
          <span>Stops shorts and safely disconnects power.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🧠</div>
          <strong>4. Control Board</strong>
          <span>Reads pedals, buttons, and brake cut-offs.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">⚡</div>
          <strong>5. Motor Controller</strong>
          <span>Sends smooth, capped power to the motor.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🚲</div>
          <strong>6. Hub Motor Wheel</strong>
          <span>Assists your pedalling up hills and headwinds.</span>
        </div>
      </div>
    </div>
  `;
}

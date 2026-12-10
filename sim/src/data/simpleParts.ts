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
    kidName: 'The Motor Wheel + Stop Levers',
    whatItDoes: 'Pushes the back wheel to help you ride, and stops the motor the second you squeeze the brakes.',
    whereToFind: 'Any local bicycle or e-bike shop',
    iconKey: 'motor_wheel',
  },
  2: {
    kidName: 'The Muscle Box (Motor Controller)',
    whatItDoes: 'Takes power from the battery and feeds it smoothly to the motor wheel so the bike starts gently.',
    whereToFind: 'Online robotics or e-bike electronics shop',
    iconKey: 'muscle_box',
  },
  3: {
    kidName: 'Extra-Strong Muscle Box (Optional)',
    whatItDoes: 'Same job as the Muscle Box above, just built extra tough for hotter weather or bigger hills.',
    whereToFind: 'Online robotics or e-bike electronics shop',
    iconKey: 'muscle_box',
  },
  4: {
    kidName: 'The Energy Tank (Battery Pack)',
    whatItDoes: 'Stores clean electricity to power your ride, with a built-in safety guard so it never overcharges.',
    whereToFind: 'Local e-bike or solar battery builder',
    iconKey: 'battery',
  },
  5: {
    kidName: 'The Pedal Counter (PAS Sensor)',
    whatItDoes: 'Watches your pedals spin so the motor only pushes when you are pedalling.',
    whereToFind: 'Local e-bike shop or online',
    iconKey: 'pedal_sensor',
  },
  6: {
    kidName: 'The Little Brain (ESP32)',
    whatItDoes: 'The tiny computer that listens to your pedals, buttons, and brakes, and tells the motor what to do.',
    whereToFind: 'Any local electronics or hobby shop',
    iconKey: 'brain_chip',
  },
  7: {
    kidName: 'The Handlebar Speed Screen',
    whatItDoes: 'Shows your speed, battery level, and how much motor help you picked—right on your handlebars.',
    whereToFind: 'Any local electronics shop',
    iconKey: 'screen',
  },
  8: {
    kidName: 'The 3 Handlebar Buttons',
    whatItDoes: 'Lets you turn the bike on or off, and press UP or DOWN to get more or less motor help.',
    whereToFind: 'Any hardware, motorcycle, or electronics shop',
    iconKey: 'buttons',
  },
  9: {
    kidName: 'Small Power Step-Down (For Brain)',
    whatItDoes: 'Shrinks the big battery power down to a gentle 5 V so the Little Brain does not get zapped.',
    whereToFind: 'Any local electronics shop',
    iconKey: 'power_reducer',
  },
  10: {
    kidName: 'The Safety Fuse',
    whatItDoes: 'Snaps off the power instantly if a wire ever shorts out, protecting you and the battery from sparks.',
    whereToFind: 'Local solar or EV electrical shop',
    iconKey: 'fuse',
  },
  11: {
    kidName: 'The Big On/Off Safety Switch',
    whatItDoes: 'Completely disconnects the battery when you park or work on the bike so nothing can turn on by mistake.',
    whereToFind: 'Local solar or electrical supply shop',
    iconKey: 'switch',
  },
  12: {
    kidName: 'The Sun Charger Box (MPPT)',
    whatItDoes: 'Turns sunlight from a solar panel into the exact right voltage to safely fill up your battery.',
    whereToFind: 'Solar supply store or online',
    iconKey: 'solar_charger',
  },
  13: {
    kidName: 'The Auto Charge Gate (Relay)',
    whatItDoes: 'Lets the Little Brain safely open or close the solar charger path—always OFF when the bike starts.',
    whereToFind: 'Local electronics or solar shop',
    iconKey: 'relay',
  },
  14: {
    kidName: 'Tiny Charger Checker (Resistors)',
    whatItDoes: 'Two tiny parts that safely tell the Little Brain when a charger is plugged in so the motor stays off.',
    whereToFind: 'Any electronics shop (costs pennies)',
    iconKey: 'resistor',
  },
  15: {
    kidName: 'Power Wires & Snap Plugs',
    whatItDoes: 'Thick, safe wires and easy-to-unplug connectors that link the battery, fuse, switch, and motor.',
    whereToFind: 'Any local hardware or hobby shop',
    iconKey: 'wires',
  },
  16: {
    kidName: '3D-Printed Plastic Holders',
    whatItDoes: 'Custom brackets that hold the screen, brain, sensor, and controller box neatly onto your bike frame.',
    whereToFind: 'Local 3D print shop (or make from metal/plastic)',
    iconKey: 'printed_mount',
  },
  17: {
    kidName: 'Alternate Little Brain (Pico 2)',
    whatItDoes: 'Does the exact same job as the ESP32 Brain (#6)—use whichever one is cheaper or easier to find near you.',
    whereToFind: 'Raspberry Pi resellers or electronics shops',
    iconKey: 'brain_chip',
  },
  18: {
    kidName: 'Ride Diary Computer (Pi Zero)',
    whatItDoes: 'An optional mini-computer that logs your trips and counts how much CO₂ you saved. Not needed to ride!',
    whereToFind: 'Raspberry Pi resellers',
    iconKey: 'mini_computer',
  },
  19: {
    kidName: 'Extra Screen for Ride Diary',
    whatItDoes: 'Shows your trip log and CO₂ savings if you added the optional Ride Diary Computer.',
    whereToFind: 'Electronics shop',
    iconKey: 'screen',
  },
  20: {
    kidName: 'Memory Card (For Ride Diary)',
    whatItDoes: 'Stores the software and your saved ride history on the optional Ride Diary Computer.',
    whereToFind: 'Any phone or electronics store',
    iconKey: 'sd_card',
  },
  21: {
    kidName: 'Separate Power Step-Down (For Pi)',
    whatItDoes: 'Gives the optional Ride Diary Computer its own power so it can never interrupt the bike’s safety brain.',
    whereToFind: 'Any electronics shop',
    iconKey: 'power_reducer',
  },
  22: {
    kidName: 'The Sun Roof (Solar Panel)',
    whatItDoes: 'Catches sunlight while you ride or park and turns it into free, clean electricity for your battery!',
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
          <span class="section-kicker">THE BIG PICTURE · NO JARGON</span>
          <h2>How an Electric Solar Bike Works (6 Simple Jobs)</h2>
          <p>Every piece in the kit does one simple job. Follow the arrows from sunlight or wall power to the wheel:</p>
        </div>
      </div>
      <div class="flow-diagram-grid">
        <div class="flow-step">
          <div class="flow-emoji">☀️</div>
          <strong>1. Catch Energy</strong>
          <span>Wall charger or <em>Sun Roof</em> fills the tank.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🔋</div>
          <strong>2. Store Energy</strong>
          <span>The <em>Energy Tank</em> (Battery) holds the power safely.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🛡️</div>
          <strong>3. Stay Safe</strong>
          <span>The <em>Safety Fuse &amp; Switch</em> stop sparks or shorts.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🧠</div>
          <strong>4. Think</strong>
          <span>The <em>Little Brain</em> checks your pedals &amp; brakes.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">⚡</div>
          <strong>5. Push Smoothly</strong>
          <span>The <em>Muscle Box</em> sends smooth power to the wheel.</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <div class="flow-emoji">🚲</div>
          <strong>6. Roll!</strong>
          <span>The <em>Motor Wheel</em> helps you cruise up hills!</span>
        </div>
      </div>
    </div>
  `;
}

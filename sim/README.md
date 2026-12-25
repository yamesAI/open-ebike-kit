# Open 48 V E-Bike & Solar Conversion Simulator (`sim/`)

**Live Portal:** https://open-ebike-kit.yamesai.workers.dev/  
**Unified 5-Kit Hub & 1-Click Firmware Flasher:** https://open-alternative-energy.yamesai.workers.dev/

Interactive browser physics & 3D bicycle/trike conversion simulator for **Kit 01 (`yamesAI/open-ebike-kit`)**. Lets complete beginners and bike mechanics test motor power, hill grade, battery range, optional solar canopy charging, cadence PAS assist, and fail-safe brake cut-offs *before* buying a single part.

![5-Piece E-Bike Overview](public/images/ebike-5-pieces-overview.jpg)

---

## Features

- **3D Interactive Scene (`src/scene/`)** — Visualizes bicycle/solar-trike frame, rear geared hub motor wheel, sealed 48 V battery pack, VESC controller, and handlebar brain.
- **Live Virtual OLED & Telemetry Chart** — Replicates the exact `128×64` handlebar OLED readout (`PAS` level, speed, battery volts, watts, fault status) and rolling power trace.
- **Physics & Range Engine (`src/sim/`)** — Models aerodynamic drag, rolling resistance, slope grade (`m g sin θ`), hub motor efficiency, battery Wh draw, solar MPPT harvest, and UN SDG 7 / SDG 13 modeled CO₂e avoidance (`verified: false`).
- **Illustrated Beginner Posters & Printable Shopkeeper Cards** — Embedded 16:9 IKEA/iFixit posters (`public/images/ebike-*.jpg`), phone photo safety prompt, and neighborhood bike-shop scripts.

---

## Quick Start (Local Development)

```bash
cd sim
npm ci
npm run dev      # http://localhost:5173
```

## Verification & Build

```bash
npm test         # Run Node unit tests for physics & range calculations
npm run build    # TypeScript strict check + Vite production bundle (dist/)
```

## Deploying to Cloudflare Workers

Configured via [`wrangler.jsonc`](wrangler.jsonc) as a static edge asset bundle (`./dist`):

```bash
npx wrangler deploy
```

> **Safety Notice:** Educational simulation only (`UNVERIFIED`). Always use a sealed BMS 48 V pack, a `≥ 60 V` DC fuse on the red `+` lead, Normally-Closed brake cut-offs, and test wheel-off-ground first. See [`../SAFETY.md`](../SAFETY.md).

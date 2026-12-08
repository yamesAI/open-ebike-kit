// SPDX-License-Identifier: MIT
// Curated, verified open-source GitHub & Hugging Face apps, firmwares, CAD tools,
// and AI models we can integrate and build upon for the Open E-Bike Kit ecosystem.

export interface EcosystemProject {
  name: string;
  platform: 'GitHub' | 'Hugging Face' | 'Open Web';
  category: 'Firmware & Controllers' | 'Web Flasher & Tools' | '3D CAD & AI Design' | 'Simulation & Solar';
  license: string;
  url: string;
  whatItDoes: string;
  howWeUseIt: string;
}

export const ECOSYSTEM_PROJECTS: EcosystemProject[] = [
  {
    name: 'OpenSourceEBike / EBike_EScooter_modular_DIY',
    platform: 'GitHub',
    category: 'Firmware & Controllers',
    license: 'Open Source',
    url: 'https://github.com/OpenSourceEBike/EBike_EScooter_modular_DIY',
    whatItDoes: 'Modular ESP32 + VESC e-bike/e-scooter firmware & hardware ecosystem replacing locked proprietary controllers.',
    howWeUseIt: 'Reference architecture for expanding our ESP32/Pico 2 brain to support CAN-bus torque sensors and wireless displays.',
  },
  {
    name: 'VESC Project (vedderb/bldc & VESC Tool)',
    platform: 'GitHub',
    category: 'Firmware & Controllers',
    license: 'GPL v3 (External)',
    url: 'https://github.com/vedderb/bldc',
    whatItDoes: 'The gold-standard open-source FOC motor controller firmware with auto motor detection, thermal cutoffs, and UART/CAN control.',
    howWeUseIt: 'Runs unmodified on the kit’s ≥60 V controller; our MIT board communicates safely over its public UART protocol.',
  },
  {
    name: 'OpenSourceEBike / TSDZ2-Smart-EBike',
    platform: 'GitHub',
    category: 'Firmware & Controllers',
    license: 'GPL v3',
    url: 'https://github.com/OpenSourceEBike/TSDZ2-Smart-EBike',
    whatItDoes: 'Community-proven open firmware for TongSheng TSDZ2 mid-drive torque-sensing motors.',
    howWeUseIt: 'Blueprint for adding an optional mid-drive torque-sensor conversion kit alongside our rear hub v1 kit.',
  },
  {
    name: 'ESP Web Tools (esphome/esp-web-tools)',
    platform: 'GitHub',
    category: 'Web Flasher & Tools',
    license: 'Apache 2.0',
    url: 'https://github.com/esphome/esp-web-tools',
    whatItDoes: 'Flashes compiled ESP32 firmware straight from Chrome/Edge via USB Web Serial—zero IDE or PlatformIO install required.',
    howWeUseIt: 'Ideal next integration: add a 1-click "Flash ESP32 from Browser" button right on our Firmware page for beginners.',
  },
  {
    name: 'OpenSCAD Playground & openscad-wasm',
    platform: 'GitHub',
    category: '3D CAD & AI Design',
    license: 'GPL v2 / MIT',
    url: 'https://github.com/openscad/openscad-playground',
    whatItDoes: 'Official WebAssembly build of OpenSCAD that compiles arbitrary .scad scripts into exact watertight STLs directly in the browser.',
    howWeUseIt: 'Can power full live OpenSCAD compilation in our CAD Studio so custom brackets never need a desktop OpenSCAD install.',
  },
  {
    name: 'prithivMLmods/OpenSCAD-Code-Qwen3.5-Preview',
    platform: 'Hugging Face',
    category: '3D CAD & AI Design',
    license: 'Open Weights',
    url: 'https://huggingface.co/prithivMLmods/OpenSCAD-Code-Qwen3.5-Preview',
    whatItDoes: 'Open-weight AI model fine-tuned on OpenSCAD 3D CAD generation (paired with Chunjiang-Intelligence/OpenSCAD_3D_SFT dataset).',
    howWeUseIt: 'Lets workshop builders describe a custom frame tube or battery mount in plain English and generate ready-to-print .scad code.',
  },
  {
    name: 'Google DeepMind MuJoCo WASM (@mujoco/mujoco)',
    platform: 'GitHub',
    category: 'Simulation & Solar',
    license: 'Apache 2.0',
    url: 'https://github.com/google-deepmind/mujoco/tree/main/wasm',
    whatItDoes: 'Official real-time rigid-body physics engine compiled to WebAssembly—already powering both bikes on this site!',
    howWeUseIt: 'Powers our 26" conversion bike and David’s 3-wheel solar recumbent trike with real contact mechanics in every browser.',
  },
  {
    name: 'LeRobot MuJoCo Spaces & Menagerie Viewer',
    platform: 'Hugging Face',
    category: 'Simulation & Solar',
    license: 'Apache 2.0',
    url: 'https://huggingface.co/spaces/lerobot/so101-tabletop-mujoco',
    whatItDoes: 'Interactive browser-based MuJoCo simulation Spaces and GLB viewers on Hugging Face.',
    howWeUseIt: 'Great template for mirroring our Open E-Bike MuJoCo Simulator onto Hugging Face Spaces for global discoverability.',
  },
  {
    name: 'mircopergreffi / ebike-simulator',
    platform: 'GitHub',
    category: 'Simulation & Solar',
    license: 'MIT',
    url: 'https://github.com/mircopergreffi/ebike-simulator',
    whatItDoes: 'Lightweight e-bike speed, grade, acceleration, and range energy calculator.',
    howWeUseIt: 'Cross-check reference for validating our MuJoCo aero drag, rolling resistance, and hill-climb energy curves.',
  },
  {
    name: 'Velo-Solaire & Bank on the Climate',
    platform: 'Open Web',
    category: 'Simulation & Solar',
    license: 'Community Open',
    url: 'https://www.bankontheclimate.com',
    whatItDoes: 'David Ligouy’s global solar-trike campaign and Velo-Solaire’s open solar-bike design guides.',
    howWeUseIt: 'The founding inspiration and community workshop network for deploying open solar e-bike kits worldwide.',
  },
];

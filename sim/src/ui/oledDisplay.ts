// SPDX-License-Identifier: MIT
// Renders the 1.3" SH1106 128x64 OLED handlebar display + real-time telemetry sparkline chart.

import type { ControllerFault, ControllerState } from '../sim/controller';

export interface OledViewData {
  speedKmh: number;
  assistLevel: number;
  state: ControllerState;
  fault: ControllerFault;
  packVoltage: number;
  soc: number;
  batteryCurrent: number;
  motorCurrent: number;
  cadenceRpm: number;
  brake: boolean;
  solarW: number;
}

export class OledDisplay {
  private ctx: CanvasRenderingContext2D;
  private w: number;
  private h: number;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create 2D context for OLED');
    this.ctx = ctx;
    this.w = canvas.width;
    this.h = canvas.height;
  }

  public render(d: OledViewData): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#030811';
    ctx.fillRect(0, 0, this.w, this.h);

    if (d.state === 'OFF') {
      ctx.fillStyle = '#1e3a4c';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OPEN-EBIKE-KIT v1', this.w / 2, 54);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText('SYSTEM OFF · PRESS PWR', this.w / 2, 76);
      ctx.textAlign = 'left';
      return;
    }

    // Top yellow-zone bar (classic dual-color 1.3" SH1106 look)
    ctx.fillStyle = d.state === 'FAULT' ? '#fb7185' : '#fde047';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    const topLabel = d.state === 'FAULT' ? `FAULT: ${d.fault}` : `${d.state}${d.brake ? ' [BRK]' : ''}`;
    ctx.fillText(topLabel, 8, 16);

    // Battery bar icon (top right)
    const bx = 192;
    const by = 5;
    const bw = 50;
    const bh = 13;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx + bw, by + 3, 4, 7);
    const fillW = Math.max(0, Math.min(1, d.soc)) * (bw - 4);
    ctx.fillRect(bx + 2, by + 2, fillW, bh - 4);

    // Divider
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(this.w, 24);
    ctx.stroke();

    // Big Speed Readout (cyan OLED pixels)
    ctx.fillStyle = '#38e8ff';
    ctx.font = 'bold 42px "JetBrains Mono", monospace';
    ctx.fillText(d.speedKmh.toFixed(1).padStart(4, ' '), 6, 72);
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('km/h', 114, 72);

    // PAS Assist Level Bars (right side)
    ctx.fillStyle = '#38e8ff';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText(`PAS ${d.assistLevel}`, 196, 40);
    for (let i = 1; i <= 5; i++) {
      const barH = 7 + i * 4;
      const x = 186 + (i - 1) * 12;
      const y = 74 - barH;
      if (i <= d.assistLevel) {
        ctx.fillStyle = '#38e8ff';
        ctx.fillRect(x, y, 8, barH);
      } else {
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, 8, barH);
      }
    }

    // Bottom status line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 88);
    ctx.lineTo(this.w, 88);
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`${d.packVoltage.toFixed(1)}V`, 8, 105);
    ctx.fillText(`${d.batteryCurrent.toFixed(1)}A`, 66, 105);
    ctx.fillText(`MOT ${d.motorCurrent.toFixed(1)}A`, 124, 105);
    ctx.fillText(`${Math.round(d.cadenceRpm)}rpm`, 204, 105);

    if (d.solarW > 1) {
      ctx.fillStyle = '#fde047';
      ctx.fillText(`SOLAR MPPT +${Math.round(d.solarW)}W`, 8, 121);
    } else {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.7)';
      const pct = Math.round(d.soc * 100);
      ctx.fillText(`13S PACK ${pct}% · ${Math.round(d.packVoltage * d.batteryCurrent)}W`, 8, 121);
    }
  }
}

export class TelemetryChart {
  private ctx: CanvasRenderingContext2D;
  private w: number;
  private h: number;
  private speeds: number[] = [];
  private powers: number[] = [];
  private maxSamples = 140;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create 2D context for telemetry chart');
    this.ctx = ctx;
    this.w = canvas.width;
    this.h = canvas.height;
  }

  public push(speedKmh: number, powerW: number): void {
    this.speeds.push(speedKmh);
    this.powers.push(Math.max(0, powerW));
    if (this.speeds.length > this.maxSamples) {
      this.speeds.shift();
      this.powers.shift();
    }
  }

  public reset(): void {
    this.speeds = [];
    this.powers = [];
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // Reference limit lines: 25 km/h (max scale 32 km/h) and 250 W (max scale 320 W)
    const yLimit = this.h - (25 / 32) * (this.h - 10) - 5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, yLimit);
    ctx.lineTo(this.w, yLimit);
    ctx.stroke();
    ctx.setLineDash([]);

    if (this.speeds.length < 2) return;

    const dx = this.w / (this.maxSamples - 1);

    // Power curve (0..320 W)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < this.powers.length; i++) {
      const x = i * dx;
      const y = this.h - Math.min(1, this.powers[i] / 320) * (this.h - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Speed curve (0..32 km/h)
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < this.speeds.length; i++) {
      const x = i * dx;
      const y = this.h - Math.min(1, this.speeds[i] / 32) * (this.h - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

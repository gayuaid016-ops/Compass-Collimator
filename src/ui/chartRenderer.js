import { GAME_CONFIG } from '../config.js';

/**
 * Renders the animated cartographer sea chart, ocean depths, rhumb lines,
 * bathymetric contours, wave crests, and nautical boundary markers.
 */
export class ChartRenderer {
  constructor() {
    this.motes = Array.from({ length: 42 }, (_, idx) => ({
      x: ((idx * 173) % 1160) + 60,
      y: ((idx * 97) % 540) + 90,
      r: 0.9 + (idx % 4) * 0.45,
      speed: 8 + (idx % 5) * 4,
      phase: idx * 0.7,
    }));
  }

  render(ctx, time, stormIntensity = 0) {
    const { worldWidth: w, worldHeight: h, chartBounds: b, colors } = GAME_CONFIG;

    // Ocean depth backdrop
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, stormIntensity > 0 ? '#0b345c' : '#0d3b66');
    bgGrad.addColorStop(0.55, colors.oceanDeep);
    bgGrad.addColorStop(1, colors.abyss);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Bathymetric depth contours
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 243, 255, 0.06)';
    ctx.lineWidth = 1.25;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const baseY = 175 + i * 125;
      for (let x = b.left; x <= b.right; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.008 + i * 1.4 + time * 0.25) * 18 +
          Math.cos(x * 0.017 - i) * 9;
        if (x === b.left) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Animated ocean swells
    ctx.strokeStyle = 'rgba(29, 211, 176, 0.085)';
    ctx.lineWidth = 1.4;
    for (let row = 0; row < 6; row++) {
      const yBase = b.top + 55 + row * 92;
      ctx.beginPath();
      for (let x = b.left; x <= b.right; x += 18) {
        const wave = Math.sin(x * 0.022 - time * (0.9 + row * 0.08) + row * 1.3) * 5.5;
        if (x === b.left) ctx.moveTo(x, yBase + wave);
        else ctx.lineTo(x, yBase + wave);
      }
      ctx.stroke();
    }

    // Cartographer latitude & longitude grid
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.09)';
    ctx.lineWidth = 1;
    ctx.font = '600 10px Consolas, monospace';
    ctx.fillStyle = 'rgba(232, 185, 76, 0.42)';

    const colStep = 146;
    let lonIndex = 0;
    for (let x = b.left; x <= b.right; x += colStep) {
      ctx.beginPath();
      ctx.moveTo(x, b.top);
      ctx.lineTo(x, b.bottom);
      ctx.stroke();
      if (x < b.right - 20) {
        ctx.fillText(`${48 - lonIndex * 4}°W`, x + 5, b.top + 14);
      }
      lonIndex++;
    }

    const rowStep = 110;
    let latIndex = 0;
    for (let y = b.top; y <= b.bottom; y += rowStep) {
      ctx.beginPath();
      ctx.moveTo(b.left, y);
      ctx.lineTo(b.right, y);
      ctx.stroke();
      if (y < b.bottom - 18) {
        ctx.fillText(`${24 - latIndex * 3}°N`, b.left + 6, y + 14);
      }
      latIndex++;
    }

    // Rhumb lines radiating from decorative chart roses
    this.drawChartRose(ctx, 210, 520, 74, time * 0.04);
    this.drawChartRose(ctx, 1080, 190, 62, -time * 0.03);

    // Floating bioluminescent sea motes
    for (const mote of this.motes) {
      const mx =
        b.left + ((mote.x - b.left + time * mote.speed) % (b.right - b.left));
      const my = mote.y + Math.sin(time * 1.4 + mote.phase) * 7;
      const alpha = 0.16 + 0.16 * Math.sin(time * 2 + mote.phase);
      ctx.fillStyle = `rgba(56, 243, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chart brass frame & boundary ticks
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.left, b.top, b.right - b.left, b.bottom - b.top);

    ctx.strokeStyle = 'rgba(56, 243, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.left + 4, b.top + 4, b.right - b.left - 8, b.bottom - b.top - 8);

    // Nautical scale bar
    const sx = b.right - 160;
    const sy = b.bottom - 18;
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 120, sy);
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx, sy + 5);
    ctx.moveTo(sx + 60, sy - 4);
    ctx.lineTo(sx + 60, sy + 4);
    ctx.moveTo(sx + 120, sy - 5);
    ctx.lineTo(sx + 120, sy + 5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 185, 76, 0.65)';
    ctx.fillText('0     50     100 NM', sx + 4, sy - 7);

    ctx.restore();
  }

  drawChartRose(ctx, cx, cy, radius, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    // Rhumb rays
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * (radius * 4.5), Math.sin(ang) * (radius * 4.5));
      ctx.stroke();
    }

    // Inner decorative star
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? radius * 0.92 : radius * 0.58;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }

    ctx.restore();
  }
}

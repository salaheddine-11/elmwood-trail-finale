import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export type AtmosphereMode = 'outdoor' | 'indoor';

export interface AtmosphereCanvasProps {
  intensity?: number;
  mode?: AtmosphereMode;
}

interface RainStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  windFactor: number;
  opacity: number;
  width: number;
  layer: 'far' | 'mid';
}

interface BokehDrop {
  x: number;
  y: number;
  radius: number;
  speed: number;
  driftX: number;
  opacity: number;
  warm: boolean; // warm streetlight tungsten vs pale silver moonlight
}

interface WindowBead {
  side: 'left' | 'right';
  offsetRatio: number; // 0..1 within edge band
  y: number;
  radius: number;
  speed: number;
  pauseFrames: number;
  wobblePhase: number;
  trailLen: number;
  opacity: number;
  warm: boolean;
}

interface StaticBead {
  side: 'left' | 'right';
  offsetRatio: number;
  yRatio: number;
  radius: number;
  opacity: number;
}

interface LightningState {
  active: boolean;
  startMs: number;
  anchorX: number; // 0.18..0.82
  peak1: number; // <= 0.09
  peak2: number; // <= 0.068
}

export const AtmosphereCanvas: React.FC<AtmosphereCanvasProps> = ({
  intensity = 1,
  mode = 'outdoor',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rainEnabled = useGameStore((s) => s.rainEnabled);

  useEffect(() => {
    if (!rainEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lightningTimer: number | null = null;
    let thunderDelayTimer: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const clampedIntensity = Math.max(0.15, Math.min(1.6, intensity));

    // --- Outdoor Multi-Depth Parallax Rain Pools ---
    const farCount = mode === 'outdoor' ? Math.floor(54 * clampedIntensity) : 0;
    const midCount = mode === 'outdoor' ? Math.floor(48 * clampedIntensity) : 0;
    const bokehCount =
      mode === 'outdoor' ? Math.max(4, Math.min(11, Math.round(7.5 * clampedIntensity))) : 0;

    const streaks: RainStreak[] = [
      // Far atmospheric drizzle mist streaks
      ...Array.from({ length: farCount }, (): RainStreak => ({
        x: Math.random() * (width + 140),
        y: Math.random() * height,
        len: 7 + Math.random() * 9,
        speed: 3.1 + Math.random() * 2.2,
        windFactor: 0.45 + Math.random() * 0.25,
        opacity: 0.025 + Math.random() * 0.042,
        width: 0.6,
        layer: 'far',
      })),
      // Mid crisp wind-slanted rain streaks with natural speed variance
      ...Array.from({ length: midCount }, (): RainStreak => ({
        x: Math.random() * (width + 180),
        y: Math.random() * height,
        len: 14 + Math.random() * 16,
        speed: 7.8 + Math.random() * 6.2,
        windFactor: 0.95 + Math.random() * 0.45,
        opacity: 0.055 + Math.random() * 0.085,
        width: 0.95,
        layer: 'mid',
      })),
    ];

    // Rare large ultra-soft foreground bokeh droplets catching warm streetlight / moonlight
    const bokehDrops: BokehDrop[] = Array.from({ length: bokehCount }, (): BokehDrop => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 5.5 + Math.random() * 8.5,
      speed: 11.5 + Math.random() * 7.5,
      driftX: -(1.4 + Math.random() * 1.4),
      opacity: 0.02 + Math.random() * 0.036,
      warm: Math.random() < 0.58,
    }));

    // --- Indoor Rainy Windowpane Edge Beads ---
    const beadCount =
      mode === 'indoor' ? Math.max(14, Math.min(34, Math.round(24 * Math.max(0.65, clampedIntensity)))) : 0;
    const windowBeads: WindowBead[] = Array.from({ length: beadCount }, (_, idx): WindowBead => ({
      side: idx % 2 === 0 ? 'left' : 'right',
      offsetRatio: Math.pow(Math.random(), 1.35), // concentrated gently near outer edge
      y: Math.random() * height,
      radius: 1.5 + Math.random() * 1.65,
      speed: 0.16 + Math.random() * 0.44,
      pauseFrames: Math.random() < 0.3 ? Math.floor(20 + Math.random() * 70) : 0,
      wobblePhase: Math.random() * Math.PI * 2,
      trailLen: 14 + Math.random() * 34,
      opacity: 0.075 + Math.random() * 0.08,
      warm: Math.random() < 0.5,
    }));

    const staticBeads: StaticBead[] =
      mode === 'indoor'
        ? Array.from({ length: 28 }, (_, idx): StaticBead => ({
            side: idx % 2 === 0 ? 'left' : 'right',
            offsetRatio: Math.pow(Math.random(), 1.45),
            yRatio: 0.04 + Math.random() * 0.92,
            radius: 0.9 + Math.random() * 1.25,
            opacity: 0.045 + Math.random() * 0.06,
          }))
        : [];

    // --- Rare Organic Distant Double-Pulse Horizon Lightning (Outdoor Only) ---
    const lightning: LightningState = {
      active: false,
      startMs: 0,
      anchorX: 0.5,
      peak1: 0.08,
      peak2: 0.055,
    };

    const scheduleNextLightning = (initial = false) => {
      if (mode !== 'outdoor') return;
      if (lightningTimer !== null) window.clearTimeout(lightningTimer);
      // Every ~22–45 seconds (initial 16–30s so arrival feels unhurried)
      const delayMs = initial
        ? 16000 + Math.random() * 14000
        : 22000 + Math.random() * 23000;
      lightningTimer = window.setTimeout(() => {
        if (!document.hidden) {
          lightning.active = true;
          lightning.startMs = performance.now();
          lightning.anchorX = 0.18 + Math.random() * 0.64;
          // Subtle moody atmospheric glow — strictly capped at max opacity 0.09 (never strobe)
          lightning.peak1 = 0.065 + Math.random() * 0.025;
          lightning.peak2 = 0.042 + Math.random() * 0.024;

          // Natural sound-travel delay before soft distant thunder rumble
          if (thunderDelayTimer !== null) window.clearTimeout(thunderDelayTimer);
          const thunderDelay = 950 + Math.random() * 1150;
          thunderDelayTimer = window.setTimeout(() => {
            if (!document.hidden) {
              audioEngine.playSfx('thunder_distant');
            }
          }, thunderDelay);
        }
        scheduleNextLightning(false);
      }, delayMs);
    };

    if (mode === 'outdoor') {
      scheduleNextLightning(true);
    }

    const computeLightningAlpha = (nowMs: number): number => {
      if (!lightning.active) return 0;
      const elapsed = nowMs - lightning.startMs;
      // Double-pulse cool-ivory horizon illumination (~760ms total envelope)
      if (elapsed < 0) return 0;
      if (elapsed < 75) {
        // Soft swell to pulse 1
        return lightning.peak1 * (elapsed / 75);
      }
      if (elapsed < 220) {
        // Decay between pulses
        const t = (elapsed - 75) / 145;
        return lightning.peak1 * (1 - t * 0.8);
      }
      if (elapsed < 290) {
        // Subtle restrike pulse 2
        const t = (elapsed - 220) / 70;
        const base = lightning.peak1 * 0.2;
        return base + (lightning.peak2 - base) * t;
      }
      if (elapsed < 760) {
        // Long atmospheric cloud dissipation
        const t = (elapsed - 290) / 470;
        return lightning.peak2 * Math.pow(1 - t, 1.8);
      }
      lightning.active = false;
      return 0;
    };

    let lastFrameMs = performance.now();

    const render = (nowMs: number) => {
      animId = requestAnimationFrame(render);
      if (document.hidden) {
        lastFrameMs = nowMs;
        return;
      }

      // Normalize motion cleanly against frame rate (60fps baseline)
      const dt = Math.min(2.2, Math.max(0.4, (nowMs - lastFrameMs) / 16.667));
      lastFrameMs = nowMs;

      ctx.clearRect(0, 0, width, height);

      if (mode === 'outdoor') {
        // 1. Rare organic distant cool-ivory horizon lightning illumination
        const flashAlpha = computeLightningAlpha(nowMs);
        if (flashAlpha > 0.001) {
          const lx = width * lightning.anchorX;
          const ly = -height * 0.06;
          const r = Math.max(width * 0.72, height * 0.82);
          const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
          // Cool-ivory atmospheric sky illumination — zero cyan/blue neon
          grad.addColorStop(0, `rgba(232, 228, 220, ${Math.min(0.09, flashAlpha)})`);
          grad.addColorStop(0.42, `rgba(214, 210, 202, ${Math.min(0.055, flashAlpha * 0.56)})`);
          grad.addColorStop(1, 'rgba(214, 210, 202, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }

        // Gentle organic Pacific Northwest wind gust sway
        const windGust = -1.65 - Math.sin(nowMs * 0.00045) * 0.55 - Math.sin(nowMs * 0.0011) * 0.25;

        // 2. Far drizzle mist & Mid wind-slanted rain streaks
        ctx.lineCap = 'round';
        for (const d of streaks) {
          const slantX = windGust * d.windFactor * (d.layer === 'far' ? 1.05 : 1.55);
          // Desaturated silver-ash mist rain — zero cyan or blue neon tint
          const alphaBoost = flashAlpha > 0.004 ? flashAlpha * 0.45 : 0;
          ctx.lineWidth = d.width;
          ctx.strokeStyle =
            d.layer === 'far'
              ? `rgba(208, 203, 194, ${d.opacity + alphaBoost * 0.5})`
              : `rgba(220, 214, 204, ${d.opacity + alphaBoost})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + slantX, d.y + d.len);
          ctx.stroke();

          d.y += d.speed * dt;
          d.x += windGust * d.windFactor * 0.58 * dt;

          if (d.y > height + d.len) {
            d.y = -d.len - Math.random() * 35;
            d.x = Math.random() * (width + 180);
          } else if (d.x < -40) {
            d.x = width + 30 + Math.random() * 80;
          }
        }

        // 3. Rare foreground out-of-focus bokeh droplets catching warm tungsten / moonlight
        for (const b of bokehDrops) {
          const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
          const rgb = b.warm ? '214, 184, 134' : '226, 220, 210';
          grad.addColorStop(0, `rgba(${rgb}, ${b.opacity})`);
          grad.addColorStop(0.55, `rgba(${rgb}, ${b.opacity * 0.42})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();

          b.y += b.speed * dt;
          b.x += b.driftX * dt;
          if (b.y > height + b.radius * 2) {
            b.y = -b.radius * 2 - Math.random() * height * 0.35;
            b.x = Math.random() * (width + 120);
          }
        }
      } else {
        // --- INDOOR MODE: Subtle slow rain beads along outer rainy windowpane edges ---
        const edgeBandWidth = Math.min(132, Math.max(56, width * 0.09));

        // Micro condensation beads clinging quietly to the glass margins
        for (const sb of staticBeads) {
          const bx =
            sb.side === 'left'
              ? 8 + sb.offsetRatio * edgeBandWidth
              : width - 8 - sb.offsetRatio * edgeBandWidth;
          const by = sb.yRatio * height;
          ctx.fillStyle = `rgba(218, 212, 200, ${sb.opacity})`;
          ctx.beginPath();
          ctx.arc(bx, by, sb.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Slowly trickling glass beads with surface-tension pauses & faint moisture trails
        for (const bead of windowBeads) {
          const baseX =
            bead.side === 'left'
              ? 10 + bead.offsetRatio * edgeBandWidth
              : width - 10 - bead.offsetRatio * edgeBandWidth;
          const wobbleX = Math.sin(bead.y * 0.032 + bead.wobblePhase) * 2.1;
          const bx = baseX + wobbleX;

          // Faint moisture trail behind the trickling bead
          const trailGrad = ctx.createLinearGradient(bx, bead.y - bead.trailLen, bx, bead.y);
          trailGrad.addColorStop(0, 'rgba(216, 210, 200, 0)');
          trailGrad.addColorStop(1, `rgba(216, 210, 200, ${bead.opacity * 0.38})`);
          ctx.strokeStyle = trailGrad;
          ctx.lineWidth = Math.max(0.7, bead.radius * 0.45);
          ctx.beginPath();
          ctx.moveTo(bx - Math.sin((bead.y - bead.trailLen) * 0.032 + bead.wobblePhase) * 0.9, bead.y - bead.trailLen);
          ctx.lineTo(bx, bead.y);
          ctx.stroke();

          // Soft teardrop refraction catching warm interior brass lamp or pale rainlight
          const rgb = bead.warm ? '220, 194, 152' : '222, 218, 210';
          const dropGrad = ctx.createRadialGradient(
            bx - bead.radius * 0.25,
            bead.y - bead.radius * 0.25,
            0.2,
            bx,
            bead.y,
            bead.radius * 1.45
          );
          dropGrad.addColorStop(0, `rgba(${rgb}, ${bead.opacity * 1.3})`);
          dropGrad.addColorStop(0.65, `rgba(${rgb}, ${bead.opacity * 0.52})`);
          dropGrad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = dropGrad;
          ctx.beginPath();
          ctx.ellipse(bx, bead.y, bead.radius, bead.radius * 1.32, 0, 0, Math.PI * 2);
          ctx.fill();

          // Organic stick-slip glass trickle physics
          if (bead.pauseFrames > 0) {
            bead.pauseFrames -= dt;
          } else {
            bead.y += bead.speed * dt;
            if (Math.random() < 0.0045) {
              bead.pauseFrames = 24 + Math.random() * 85;
            }
          }

          if (bead.y > height + bead.trailLen + 12) {
            bead.y = -12 - Math.random() * 90;
            bead.offsetRatio = Math.pow(Math.random(), 1.35);
            bead.speed = 0.16 + Math.random() * 0.44;
          }
        }
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (lightningTimer !== null) window.clearTimeout(lightningTimer);
      if (thunderDelayTimer !== null) window.clearTimeout(thunderDelayTimer);
    };
  }, [rainEnabled, intensity, mode]);

  if (!rainEnabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-20 opacity-85"
        aria-hidden="true"
      />
      <div
        className={`fixed inset-0 pointer-events-none z-20 noir-vignette ${
          mode === 'indoor' ? 'opacity-45' : 'opacity-60'
        }`}
        aria-hidden="true"
      />
    </>
  );
};

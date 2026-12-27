import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/store';

export const AtmosphereCanvas: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rainEnabled = useGameStore((s) => s.rainEnabled);

  useEffect(() => {
    if (!rainEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const dropCount = Math.floor(72 * intensity);
    const drops = Array.from({ length: dropCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 10 + Math.random() * 18,
      speed: 6.5 + Math.random() * 8.5,
      opacity: 0.04 + Math.random() * 0.11,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 0.9;
      for (const d of drops) {
        // Desaturated silver-ash mist rain — zero cyan or blue neon tint
        ctx.strokeStyle = `rgba(216, 210, 200, ${d.opacity})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2.0, d.y + d.len);
        ctx.stroke();

        d.y += d.speed;
        d.x -= 1.0;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * (canvas.width + 120);
        }
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [rainEnabled, intensity]);

  if (!rainEnabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-20 opacity-80"
        aria-hidden="true"
      />
      <div className="fixed inset-0 pointer-events-none z-20 noir-vignette opacity-60" aria-hidden="true" />
    </>
  );
};

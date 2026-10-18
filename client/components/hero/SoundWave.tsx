'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface SoundWaveProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function SoundWave({ visible, onCycleComplete }: SoundWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      fadeRef.current = 0;
      timeRef.current = 0;
      const timer = setTimeout(() => {
        setIsActive(false);
        setTimeout(() => onCycleComplete(), 800);
      }, 9000);
      return () => clearTimeout(timer);
    } else {
      setIsActive(false);
    }
  }, [visible, onCycleComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
      }
    };
    resize();

    const BAR_COUNT = 80;

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      if (fadeRef.current < 1) fadeRef.current += 0.015;
      timeRef.current += 0.025;
      const t = timeRef.current;
      const opacity = fadeRef.current;

      const barWidth = (w * 0.85) / BAR_COUNT;
      const gap = barWidth * 0.3;
      const startX = w * 0.075;
      const centerY = h / 2;
      const maxBarHeight = h * 0.75;

      for (let i = 0; i < BAR_COUNT; i++) {
        const x = startX + i * (barWidth + gap);
        const normalizedPos = i / (BAR_COUNT - 1); // 0 to 1
        const distFromCenter = Math.abs(normalizedPos - 0.5) * 2; // 0 at center, 1 at edges

        // Multi-frequency wave envelope
        const envelope = 
          Math.exp(-distFromCenter * distFromCenter * 3) * 0.6 +
          Math.exp(-Math.pow(distFromCenter - 0.3, 2) * 8) * 0.3 +
          Math.exp(-Math.pow(distFromCenter - 0.6, 2) * 12) * 0.15;

        // Animated wave
        const wave1 = Math.sin(t * 2 + i * 0.15) * 0.5 + 0.5;
        const wave2 = Math.sin(t * 1.3 + i * 0.08 + 1) * 0.5 + 0.5;
        const wave3 = Math.sin(t * 3 + i * 0.25 + 2.5) * 0.3 + 0.7;

        const combinedWave = (wave1 * 0.5 + wave2 * 0.3 + wave3 * 0.2);
        const barHeight = envelope * combinedWave * maxBarHeight * opacity;

        if (barHeight < 2) continue;

        // Gradient color based on height
        const intensity = barHeight / maxBarHeight;
        const r = Math.floor(200 + intensity * 55);
        const g = Math.floor(230 + intensity * 25);
        const b = 255;
        const alpha = 0.3 + intensity * 0.7;

        // Draw bar (vertical line with glow)
        const gradient = ctx.createLinearGradient(x, centerY - barHeight / 2, x, centerY + barHeight / 2);
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
        gradient.addColorStop(0.2, `rgba(${r}, ${g}, ${b}, ${alpha * 0.3})`);
        gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        gradient.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, ${alpha * 0.3})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(x - barWidth / 2, centerY - barHeight / 2, barWidth, barHeight);

        // Bright core line
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
        ctx.fillRect(x - barWidth / 6, centerY - barHeight / 2, barWidth / 3, barHeight);
      }

      // Central glow
      const centerGlow = ctx.createRadialGradient(w / 2, centerY, 0, w / 2, centerY, w * 0.3);
      centerGlow.addColorStop(0, `rgba(0, 212, 255, ${0.08 * opacity})`);
      centerGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, w, h);

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [isActive]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}

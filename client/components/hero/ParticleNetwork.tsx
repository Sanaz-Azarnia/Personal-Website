'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  text: string;
  opacity: number;
}

const techWords = [
  { text: 'React', color: '#00d4ff' },
  { text: 'Next.js', color: '#ffffff' },
  { text: 'Node.js', color: '#3fb950' },
  { text: 'TypeScript', color: '#3178c6' },
  { text: 'API', color: '#a371f7' },
  { text: 'Docker', color: '#2496ed' },
  { text: 'GraphQL', color: '#e535ab' },
  { text: 'MongoDB', color: '#47a248' },
];

interface ParticleNetworkProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function ParticleNetwork({ visible, onCycleComplete }: ParticleNetworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);

  const initParticles = useCallback((width: number, height: number) => {
    const particles: Particle[] = [];
    const count = 8;

    for (let i = 0; i < count; i++) {
      const word = techWords[i % techWords.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        radius: 20 + Math.random() * 15,
        color: word.color,
        text: word.text,
        opacity: 0,
      });
    }
    return particles;
  }, []);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      const timer = setTimeout(() => {
        setIsActive(false);
        setTimeout(() => onCycleComplete(), 600);
      }, 5500);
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
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };
    resize();

    particlesRef.current = initParticles(canvas.width, canvas.height);
    let fadeInProgress = 0;

    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      // Fade in effect
      if (fadeInProgress < 1) {
        fadeInProgress += 0.02;
      }

      // Update and draw particles
      particles.forEach((p, i) => {
        // Smooth movement
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off walls
        if (p.x < p.radius || p.x > canvas.width - p.radius) p.vx *= -1;
        if (p.y < p.radius || p.y > canvas.height - p.radius) p.vy *= -1;

        // Keep in bounds
        p.x = Math.max(p.radius, Math.min(canvas.width - p.radius, p.x));
        p.y = Math.max(p.radius, Math.min(canvas.height - p.radius, p.y));

        // Fade in
        p.opacity = Math.min(fadeInProgress, 1);

        // Draw connections
        particles.forEach((other, j) => {
          if (i >= j) return;
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 180) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(100, 100, 120, ${0.15 * p.opacity * (1 - dist / 180)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });

        // Draw glow
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2);
        gradient.addColorStop(0, `${p.color}${Math.floor(p.opacity * 30).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
        ctx.fill();

        // Draw text
        ctx.font = `bold ${p.radius * 0.7}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.5s' }}
    />
  );
}

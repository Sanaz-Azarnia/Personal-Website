'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Node {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  text: string;
  color: string;
  radius: number;
  opacity: number;
  pulsePhase: number;
}

const techData = [
  { text: 'Next.js', color: '#ffffff' },
  { text: 'JavaScript', color: '#f7df1e' },
  { text: 'C#', color: '#9b4f96' },
  { text: '.NET', color: '#512bd4' },
  { text: 'PostgreSQL', color: '#336791' },
  { text: 'Docker', color: '#2496ed' },
  { text: 'API', color: '#00d4ff' },
  { text: 'TypeScript', color: '#3178c6' },
];

interface TechNetworkProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function TechNetwork({ visible, onCycleComplete }: TechNetworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);

  const initNodes = useCallback((w: number, h: number) => {
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.28;

    return techData.map((tech, i) => {
      const angle = (i / techData.length) * Math.PI * 2 - Math.PI / 2;
      const tx = cx + Math.cos(angle) * radius;
      const ty = cy + Math.sin(angle) * radius;
      return {
        x: cx,
        y: cy,
        targetX: tx,
        targetY: ty,
        vx: 0,
        vy: 0,
        text: tech.text,
        color: tech.color,
        radius: 45,
        opacity: 0,
        pulsePhase: i * 0.8,
      };
    });
  }, []);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      fadeRef.current = 0;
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

    nodesRef.current = initNodes(canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const nodes = nodesRef.current;
      const time = Date.now() / 1000;

      // Fade in
      if (fadeRef.current < 1) fadeRef.current += 0.015;

      // Update nodes - gentle orbit + drift
      nodes.forEach((node) => {
        // Move toward target with spring
        const dx = node.targetX - node.x;
        const dy = node.targetY - node.y;
        node.vx += dx * 0.003;
        node.vy += dy * 0.003;
        node.vx *= 0.92;
        node.vy *= 0.92;

        // Gentle orbit
        const orbitSpeed = 0.15;
        const orbitRadius = 8;
        node.vx += Math.cos(time * orbitSpeed + node.pulsePhase) * 0.03;
        node.vy += Math.sin(time * orbitSpeed + node.pulsePhase) * 0.03;

        node.x += node.vx;
        node.y += node.vy;
        node.opacity = Math.min(fadeRef.current, 1);
      });

      // Draw spider web connections (ALL pairs)
      nodes.forEach((a, i) => {
        nodes.forEach((b, j) => {
          if (i >= j) return;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 350;

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * a.opacity * 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(100, 180, 255, ${alpha})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Subtle pulse on lines
            const pulse = Math.sin(time * 2 + i + j) * 0.3 + 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha * pulse * 0.4})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      // Draw nodes
      nodes.forEach((node) => {
        const pulse = Math.sin(time * 1.5 + node.pulsePhase) * 0.15 + 1;
        const r = node.radius * pulse;

        // Outer glow
        const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 2.5);
        glow.addColorStop(0, `${node.color}${Math.floor(node.opacity * 25).toString(16).padStart(2, '0')}`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Node background
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(13, 17, 23, ${node.opacity * 0.9})`;
        ctx.fill();
        ctx.strokeStyle = `${node.color}${Math.floor(node.opacity * 180).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = node.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;

        // Text
        ctx.font = `bold ${13}px 'Inter', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#e6edf3';
        ctx.globalAlpha = node.opacity;
        ctx.fillText(node.text, node.x, node.y);
        ctx.globalAlpha = 1;
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [isActive, initNodes]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}

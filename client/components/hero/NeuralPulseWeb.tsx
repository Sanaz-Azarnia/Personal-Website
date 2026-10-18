'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Neuron {
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  energy: number;        // 0..1 — spikes when fired
  sx: number;
  sy: number;
  scale: number;
}

interface Edge {
  a: number;
  b: number;
  len3d: number;
}

interface Pulse {
  edge: number;
  t: number;             // 0..1 position along edge
  speed: number;
}

interface NeuralPulseWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function NeuralPulseWeb({ visible, onCycleComplete }: NeuralPulseWebProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const neuronsRef = useRef<Neuron[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  const pulsesRef = useRef<Pulse[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cycleDoneRef = useRef(false);
  const frameRef = useRef(0);

  const NEURON_COUNT = 140;
  const MAX_EDGE_LEN = 190;
  const MAX_PULSES = 60;
  const CYCLE_DURATION = 9000;

  const finishCycle = useCallback(() => {
    if (cycleDoneRef.current) return;
    cycleDoneRef.current = true;
    setIsActive(false);
    setTimeout(() => onCycleComplete(), 800);
  }, [onCycleComplete]);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      fadeRef.current = 0;
      cycleDoneRef.current = false;
      frameRef.current = 0;
      pulsesRef.current = [];
      const timer = setTimeout(finishCycle, CYCLE_DURATION);
      return () => clearTimeout(timer);
    } else {
      setIsActive(false);
    }
  }, [visible, finishCycle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      };
    };
    const handleMouseLeave = () => { mouseRef.current = { x: 0, y: 0 }; };
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = rect?.width || 800;
    const h = rect?.height || 400;
    const dpr = window.devicePixelRatio;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // --- Build neurons in 3D space ---
    const neurons: Neuron[] = [];
    for (let i = 0; i < NEURON_COUNT; i++) {
      neurons.push({
        baseX: (Math.random() - 0.5) * w * 1.3,
        baseY: (Math.random() - 0.5) * h * 1.3,
        baseZ: (Math.random() - 0.5) * 420,
        phase: Math.random() * Math.PI * 2,
        energy: 0,
        sx: 0, sy: 0, scale: 1,
      });
    }
    neuronsRef.current = neurons;

    // --- Build synapse edges: connect each neuron to its 3 nearest neighbours ---
    const edges: Edge[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < neurons.length; i++) {
      const dists: { j: number; d: number }[] = [];
      for (let j = 0; j < neurons.length; j++) {
        if (i === j) continue;
        const dx = neurons[i].baseX - neurons[j].baseX;
        const dy = neurons[i].baseY - neurons[j].baseY;
        const dz2 = neurons[i].baseZ - neurons[j].baseZ;
        dists.push({ j, d: Math.sqrt(dx * dx + dy * dy + dz2 * dz2) });
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 3 && k < dists.length; k++) {
        const { j, d } = dists[k];
        if (d > MAX_EDGE_LEN) continue;
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ a: i, b: j, len3d: d });
      }
    }
    edgesRef.current = edges;

    const project = (n: Neuron, time: number) => {
      const camX = Math.sin(time * 0.00016) * 30 + mouseRef.current.x * 22;
      const camY = Math.cos(time * 0.00013) * 20 + mouseRef.current.y * 14;
      const camZ = 300 + Math.sin(time * 0.0001) * 40;

      const wave = Math.sin(time * 0.001 + n.baseX * 0.007 + n.baseY * 0.005) * 14;
      const x3 = n.baseX + Math.sin(time * 0.00035 + n.phase) * 7;
      const y3 = n.baseY + Math.cos(time * 0.00042 + n.phase) * 7;
      const z3 = n.baseZ + Math.sin(time * 0.0003 + n.phase * 1.4) * 20 + wave;

      const dz = Math.max(40, camZ - z3);           // ✅ never zero/negative
      const scale = Math.min(camZ / dz, 2.5);

      n.sx = w / 2 + (x3 - camX) * scale;
      n.sy = h / 2 + (y3 - camY) * scale;
      n.scale = scale;
    };

    const animate = (time: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      if (fadeRef.current < 1) fadeRef.current += 0.012;
      frameRef.current++;

      const neurons = neuronsRef.current;
      const edges = edgesRef.current;
      const pulses = pulsesRef.current;

      neurons.forEach((n) => {
        project(n, time);
        n.energy *= 0.93; // decay
      });

      // --- Fire seed pulses randomly ---
      if (frameRef.current % 6 === 0 && pulses.length < MAX_PULSES && edges.length > 0) {
        const e = Math.floor(Math.random() * edges.length);
        pulses.push({ edge: e, t: 0, speed: 0.012 + Math.random() * 0.015 });
      }

      // --- Update pulses; fire neurons on arrival ---
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          const edge = edges[p.edge];
          const target = neurons[edge.b];
          target.energy = 1;
          pulses.splice(i, 1);
          // Propagate: fire onward through this neuron's other synapses (70% chance each)
          for (let e2 = 0; e2 < edges.length; e2++) {
            if (edges[e2].a === edge.b || edges[e2].b === edge.b) {
              if (Math.random() < 0.7 && pulses.length < MAX_PULSES) {
                const forward = edges[e2].a === edge.b;
                pulses.push({
                  edge: e2,
                  t: forward ? 0 : 1,
                  speed: forward ? 0.012 + Math.random() * 0.015 : -(0.012 + Math.random() * 0.015),
                });
                // normalize negative-speed pulses to travel b→a
                if (!forward) pulses[pulses.length - 1].t = 0;
              }
            }
          }
        }
      }

      // --- Draw synapses ---
      edges.forEach((edge) => {
        const a = neurons[edge.a];
        const b = neurons[edge.b];
        const depthF = Math.max(0.2, Math.min(1, (a.scale + b.scale) / 2));
        const alpha = 0.12 * depthF * fadeRef.current;

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
        ctx.lineWidth = 0.7 * depthF;
        ctx.stroke();
      });

      // --- Draw travelling pulses (bright light on the synapse) ---
      pulses.forEach((p) => {
        const edge = edges[p.edge];
        if (!edge) return;
        const a = neurons[edge.a];
        const b = neurons[edge.b];
        const t = Math.max(0, Math.min(1, p.t));
        const px = a.sx + (b.sx - a.sx) * t;
        const py = a.sy + (b.sy - a.sy) * t;
        const depthF = Math.max(0.2, Math.min(1, (a.scale + b.scale) / 2));

        const g = ctx.createRadialGradient(px, py, 0, px, py, 10 * depthF);
        g.addColorStop(0, `rgba(180, 240, 255, ${0.9 * fadeRef.current})`);
        g.addColorStop(0.4, `rgba(0, 212, 255, ${0.5 * fadeRef.current})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.5, 10 * depthF), 0, Math.PI * 2);
        ctx.fill();
      });

      // --- Draw neurons (brighten when fired) ---
      neurons.forEach((n) => {
        const idlePulse = Math.sin(time * 0.0015 + n.phase) * 0.5 + 0.5;
        const brightness = Math.min(1, 0.3 + idlePulse * 0.25 + n.energy);
        const r = (1.4 + n.energy * 3.5) * n.scale;
        const glowR = Math.max(0.5, r * (3 + n.energy * 3));
        const alpha = fadeRef.current * Math.max(0.15, Math.min(1, n.scale * 0.7)) * brightness;

        const g = ctx.createRadialGradient(n.sx, n.sy, 0, n.sx, n.sy, glowR);
        g.addColorStop(0, `rgba(0, 212, 255, ${alpha * 0.45})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.sx, n.sy, Math.max(0.3, r), 0, Math.PI * 2);
        ctx.fillStyle = n.energy > 0.5
          ? `rgba(255, 255, 255, ${alpha})`
          : `rgba(200, 230, 255, ${alpha})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isActive]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}
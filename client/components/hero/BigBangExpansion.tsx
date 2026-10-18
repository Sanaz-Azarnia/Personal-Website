'use client';

import { useEffect, useRef, useCallback } from 'react';

interface BigBangExpansionProps {
  visible: boolean;
  onCycleComplete: () => void;
}

interface Planet {
  angle: number;
  distance: number;
  size: number;
  color: string;
  speed: number;
  glowColor: string;
}

interface Particle {
  id: number;
  size: number;
  color: string;
  opacity: number;
  glowSize: number;
  type: 'star' | 'galaxy' | 'nebula' | 'dust';
  rotationSpeed: number;
  rotation: number;
  scale: number;
  targetScale: number;
  pulsePhase: number;
  pulseSpeed: number;
  driftX: number;
  driftY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  planets: Planet[];
  galaxyRadius: number;
  armCount: number;
  coreGlowIntensity: number;
}

const GALAXY_COLORS = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#98d8c8', '#f7dc6f', '#bb8fce', '#85c1e9',
  '#f8b500', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6',
  '#e67e22', '#1abc9c', '#fd79a8', '#6c5ce7', '#00cec9',
  '#e17055', '#81ecec', '#74b9ff', '#a29bfe', '#00b894',
  '#ff7675', '#fab1a0', '#55efc4', '#dfe6e9',
];

const NEBULA_COLORS = [
  'rgba(255, 107, 107, 0.25)', 'rgba(78, 205, 196, 0.2)',
  'rgba(69, 183, 209, 0.22)', 'rgba(150, 206, 180, 0.18)',
  'rgba(255, 234, 167, 0.2)', 'rgba(221, 160, 221, 0.22)',
  'rgba(152, 216, 200, 0.18)', 'rgba(187, 143, 206, 0.2)',
  'rgba(133, 193, 233, 0.22)', 'rgba(116, 185, 255, 0.18)',
  'rgba(162, 155, 254, 0.2)', 'rgba(85, 239, 196, 0.15)',
];

const STAR_COLORS = [
  '#ffffff', '#fffacd', '#ffe4b5', '#ffd700', '#ffefd5',
  '#e6e6fa', '#b0e0e6', '#afeeee', '#87ceeb', '#add8e6',
  '#f0f8ff', '#fff8dc', '#fff5ee', '#f5fffa', '#ffe4e1',
  '#e0ffff', '#f0ffff', '#fffaf0', '#fdf5e6', '#faebd7',
];

const PLANET_COLORS = [
  '#ff8c42', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#85c1e9', '#f7dc6f', '#bb8fce', '#98d8c8',
  '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22',
  '#1abc9c', '#74b9ff', '#a29bfe', '#81ecec', '#55efc4',
];

const PARTICLE_COUNT = 350;
const SINGULARITY_DURATION = 2500;
const EXPLOSION_DURATION = 4000;
const FORMATION_DURATION = 7000;
const DRIFT_DURATION = 26500;
const TOTAL_DURATION = SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION + DRIFT_DURATION;

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function createPlanets(galaxySize: number): Planet[] {
  const count = Math.floor(Math.random() * 3) + 2; // 2-4 planets
  const planets: Planet[] = [];
  for (let i = 0; i < count; i++) {
    const color = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];
    planets.push({
      angle: Math.random() * Math.PI * 2,
      distance: galaxySize * (0.6 + Math.random() * 1.2),
      size: Math.random() * 2.5 + 1,
      color,
      speed: 0,
      glowColor: color,
    });
  }
  return planets;
}

export default function BigBangExpansion({ visible, onCycleComplete }: BigBangExpansionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const phaseRef = useRef<'singularity' | 'explosion' | 'formation' | 'drift'>('singularity');
  const singularityPulseRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const onCycleCompleteRef = useRef(onCycleComplete);
  onCycleCompleteRef.current = onCycleComplete;

  const initParticles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const spreadX = rect.width * 0.7;
    const spreadY = rect.height * 0.3;

    particlesRef.current = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distX = Math.pow(Math.random(), 0.4) * spreadX;
      const distY = Math.pow(Math.random(), 0.4) * spreadY;

      const typeRand = Math.random();
      const type = typeRand < 0.03 ? 'star' : typeRand < 0.6 ? 'galaxy' : typeRand < 0.85 ? 'nebula' : 'dust';

      const targetX = centerX + Math.cos(angle) * distX;
      const targetY = centerY + Math.sin(angle) * distY;

      const galaxySize = Math.random() * 6 + 4;
      const armCount = Math.floor(Math.random() * 2) + 2;

      particlesRef.current.push({
        id: i,
        size: type === 'galaxy' ? galaxySize :
              type === 'nebula' ? Math.random() * 35 + 18 :
              type === 'star' ? Math.random() * 0.45 + 0.12 :
              Math.random() * 1.5 + 0.3,
        color: type === 'star' ? STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)] :
               type === 'galaxy' ? GALAXY_COLORS[Math.floor(Math.random() * GALAXY_COLORS.length)] :
               type === 'nebula' ? NEBULA_COLORS[Math.floor(Math.random() * NEBULA_COLORS.length)] :
               'rgba(200, 200, 200, 0.35)',
        opacity: 0,
        glowSize: type === 'galaxy' ? Math.random() * 25 + 12 :
                  type === 'star' ? Math.random() * 1.2 + 0.4 :
                  Math.random() * 8 + 3,
        type,
        rotationSpeed: type === 'galaxy' ? (Math.random() - 0.5) * 0.003 : 0,
        rotation: Math.random() * Math.PI * 2,
        scale: 0,
        targetScale: type === 'galaxy' ? Math.random() * 0.9 + 0.6 :
                      type === 'nebula' ? Math.random() * 1.4 + 0.8 :
                      type === 'star' ? Math.random() * 0.12 + 0.08 :
                      Math.random() * 0.55 + 0.3,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: type === 'galaxy' ? Math.random() * 0.01 + 0.004 : 0,
        driftX: type === 'galaxy' ? (Math.random() - 0.5) * 0.08 : 0,
        driftY: type === 'galaxy' ? (Math.random() - 0.5) * 0.05 : 0,
        targetX,
        targetY,
        currentX: centerX,
        currentY: centerY,
        planets: type === 'galaxy' ? createPlanets(galaxySize) : [],
        galaxyRadius: galaxySize,
        armCount,
        coreGlowIntensity: Math.random() * 0.3 + 0.5,
      });
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    hasCompletedRef.current = false;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      initParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    startTimeRef.current = performance.now();

    const drawSingularity = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, elapsed: number) => {
      singularityPulseRef.current += 0.06;
      const pulse = Math.sin(singularityPulseRef.current) * 0.35 + 1;
      const baseSize = 7 * pulse;
      const progress = Math.min(1, elapsed / SINGULARITY_DURATION);
      const intensity = 0.3 + progress * 0.7;

      const glowLayers = [
        { radius: baseSize * 12, alpha: 0.04 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 8, alpha: 0.07 * intensity, color: '255, 180, 80' },
        { radius: baseSize * 5, alpha: 0.12 * intensity, color: '255, 160, 60' },
        { radius: baseSize * 3.5, alpha: 0.25 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 2, alpha: 0.5 * intensity, color: '255, 220, 150' },
        { radius: baseSize, alpha: 0.85 * intensity, color: '255, 255, 255' },
      ];

      glowLayers.forEach(layer => {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, layer.radius);
        gradient.addColorStop(0, `rgba(${layer.color}, ${layer.alpha})`);
        gradient.addColorStop(1, `rgba(${layer.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, layer.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseSize * 0.45, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const ringRadius = baseSize * (2.5 + i * 2) + Math.sin(elapsed * 0.004 + i * 1.5) * 5;
        ctx.strokeStyle = `rgba(255, 200, 100, ${(0.12 - i * 0.025) * intensity})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawGalaxyWithPlanets = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.rotate(p.rotation);
      ctx.scale(p.scale, p.scale);

      const R = p.galaxyRadius;

      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.35 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.3, hexToRgba(p.color, 0.15 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.7, hexToRgba(p.color, 0.05));
      glowGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.6);
      coreGradient.addColorStop(0, 'rgba(255, 250, 240, 0.9)');
      coreGradient.addColorStop(0.3, hexToRgba(p.color, 0.6));
      coreGradient.addColorStop(0.7, hexToRgba(p.color, 0.2));
      coreGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
      ctx.fill();

      for (let arm = 0; arm < p.armCount; arm++) {
        const armAngle = (arm * Math.PI * 2) / p.armCount;

        for (let i = 0; i < 30; i++) {
          const t = i / 30;
          const spiralRadius = R * (0.4 + t * 2.8);
          const spiralAngle = armAngle + t * Math.PI * 1.6;
          const px = Math.cos(spiralAngle) * spiralRadius;
          const py = Math.sin(spiralAngle) * spiralRadius;

          const armParticleSize = R * 0.08 * (1 - t * 0.5) * (0.5 + Math.random() * 0.5);
          const alpha = (1 - t) * 0.5 + 0.1;

          ctx.fillStyle = hexToRgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(armParticleSize, 0.3), 0, Math.PI * 2);
          ctx.fill();
        }

        for (let c = 0; c < 5; c++) {
          const t = 0.2 + c * 0.18;
          const clusterRadius = R * (0.4 + t * 2.5);
          const clusterAngle = armAngle + t * Math.PI * 1.6;
          const cx = Math.cos(clusterAngle) * clusterRadius;
          const cy = Math.sin(clusterAngle) * clusterRadius;

          const clusterGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.3);
          clusterGradient.addColorStop(0, hexToRgba('#ffffff', 0.3));
          clusterGradient.addColorStop(0.5, hexToRgba(p.color, 0.15));
          clusterGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = clusterGradient;
          ctx.beginPath();
          ctx.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      p.planets.forEach(planet => {
        ctx.strokeStyle = hexToRgba(planet.glowColor, 0.08);
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, planet.distance, 0, Math.PI * 2);
        ctx.stroke();

        const pAngle = planet.angle;
        const px = Math.cos(pAngle) * planet.distance;
        const py = Math.sin(pAngle) * planet.distance;

        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, planet.size * 4);
        pGlow.addColorStop(0, hexToRgba(planet.glowColor, 0.4));
        pGlow.addColorStop(0.5, hexToRgba(planet.glowColor, 0.15));
        pGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, planet.size * 4, 0, Math.PI * 2);
        ctx.fill();

        const pBody = ctx.createRadialGradient(
          px - planet.size * 0.3, py - planet.size * 0.3, 0,
          px, py, planet.size
        );
        pBody.addColorStop(0, hexToRgba('#ffffff', 0.9));
        pBody.addColorStop(0.4, hexToRgba(planet.color, 0.8));
        pBody.addColorStop(1, hexToRgba(planet.color, 0.3));
        ctx.fillStyle = pBody;
        ctx.beginPath();
        ctx.arc(px, py, planet.size, 0, Math.PI * 2);
        ctx.fill();

        if (planet.size > 2) {
          ctx.strokeStyle = hexToRgba(planet.color, 0.25);
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.ellipse(px, py, planet.size * 1.8, planet.size * 0.6, 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.restore();
    };

    const drawNebula = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.scale(p.scale, p.scale);

      for (let layer = 0; layer < 3; layer++) {
        const layerSize = p.size * (1 - layer * 0.25);
        const layerAlpha = 0.3 - layer * 0.08;
        const offsetX = (Math.random() - 0.5) * p.size * 0.2;
        const offsetY = (Math.random() - 0.5) * p.size * 0.2;

        const gradient = ctx.createRadialGradient(offsetX, offsetY, 0, offsetX, offsetY, layerSize);
        gradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, `${layerAlpha})`));
        gradient.addColorStop(0.6, p.color.replace(/[\d.]+\)$/, `${layerAlpha * 0.4})`));
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(offsetX, offsetY, layerSize, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 4; i++) {
        const sx = (Math.random() - 0.5) * p.size * 0.6;
        const sy = (Math.random() - 0.5) * p.size * 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.15 + 0.05})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.random() * 1.5 + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStar = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);

      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.4));
      glowGradient.addColorStop(0.4, hexToRgba(p.color, 0.15));
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      const pulse = 1;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * pulse * p.scale, 0, Math.PI * 2);
      ctx.fill();

      if (p.size > 1.5) {
        const flareLength = p.size * 4 * pulse;
        ctx.strokeStyle = hexToRgba(p.color, 0.2);
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-flareLength, 0);
        ctx.lineTo(flareLength, 0);
        ctx.moveTo(0, -flareLength);
        ctx.lineTo(0, flareLength);
        ctx.stroke();

        const diagLength = flareLength * 0.5;
        ctx.strokeStyle = hexToRgba(p.color, 0.1);
        ctx.beginPath();
        ctx.moveTo(-diagLength, -diagLength);
        ctx.lineTo(diagLength, diagLength);
        ctx.moveTo(-diagLength, diagLength);
        ctx.lineTo(diagLength, -diagLength);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawDust = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.globalAlpha = p.opacity * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      if (elapsed < SINGULARITY_DURATION) {
        phaseRef.current = 'singularity';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION) {
        phaseRef.current = 'explosion';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION) {
        phaseRef.current = 'formation';
      } else {
        phaseRef.current = 'drift';
      }

      if (phaseRef.current === 'singularity') {
        drawSingularity(ctx, centerX, centerY, elapsed);

        particlesRef.current.forEach(p => {
          p.opacity = Math.min(0.2, elapsed / 1500) * 0.25;
          p.currentX = centerX + (Math.random() - 0.5) * 18;
          p.currentY = centerY + (Math.random() - 0.5) * 18;
        });
      }

      if (phaseRef.current !== 'singularity') {
        const explosionElapsed = elapsed - SINGULARITY_DURATION;
        const explosionProgress = phaseRef.current === 'explosion'
          ? Math.min(1, explosionElapsed / EXPLOSION_DURATION)
          : 1;

        const formationElapsed = elapsed - SINGULARITY_DURATION - EXPLOSION_DURATION;
        const formationProgress = phaseRef.current === 'formation'
          ? Math.min(1, formationElapsed / FORMATION_DURATION)
          : phaseRef.current === 'drift' ? 1 : 0;

        particlesRef.current.forEach(p => {
          if (phaseRef.current === 'explosion') {
            const easeOut = 1 - Math.pow(1 - explosionProgress, 2.5);
            p.currentX = centerX + (p.targetX - centerX) * easeOut;
            p.currentY = centerY + (p.targetY - centerY) * easeOut;
            p.opacity = Math.min(1, explosionProgress * 2.2);
            p.scale = explosionProgress * 0.35;
          }

          if (phaseRef.current === 'formation') {
            const easeInOut = formationProgress < 0.5
              ? 2 * formationProgress * formationProgress
              : 1 - Math.pow(-2 * formationProgress + 2, 2) / 2;

            p.scale = 0.35 + easeInOut * (p.targetScale - 0.35);
            p.opacity = Math.min(1, 0.4 + easeInOut * 0.6);

            if (p.type === 'galaxy') {
              const orbitAngle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const orbitSpeed = 0.0015 * (1 - easeInOut);
              p.currentX += Math.cos(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
              p.currentY += Math.sin(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
            }
          }

          if (phaseRef.current === 'drift') {
            p.pulsePhase += p.pulseSpeed;
            p.rotation += p.rotationSpeed;

            if (p.type === 'galaxy') {
              p.currentX += p.driftX + Math.sin(p.pulsePhase * 0.5) * 0.08;
              p.currentY += p.driftY + Math.cos(p.pulsePhase * 0.3) * 0.05;

              const angle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const dist = Math.sqrt((p.currentX - centerX) ** 2 + (p.currentY - centerY) ** 2);
              const orbitalSpeed = 0.00003 * (200 / (dist + 60));
              p.currentX += Math.cos(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
              p.currentY += Math.sin(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
            }
          }

          ctx.globalAlpha = p.opacity;
          switch (p.type) {
            case 'galaxy':
              drawGalaxyWithPlanets(ctx, p);
              break;
            case 'nebula':
              drawNebula(ctx, p);
              break;
            case 'star':
              drawStar(ctx, p);
              break;
            case 'dust':
              drawDust(ctx, p);
              break;
          }
          ctx.globalAlpha = 1;
        });

        if (phaseRef.current === 'explosion' && explosionProgress < 0.2) {
          const flashAlpha = (0.2 - explosionProgress) / 0.2;
          const flashRadius = 400 * explosionProgress * 5;
          const flashGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, flashRadius);
          flashGradient.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * 0.7})`);
          flashGradient.addColorStop(0.3, `rgba(255, 220, 150, ${flashAlpha * 0.35})`);
          flashGradient.addColorStop(0.6, `rgba(255, 180, 100, ${flashAlpha * 0.15})`);
          flashGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = flashGradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      if (elapsed >= TOTAL_DURATION && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCycleCompleteRef.current();
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [visible, initParticles]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{
          display: 'block',
          background: 'transparent',
        }}
      />
    </div>
  );
}






/*'use client';

import { useEffect, useRef, useCallback } from 'react';

interface BigBangExpansionProps {
  visible: boolean;
  onCycleComplete: () => void;
}

interface Planet {
  angle: number;
  distance: number;
  size: number;
  color: string;
  speed: number;
  glowColor: string;
}

interface Particle {
  id: number;
  size: number;
  color: string;
  opacity: number;
  glowSize: number;
  type: 'star' | 'galaxy' | 'nebula' | 'dust';
  rotationSpeed: number;
  rotation: number;
  scale: number;
  targetScale: number;
  pulsePhase: number;
  pulseSpeed: number;
  driftX: number;
  driftY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  planets: Planet[];
  galaxyRadius: number;
  armCount: number;
  coreGlowIntensity: number;
}

const GALAXY_COLORS = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#98d8c8', '#f7dc6f', '#bb8fce', '#85c1e9',
  '#f8b500', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6',
  '#e67e22', '#1abc9c', '#fd79a8', '#6c5ce7', '#00cec9',
  '#e17055', '#81ecec', '#74b9ff', '#a29bfe', '#00b894',
  '#ff7675', '#fab1a0', '#55efc4', '#dfe6e9',
];

const NEBULA_COLORS = [
  'rgba(255, 107, 107, 0.25)', 'rgba(78, 205, 196, 0.2)',
  'rgba(69, 183, 209, 0.22)', 'rgba(150, 206, 180, 0.18)',
  'rgba(255, 234, 167, 0.2)', 'rgba(221, 160, 221, 0.22)',
  'rgba(152, 216, 200, 0.18)', 'rgba(187, 143, 206, 0.2)',
  'rgba(133, 193, 233, 0.22)', 'rgba(116, 185, 255, 0.18)',
  'rgba(162, 155, 254, 0.2)', 'rgba(85, 239, 196, 0.15)',
];

const STAR_COLORS = [
  '#ffffff', '#fffacd', '#ffe4b5', '#ffd700', '#ffefd5',
  '#e6e6fa', '#b0e0e6', '#afeeee', '#87ceeb', '#add8e6',
  '#f0f8ff', '#fff8dc', '#fff5ee', '#f5fffa', '#ffe4e1',
  '#e0ffff', '#f0ffff', '#fffaf0', '#fdf5e6', '#faebd7',
];

const PLANET_COLORS = [
  '#ff8c42', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#85c1e9', '#f7dc6f', '#bb8fce', '#98d8c8',
  '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22',
  '#1abc9c', '#74b9ff', '#a29bfe', '#81ecec', '#55efc4',
];

const PARTICLE_COUNT = 350;
const SINGULARITY_DURATION = 2500;
const EXPLOSION_DURATION = 4000;
const FORMATION_DURATION = 7000;
const DRIFT_DURATION = 26500;
const TOTAL_DURATION = SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION + DRIFT_DURATION;

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function createPlanets(galaxySize: number): Planet[] {
  const count = Math.floor(Math.random() * 3) + 2; // 2-4 planets
  const planets: Planet[] = [];
  for (let i = 0; i < count; i++) {
    const color = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];
    planets.push({
      angle: Math.random() * Math.PI * 2,
      distance: galaxySize * (0.6 + Math.random() * 1.2),
      size: Math.random() * 2.5 + 1,
      color,
      speed: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
      glowColor: color,
    });
  }
  return planets;
}

export default function BigBangExpansion({ visible, onCycleComplete }: BigBangExpansionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const phaseRef = useRef<'singularity' | 'explosion' | 'formation' | 'drift'>('singularity');
  const singularityPulseRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const onCycleCompleteRef = useRef(onCycleComplete);
  onCycleCompleteRef.current = onCycleComplete;

  const initParticles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const spreadX = rect.width * 0.7;
    const spreadY = rect.height * 0.3;

    particlesRef.current = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distX = Math.pow(Math.random(), 0.4) * spreadX;
      const distY = Math.pow(Math.random(), 0.4) * spreadY;

      const typeRand = Math.random();
      const type = typeRand < 0.03 ? 'star' : typeRand < 0.6 ? 'galaxy' : typeRand < 0.85 ? 'nebula' : 'dust';

      const targetX = centerX + Math.cos(angle) * distX;
      const targetY = centerY + Math.sin(angle) * distY;

      const galaxySize = Math.random() * 6 + 4;
      const armCount = Math.floor(Math.random() * 2) + 2;

      particlesRef.current.push({
        id: i,
        size: type === 'galaxy' ? galaxySize :
              type === 'nebula' ? Math.random() * 35 + 18 :
              type === 'star' ? Math.random() * 0.45 + 0.12 :
              Math.random() * 1.5 + 0.3,
        color: type === 'star' ? STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)] :
               type === 'galaxy' ? GALAXY_COLORS[Math.floor(Math.random() * GALAXY_COLORS.length)] :
               type === 'nebula' ? NEBULA_COLORS[Math.floor(Math.random() * NEBULA_COLORS.length)] :
               'rgba(200, 200, 200, 0.35)',
        opacity: 0,
        glowSize: type === 'galaxy' ? Math.random() * 25 + 12 :
                  type === 'star' ? Math.random() * 1.2 + 0.4 :
                  Math.random() * 8 + 3,
        type,
        rotationSpeed: (Math.random() - 0.5) * (type === 'star' ? 0 : 0.005),
        rotation: Math.random() * Math.PI * 2,
        scale: 0,
        targetScale: type === 'galaxy' ? Math.random() * 0.9 + 0.6 :
                      type === 'nebula' ? Math.random() * 1.4 + 0.8 :
                      type === 'star' ? Math.random() * 0.12 + 0.08 :
                      Math.random() * 0.55 + 0.3,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: type === 'star' ? 0 : Math.random() * 0.02 + 0.008,
        driftX: type === 'star' ? 0 : (Math.random() - 0.5) * 0.2,
        driftY: type === 'star' ? 0 : (Math.random() - 0.5) * 0.1,
        targetX,
        targetY,
        currentX: centerX,
        currentY: centerY,
        planets: type === 'galaxy' ? createPlanets(galaxySize) : [],
        galaxyRadius: galaxySize,
        armCount,
        coreGlowIntensity: Math.random() * 0.3 + 0.5,
      });
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    hasCompletedRef.current = false;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      initParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    startTimeRef.current = performance.now();

    const drawSingularity = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, elapsed: number) => {
      singularityPulseRef.current += 0.06;
      const pulse = Math.sin(singularityPulseRef.current) * 0.35 + 1;
      const baseSize = 7 * pulse;
      const progress = Math.min(1, elapsed / SINGULARITY_DURATION);
      const intensity = 0.3 + progress * 0.7;

      const glowLayers = [
        { radius: baseSize * 12, alpha: 0.04 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 8, alpha: 0.07 * intensity, color: '255, 180, 80' },
        { radius: baseSize * 5, alpha: 0.12 * intensity, color: '255, 160, 60' },
        { radius: baseSize * 3.5, alpha: 0.25 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 2, alpha: 0.5 * intensity, color: '255, 220, 150' },
        { radius: baseSize, alpha: 0.85 * intensity, color: '255, 255, 255' },
      ];

      glowLayers.forEach(layer => {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, layer.radius);
        gradient.addColorStop(0, `rgba(${layer.color}, ${layer.alpha})`);
        gradient.addColorStop(1, `rgba(${layer.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, layer.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseSize * 0.45, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const ringRadius = baseSize * (2.5 + i * 2) + Math.sin(elapsed * 0.004 + i * 1.5) * 5;
        ctx.strokeStyle = `rgba(255, 200, 100, ${(0.12 - i * 0.025) * intensity})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawGalaxyWithPlanets = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.rotate(p.rotation);
      ctx.scale(p.scale, p.scale);

      const R = p.galaxyRadius;

      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.35 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.3, hexToRgba(p.color, 0.15 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.7, hexToRgba(p.color, 0.05));
      glowGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.6);
      coreGradient.addColorStop(0, 'rgba(255, 250, 240, 0.9)');
      coreGradient.addColorStop(0.3, hexToRgba(p.color, 0.6));
      coreGradient.addColorStop(0.7, hexToRgba(p.color, 0.2));
      coreGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
      ctx.fill();

      for (let arm = 0; arm < p.armCount; arm++) {
        const armAngle = (arm * Math.PI * 2) / p.armCount;

        for (let i = 0; i < 30; i++) {
          const t = i / 30;
          const spiralRadius = R * (0.4 + t * 2.8);
          const spiralAngle = armAngle + t * Math.PI * 1.6;
          const px = Math.cos(spiralAngle) * spiralRadius;
          const py = Math.sin(spiralAngle) * spiralRadius;

          const armParticleSize = R * 0.08 * (1 - t * 0.5) * (0.5 + Math.random() * 0.5);
          const alpha = (1 - t) * 0.5 + 0.1;

          ctx.fillStyle = hexToRgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(armParticleSize, 0.3), 0, Math.PI * 2);
          ctx.fill();
        }

        for (let c = 0; c < 5; c++) {
          const t = 0.2 + c * 0.18;
          const clusterRadius = R * (0.4 + t * 2.5);
          const clusterAngle = armAngle + t * Math.PI * 1.6;
          const cx = Math.cos(clusterAngle) * clusterRadius;
          const cy = Math.sin(clusterAngle) * clusterRadius;

          const clusterGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.3);
          clusterGradient.addColorStop(0, hexToRgba('#ffffff', 0.3));
          clusterGradient.addColorStop(0.5, hexToRgba(p.color, 0.15));
          clusterGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = clusterGradient;
          ctx.beginPath();
          ctx.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      p.planets.forEach(planet => {
        ctx.strokeStyle = hexToRgba(planet.glowColor, 0.08);
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, planet.distance, 0, Math.PI * 2);
        ctx.stroke();

        const pAngle = planet.angle;
        const px = Math.cos(pAngle) * planet.distance;
        const py = Math.sin(pAngle) * planet.distance;

        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, planet.size * 4);
        pGlow.addColorStop(0, hexToRgba(planet.glowColor, 0.4));
        pGlow.addColorStop(0.5, hexToRgba(planet.glowColor, 0.15));
        pGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, planet.size * 4, 0, Math.PI * 2);
        ctx.fill();

        const pBody = ctx.createRadialGradient(
          px - planet.size * 0.3, py - planet.size * 0.3, 0,
          px, py, planet.size
        );
        pBody.addColorStop(0, hexToRgba('#ffffff', 0.9));
        pBody.addColorStop(0.4, hexToRgba(planet.color, 0.8));
        pBody.addColorStop(1, hexToRgba(planet.color, 0.3));
        ctx.fillStyle = pBody;
        ctx.beginPath();
        ctx.arc(px, py, planet.size, 0, Math.PI * 2);
        ctx.fill();

        if (planet.size > 2) {
          ctx.strokeStyle = hexToRgba(planet.color, 0.25);
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.ellipse(px, py, planet.size * 1.8, planet.size * 0.6, 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.restore();
    };

    const drawNebula = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.scale(p.scale, p.scale);

      for (let layer = 0; layer < 3; layer++) {
        const layerSize = p.size * (1 - layer * 0.25);
        const layerAlpha = 0.3 - layer * 0.08;
        const offsetX = (Math.random() - 0.5) * p.size * 0.2;
        const offsetY = (Math.random() - 0.5) * p.size * 0.2;

        const gradient = ctx.createRadialGradient(offsetX, offsetY, 0, offsetX, offsetY, layerSize);
        gradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, `${layerAlpha})`));
        gradient.addColorStop(0.6, p.color.replace(/[\d.]+\)$/, `${layerAlpha * 0.4})`));
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(offsetX, offsetY, layerSize, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 4; i++) {
        const sx = (Math.random() - 0.5) * p.size * 0.6;
        const sy = (Math.random() - 0.5) * p.size * 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.15 + 0.05})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.random() * 1.5 + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStar = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);

      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.4));
      glowGradient.addColorStop(0.4, hexToRgba(p.color, 0.15));
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      const pulse = 1;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * pulse * p.scale, 0, Math.PI * 2);
      ctx.fill();

      if (p.size > 1.5) {
        const flareLength = p.size * 4 * pulse;
        ctx.strokeStyle = hexToRgba(p.color, 0.2);
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-flareLength, 0);
        ctx.lineTo(flareLength, 0);
        ctx.moveTo(0, -flareLength);
        ctx.lineTo(0, flareLength);
        ctx.stroke();

        const diagLength = flareLength * 0.5;
        ctx.strokeStyle = hexToRgba(p.color, 0.1);
        ctx.beginPath();
        ctx.moveTo(-diagLength, -diagLength);
        ctx.lineTo(diagLength, diagLength);
        ctx.moveTo(-diagLength, diagLength);
        ctx.lineTo(diagLength, -diagLength);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawDust = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.globalAlpha = p.opacity * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      if (elapsed < SINGULARITY_DURATION) {
        phaseRef.current = 'singularity';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION) {
        phaseRef.current = 'explosion';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION) {
        phaseRef.current = 'formation';
      } else {
        phaseRef.current = 'drift';
      }

      if (phaseRef.current === 'singularity') {
        drawSingularity(ctx, centerX, centerY, elapsed);

        particlesRef.current.forEach(p => {
          p.opacity = Math.min(0.2, elapsed / 1500) * 0.25;
          p.currentX = centerX + (Math.random() - 0.5) * 18;
          p.currentY = centerY + (Math.random() - 0.5) * 18;
        });
      }

      if (phaseRef.current !== 'singularity') {
        const explosionElapsed = elapsed - SINGULARITY_DURATION;
        const explosionProgress = phaseRef.current === 'explosion'
          ? Math.min(1, explosionElapsed / EXPLOSION_DURATION)
          : 1;

        const formationElapsed = elapsed - SINGULARITY_DURATION - EXPLOSION_DURATION;
        const formationProgress = phaseRef.current === 'formation'
          ? Math.min(1, formationElapsed / FORMATION_DURATION)
          : phaseRef.current === 'drift' ? 1 : 0;

        particlesRef.current.forEach(p => {
          p.planets.forEach(planet => {
            planet.angle += planet.speed;
          });

          if (phaseRef.current === 'explosion') {
            const easeOut = 1 - Math.pow(1 - explosionProgress, 2.5);
            p.currentX = centerX + (p.targetX - centerX) * easeOut;
            p.currentY = centerY + (p.targetY - centerY) * easeOut;
            p.opacity = Math.min(1, explosionProgress * 2.2);
            p.scale = explosionProgress * 0.35;
          }

          if (phaseRef.current === 'formation') {
            const easeInOut = formationProgress < 0.5
              ? 2 * formationProgress * formationProgress
              : 1 - Math.pow(-2 * formationProgress + 2, 2) / 2;

            p.scale = 0.35 + easeInOut * (p.targetScale - 0.35);
            p.opacity = Math.min(1, 0.4 + easeInOut * 0.6);

            if (p.type === 'galaxy') {
              const orbitAngle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const orbitSpeed = 0.0015 * (1 - easeInOut);
              p.currentX += Math.cos(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
              p.currentY += Math.sin(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
            }
          }

          if (phaseRef.current === 'drift') {
            p.pulsePhase += p.pulseSpeed;
            p.rotation += p.rotationSpeed;

            if (p.type !== 'star') {
              p.currentX += p.driftX + Math.sin(p.pulsePhase * 0.5) * 0.08;
              p.currentY += p.driftY + Math.cos(p.pulsePhase * 0.3) * 0.05;
            }

            if (p.type === 'galaxy') {
              const angle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const dist = Math.sqrt((p.currentX - centerX) ** 2 + (p.currentY - centerY) ** 2);
              const orbitalSpeed = 0.00003 * (200 / (dist + 60));
              p.currentX += Math.cos(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
              p.currentY += Math.sin(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
            }
          }

          ctx.globalAlpha = p.opacity;
          switch (p.type) {
            case 'galaxy':
              drawGalaxyWithPlanets(ctx, p);
              break;
            case 'nebula':
              drawNebula(ctx, p);
              break;
            case 'star':
              drawStar(ctx, p);
              break;
            case 'dust':
              drawDust(ctx, p);
              break;
          }
          ctx.globalAlpha = 1;
        });

        if (phaseRef.current === 'explosion' && explosionProgress < 0.2) {
          const flashAlpha = (0.2 - explosionProgress) / 0.2;
          const flashRadius = 400 * explosionProgress * 5;
          const flashGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, flashRadius);
          flashGradient.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * 0.7})`);
          flashGradient.addColorStop(0.3, `rgba(255, 220, 150, ${flashAlpha * 0.35})`);
          flashGradient.addColorStop(0.6, `rgba(255, 180, 100, ${flashAlpha * 0.15})`);
          flashGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = flashGradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      if (elapsed >= TOTAL_DURATION && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCycleCompleteRef.current();
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [visible, initParticles]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{
          display: 'block',
          background: 'transparent',
        }}
      />
    </div>
  );
}*/



/*'use client';

import { useEffect, useRef, useCallback } from 'react';

interface BigBangExpansionProps {
  visible: boolean;
  onCycleComplete: () => void;
}

interface Planet {
  angle: number;
  distance: number;
  size: number;
  color: string;
  speed: number;
  glowColor: string;
}

interface Particle {
  id: number;
  size: number;
  color: string;
  opacity: number;
  glowSize: number;
  type: 'star' | 'galaxy' | 'nebula' | 'dust';
  rotationSpeed: number;
  rotation: number;
  scale: number;
  targetScale: number;
  pulsePhase: number;
  pulseSpeed: number;
  driftX: number;
  driftY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  planets: Planet[];
  galaxyRadius: number;
  armCount: number;
  coreGlowIntensity: number;
}

const GALAXY_COLORS = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#98d8c8', '#f7dc6f', '#bb8fce', '#85c1e9',
  '#f8b500', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6',
  '#e67e22', '#1abc9c', '#fd79a8', '#6c5ce7', '#00cec9',
  '#e17055', '#81ecec', '#74b9ff', '#a29bfe', '#00b894',
  '#ff7675', '#fab1a0', '#55efc4', '#dfe6e9',
];

const NEBULA_COLORS = [
  'rgba(255, 107, 107, 0.25)', 'rgba(78, 205, 196, 0.2)',
  'rgba(69, 183, 209, 0.22)', 'rgba(150, 206, 180, 0.18)',
  'rgba(255, 234, 167, 0.2)', 'rgba(221, 160, 221, 0.22)',
  'rgba(152, 216, 200, 0.18)', 'rgba(187, 143, 206, 0.2)',
  'rgba(133, 193, 233, 0.22)', 'rgba(116, 185, 255, 0.18)',
  'rgba(162, 155, 254, 0.2)', 'rgba(85, 239, 196, 0.15)',
];

const STAR_COLORS = [
  '#ffffff', '#fffacd', '#ffe4b5', '#ffd700', '#ffefd5',
  '#e6e6fa', '#b0e0e6', '#afeeee', '#87ceeb', '#add8e6',
  '#f0f8ff', '#fff8dc', '#fff5ee', '#f5fffa', '#ffe4e1',
  '#e0ffff', '#f0ffff', '#fffaf0', '#fdf5e6', '#faebd7',
];

const PLANET_COLORS = [
  '#ff8c42', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#85c1e9', '#f7dc6f', '#bb8fce', '#98d8c8',
  '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22',
  '#1abc9c', '#74b9ff', '#a29bfe', '#81ecec', '#55efc4',
];

const PARTICLE_COUNT = 350;
const SINGULARITY_DURATION = 2500;
const EXPLOSION_DURATION = 4000;
const FORMATION_DURATION = 7000;
const DRIFT_DURATION = 26500;
const TOTAL_DURATION = SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION + DRIFT_DURATION;

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function createPlanets(galaxySize: number): Planet[] {
  const count = Math.floor(Math.random() * 3) + 2; // 2-4 planets
  const planets: Planet[] = [];
  for (let i = 0; i < count; i++) {
    const color = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];
    planets.push({
      angle: Math.random() * Math.PI * 2,
      distance: galaxySize * (0.6 + Math.random() * 1.2),
      size: Math.random() * 2.5 + 1,
      color,
      speed: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
      glowColor: color,
    });
  }
  return planets;
}

export default function BigBangExpansion({ visible, onCycleComplete }: BigBangExpansionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const phaseRef = useRef<'singularity' | 'explosion' | 'formation' | 'drift'>('singularity');
  const singularityPulseRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const onCycleCompleteRef = useRef(onCycleComplete);
  onCycleCompleteRef.current = onCycleComplete;

  const initParticles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Horizontal spread - much wider than vertical, no artificial limit
    const spreadX = rect.width * 0.7;
    const spreadY = rect.height * 0.3;

    particlesRef.current = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      // Elliptical distribution - much wider horizontally
      const distX = Math.pow(Math.random(), 0.4) * spreadX;
      const distY = Math.pow(Math.random(), 0.4) * spreadY;

      const typeRand = Math.random();
      // ⬅️ نورها خیلی کم (~10%)، کهکشان‌ها خیلی بیشتر (~50%)
      const type = typeRand < 0.1 ? 'star' : typeRand < 0.6 ? 'galaxy' : typeRand < 0.85 ? 'nebula' : 'dust';

      const targetX = centerX + Math.cos(angle) * distX;
      const targetY = centerY + Math.sin(angle) * distY;

      const galaxySize = Math.random() * 6 + 4;
      const armCount = Math.floor(Math.random() * 2) + 2;

      particlesRef.current.push({
        id: i,
        size: type === 'galaxy' ? galaxySize :
              type === 'nebula' ? Math.random() * 35 + 18 :
              type === 'star' ? Math.random() * 1.0 + 0.2 : // ⬅️ نورهای کوچکتر
              Math.random() * 1.5 + 0.3,
        color: type === 'star' ? STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)] :
               type === 'galaxy' ? GALAXY_COLORS[Math.floor(Math.random() * GALAXY_COLORS.length)] :
               type === 'nebula' ? NEBULA_COLORS[Math.floor(Math.random() * NEBULA_COLORS.length)] :
               'rgba(200, 200, 200, 0.35)',
        opacity: 0,
        glowSize: type === 'galaxy' ? Math.random() * 25 + 12 :
                  type === 'star' ? Math.random() * 2.5 + 1 : // ⬅️ هاله‌ی نور کوچکتر
                  Math.random() * 8 + 3,
        type,
        // ⬅️ چرخش خیلی آهسته‌تر (نور + کهکشان برای حس طبیعی‌تر)
        rotationSpeed: (Math.random() - 0.5) * (type === 'star' ? 0.002 : 0.005),
        rotation: Math.random() * Math.PI * 2,
        scale: 0,
        targetScale: type === 'galaxy' ? Math.random() * 0.9 + 0.6 :
                      type === 'nebula' ? Math.random() * 1.4 + 0.8 :
                      type === 'star' ? Math.random() * 0.2 + 0.1 :
                      Math.random() * 0.55 + 0.3,
        pulsePhase: Math.random() * Math.PI * 2,
        // ⬅️ تپش نورها خیلی آهسته
        pulseSpeed: type === 'star' ? Math.random() * 0.006 + 0.002 : Math.random() * 0.02 + 0.008,
        // ⬅️ سرعت خطی نورها تقریباً صفر — فقط یک لرزش ریز
        driftX: (Math.random() - 0.5) * (type === 'star' ? 0.02 : 0.2),
        driftY: (Math.random() - 0.5) * (type === 'star' ? 0.01 : 0.1),
        targetX,
        targetY,
        currentX: centerX,
        currentY: centerY,
        planets: type === 'galaxy' ? createPlanets(galaxySize) : [],
        galaxyRadius: galaxySize,
        armCount,
        coreGlowIntensity: Math.random() * 0.3 + 0.5,
      });
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    hasCompletedRef.current = false;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      initParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    startTimeRef.current = performance.now();

    const drawSingularity = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, elapsed: number) => {
      singularityPulseRef.current += 0.06;
      const pulse = Math.sin(singularityPulseRef.current) * 0.35 + 1;
      const baseSize = 7 * pulse;
      const progress = Math.min(1, elapsed / SINGULARITY_DURATION);
      const intensity = 0.3 + progress * 0.7;

      const glowLayers = [
        { radius: baseSize * 12, alpha: 0.04 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 8, alpha: 0.07 * intensity, color: '255, 180, 80' },
        { radius: baseSize * 5, alpha: 0.12 * intensity, color: '255, 160, 60' },
        { radius: baseSize * 3.5, alpha: 0.25 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 2, alpha: 0.5 * intensity, color: '255, 220, 150' },
        { radius: baseSize, alpha: 0.85 * intensity, color: '255, 255, 255' },
      ];

      glowLayers.forEach(layer => {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, layer.radius);
        gradient.addColorStop(0, `rgba(${layer.color}, ${layer.alpha})`);
        gradient.addColorStop(1, `rgba(${layer.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, layer.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Core
      ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseSize * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Energy rings
      for (let i = 0; i < 4; i++) {
        const ringRadius = baseSize * (2.5 + i * 2) + Math.sin(elapsed * 0.004 + i * 1.5) * 5;
        ctx.strokeStyle = `rgba(255, 200, 100, ${(0.12 - i * 0.025) * intensity})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawGalaxyWithPlanets = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.rotate(p.rotation);
      ctx.scale(p.scale, p.scale);

      const R = p.galaxyRadius;

      // === OUTER GLOW ===
      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.35 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.3, hexToRgba(p.color, 0.15 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.7, hexToRgba(p.color, 0.05));
      glowGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      // === CENTRAL BULGE ===
      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.6);
      coreGradient.addColorStop(0, 'rgba(255, 250, 240, 0.9)');
      coreGradient.addColorStop(0.3, hexToRgba(p.color, 0.6));
      coreGradient.addColorStop(0.7, hexToRgba(p.color, 0.2));
      coreGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // === SPIRAL ARMS ===
      for (let arm = 0; arm < p.armCount; arm++) {
        const armAngle = (arm * Math.PI * 2) / p.armCount;

        for (let i = 0; i < 30; i++) {
          const t = i / 30;
          const spiralRadius = R * (0.4 + t * 2.8);
          const spiralAngle = armAngle + t * Math.PI * 1.6;
          const px = Math.cos(spiralAngle) * spiralRadius;
          const py = Math.sin(spiralAngle) * spiralRadius;

          // Varying sizes along the arm
          const armParticleSize = R * 0.08 * (1 - t * 0.5) * (0.5 + Math.random() * 0.5);
          const alpha = (1 - t) * 0.5 + 0.1;

          ctx.fillStyle = hexToRgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(armParticleSize, 0.3), 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright clusters along arms
        for (let c = 0; c < 5; c++) {
          const t = 0.2 + c * 0.18;
          const clusterRadius = R * (0.4 + t * 2.5);
          const clusterAngle = armAngle + t * Math.PI * 1.6;
          const cx = Math.cos(clusterAngle) * clusterRadius;
          const cy = Math.sin(clusterAngle) * clusterRadius;

          const clusterGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.3);
          clusterGradient.addColorStop(0, hexToRgba('#ffffff', 0.3));
          clusterGradient.addColorStop(0.5, hexToRgba(p.color, 0.15));
          clusterGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = clusterGradient;
          ctx.beginPath();
          ctx.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // === PLANETS ===
      p.planets.forEach(planet => {
        // Orbit ring
        ctx.strokeStyle = hexToRgba(planet.glowColor, 0.08);
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, planet.distance, 0, Math.PI * 2);
        ctx.stroke();

        // Planet position
        const pAngle = planet.angle;
        const px = Math.cos(pAngle) * planet.distance;
        const py = Math.sin(pAngle) * planet.distance;

        // Planet glow
        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, planet.size * 4);
        pGlow.addColorStop(0, hexToRgba(planet.glowColor, 0.4));
        pGlow.addColorStop(0.5, hexToRgba(planet.glowColor, 0.15));
        pGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, planet.size * 4, 0, Math.PI * 2);
        ctx.fill();

        // Planet body with gradient (3D effect)
        const pBody = ctx.createRadialGradient(
          px - planet.size * 0.3, py - planet.size * 0.3, 0,
          px, py, planet.size
        );
        pBody.addColorStop(0, hexToRgba('#ffffff', 0.9));
        pBody.addColorStop(0.4, hexToRgba(planet.color, 0.8));
        pBody.addColorStop(1, hexToRgba(planet.color, 0.3));
        ctx.fillStyle = pBody;
        ctx.beginPath();
        ctx.arc(px, py, planet.size, 0, Math.PI * 2);
        ctx.fill();

        // Small ring for some planets
        if (planet.size > 2) {
          ctx.strokeStyle = hexToRgba(planet.color, 0.25);
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.ellipse(px, py, planet.size * 1.8, planet.size * 0.6, 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.restore();
    };

    const drawNebula = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.scale(p.scale, p.scale);

      // Multi-layer nebula for depth
      for (let layer = 0; layer < 3; layer++) {
        const layerSize = p.size * (1 - layer * 0.25);
        const layerAlpha = 0.3 - layer * 0.08;
        const offsetX = (Math.random() - 0.5) * p.size * 0.2;
        const offsetY = (Math.random() - 0.5) * p.size * 0.2;

        const gradient = ctx.createRadialGradient(offsetX, offsetY, 0, offsetX, offsetY, layerSize);
        gradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, `${layerAlpha})`));
        gradient.addColorStop(0.6, p.color.replace(/[\d.]+\)$/, `${layerAlpha * 0.4})`));
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(offsetX, offsetY, layerSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright spots in nebula
      for (let i = 0; i < 4; i++) {
        const sx = (Math.random() - 0.5) * p.size * 0.6;
        const sy = (Math.random() - 0.5) * p.size * 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.15 + 0.05})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.random() * 1.5 + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStar = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);

      // Star glow
      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.4));
      glowGradient.addColorStop(0.4, hexToRgba(p.color, 0.15));
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      // Star core with pulse
      const pulse = Math.sin(p.pulsePhase) * 0.12 + 1;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * pulse * p.scale, 0, Math.PI * 2);
      ctx.fill();

      // Cross flare for bright stars
      if (p.size > 1.5) {
        const flareLength = p.size * 4 * pulse;
        ctx.strokeStyle = hexToRgba(p.color, 0.2);
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-flareLength, 0);
        ctx.lineTo(flareLength, 0);
        ctx.moveTo(0, -flareLength);
        ctx.lineTo(0, flareLength);
        ctx.stroke();

        // Diagonal flares
        const diagLength = flareLength * 0.5;
        ctx.strokeStyle = hexToRgba(p.color, 0.1);
        ctx.beginPath();
        ctx.moveTo(-diagLength, -diagLength);
        ctx.lineTo(diagLength, diagLength);
        ctx.moveTo(-diagLength, diagLength);
        ctx.lineTo(diagLength, -diagLength);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawDust = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.globalAlpha = p.opacity * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;

      // Clear canvas - transparent, no background fill
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Phase determination
      if (elapsed < SINGULARITY_DURATION) {
        phaseRef.current = 'singularity';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION) {
        phaseRef.current = 'explosion';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION) {
        phaseRef.current = 'formation';
      } else {
        phaseRef.current = 'drift';
      }

      // === SINGULARITY PHASE ===
      if (phaseRef.current === 'singularity') {
        drawSingularity(ctx, centerX, centerY, elapsed);

        particlesRef.current.forEach(p => {
          p.opacity = Math.min(0.2, elapsed / 1500) * 0.25;
          p.currentX = centerX + (Math.random() - 0.5) * 18;
          p.currentY = centerY + (Math.random() - 0.5) * 18;
        });
      }

      // === EXPLOSION / FORMATION / DRIFT ===
      if (phaseRef.current !== 'singularity') {
        const explosionElapsed = elapsed - SINGULARITY_DURATION;
        const explosionProgress = phaseRef.current === 'explosion'
          ? Math.min(1, explosionElapsed / EXPLOSION_DURATION)
          : 1;

        const formationElapsed = elapsed - SINGULARITY_DURATION - EXPLOSION_DURATION;
        const formationProgress = phaseRef.current === 'formation'
          ? Math.min(1, formationElapsed / FORMATION_DURATION)
          : phaseRef.current === 'drift' ? 1 : 0;

        particlesRef.current.forEach(p => {
          // Update planet orbits
          p.planets.forEach(planet => {
            planet.angle += planet.speed;
          });

          // Explosion
          if (phaseRef.current === 'explosion') {
            const easeOut = 1 - Math.pow(1 - explosionProgress, 2.5);
            p.currentX = centerX + (p.targetX - centerX) * easeOut;
            p.currentY = centerY + (p.targetY - centerY) * easeOut;
            p.opacity = Math.min(1, explosionProgress * 2.2);
            p.scale = explosionProgress * 0.35;
          }

          // Formation
          if (phaseRef.current === 'formation') {
            const easeInOut = formationProgress < 0.5
              ? 2 * formationProgress * formationProgress
              : 1 - Math.pow(-2 * formationProgress + 2, 2) / 2;

            p.scale = 0.35 + easeInOut * (p.targetScale - 0.35);
            p.opacity = Math.min(1, 0.4 + easeInOut * 0.6);

            if (p.type === 'galaxy') {
              const orbitAngle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const orbitSpeed = 0.0015 * (1 - easeInOut);
              p.currentX += Math.cos(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
              p.currentY += Math.sin(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
            }
          }

           // Drift
           if (phaseRef.current === 'drift') {
            p.pulsePhase += p.pulseSpeed;
            p.rotation += p.rotationSpeed;

            // ⬅️ نوسان: برای نورها فقط یک لرزش ریز و کوتاه
            const oscX = p.type === 'star' ? 0.01 : 0.08;
            const oscY = p.type === 'star' ? 0.008 : 0.05;

            p.currentX += p.driftX + Math.sin(p.pulsePhase * 0.5) * oscX;
            p.currentY += p.driftY + Math.cos(p.pulsePhase * 0.3) * oscY;

             
             

            if (p.type === 'galaxy') {
              const angle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const dist = Math.sqrt((p.currentX - centerX) ** 2 + (p.currentY - centerY) ** 2);
              const orbitalSpeed = 0.00003 * (200 / (dist + 60));
              p.currentX += Math.cos(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
              p.currentY += Math.sin(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
            }
          }

          // Draw
          ctx.globalAlpha = p.opacity;
          switch (p.type) {
            case 'galaxy':
              drawGalaxyWithPlanets(ctx, p);
              break;
            case 'nebula':
              drawNebula(ctx, p);
              break;
            case 'star':
              drawStar(ctx, p);
              break;
            case 'dust':
              drawDust(ctx, p);
              break;
          }
          ctx.globalAlpha = 1;
        });

        // Explosion flash
        if (phaseRef.current === 'explosion' && explosionProgress < 0.2) {
          const flashAlpha = (0.2 - explosionProgress) / 0.2;
          const flashRadius = 400 * explosionProgress * 5;
          const flashGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, flashRadius);
          flashGradient.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * 0.7})`);
          flashGradient.addColorStop(0.3, `rgba(255, 220, 150, ${flashAlpha * 0.35})`);
          flashGradient.addColorStop(0.6, `rgba(255, 180, 100, ${flashAlpha * 0.15})`);
          flashGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = flashGradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      // Completion
      if (elapsed >= TOTAL_DURATION && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCycleCompleteRef.current();
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [visible, initParticles]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{
          display: 'block',
          background: 'transparent',
        }}
      />
    </div>
  );
}*/



/*'use client';

import { useEffect, useRef, useCallback } from 'react';

interface BigBangExpansionProps {
  visible: boolean;
  onCycleComplete: () => void;
}

interface Planet {
  angle: number;
  distance: number;
  size: number;
  color: string;
  speed: number;
  glowColor: string;
}

interface Particle {
  id: number;
  size: number;
  color: string;
  opacity: number;
  glowSize: number;
  type: 'star' | 'galaxy' | 'nebula' | 'dust';
  rotationSpeed: number;
  rotation: number;
  scale: number;
  targetScale: number;
  pulsePhase: number;
  pulseSpeed: number;
  driftX: number;
  driftY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  planets: Planet[];
  galaxyRadius: number;
  armCount: number;
  coreGlowIntensity: number;
}

const GALAXY_COLORS = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#98d8c8', '#f7dc6f', '#bb8fce', '#85c1e9',
  '#f8b500', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6',
  '#e67e22', '#1abc9c', '#fd79a8', '#6c5ce7', '#00cec9',
  '#e17055', '#81ecec', '#74b9ff', '#a29bfe', '#00b894',
  '#ff7675', '#fab1a0', '#55efc4', '#dfe6e9',
];

const NEBULA_COLORS = [
  'rgba(255, 107, 107, 0.25)', 'rgba(78, 205, 196, 0.2)',
  'rgba(69, 183, 209, 0.22)', 'rgba(150, 206, 180, 0.18)',
  'rgba(255, 234, 167, 0.2)', 'rgba(221, 160, 221, 0.22)',
  'rgba(152, 216, 200, 0.18)', 'rgba(187, 143, 206, 0.2)',
  'rgba(133, 193, 233, 0.22)', 'rgba(116, 185, 255, 0.18)',
  'rgba(162, 155, 254, 0.2)', 'rgba(85, 239, 196, 0.15)',
];

const STAR_COLORS = [
  '#ffffff', '#fffacd', '#ffe4b5', '#ffd700', '#ffefd5',
  '#e6e6fa', '#b0e0e6', '#afeeee', '#87ceeb', '#add8e6',
  '#f0f8ff', '#fff8dc', '#fff5ee', '#f5fffa', '#ffe4e1',
  '#e0ffff', '#f0ffff', '#fffaf0', '#fdf5e6', '#faebd7',
];

const PLANET_COLORS = [
  '#ff8c42', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dda0dd', '#85c1e9', '#f7dc6f', '#bb8fce', '#98d8c8',
  '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22',
  '#1abc9c', '#74b9ff', '#a29bfe', '#81ecec', '#55efc4',
];

const PARTICLE_COUNT = 350;
const SINGULARITY_DURATION = 2500;
const EXPLOSION_DURATION = 4000;
const FORMATION_DURATION = 7000;
const DRIFT_DURATION = 26500;
const TOTAL_DURATION = SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION + DRIFT_DURATION;

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function createPlanets(galaxySize: number): Planet[] {
  const count = Math.floor(Math.random() * 3) + 2; // 2-4 planets
  const planets: Planet[] = [];
  for (let i = 0; i < count; i++) {
    const color = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];
    planets.push({
      angle: Math.random() * Math.PI * 2,
      distance: galaxySize * (0.6 + Math.random() * 1.2),
      size: Math.random() * 2.5 + 1,
      color,
      speed: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
      glowColor: color,
    });
  }
  return planets;
}

export default function BigBangExpansion({ visible, onCycleComplete }: BigBangExpansionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const phaseRef = useRef<'singularity' | 'explosion' | 'formation' | 'drift'>('singularity');
  const singularityPulseRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const onCycleCompleteRef = useRef(onCycleComplete);
  onCycleCompleteRef.current = onCycleComplete;

  const initParticles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Horizontal spread - much wider than vertical, no artificial limit
    const spreadX = rect.width * 0.7;
    const spreadY = rect.height * 0.3;

    particlesRef.current = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      // Elliptical distribution - much wider horizontally
      const distX = Math.pow(Math.random(), 0.4) * spreadX;
      const distY = Math.pow(Math.random(), 0.4) * spreadY;

      const typeRand = Math.random();
      const type = typeRand < 0.35 ? 'star' : typeRand < 0.6 ? 'galaxy' : typeRand < 0.85 ? 'nebula' : 'dust';

      const targetX = centerX + Math.cos(angle) * distX;
      const targetY = centerY + Math.sin(angle) * distY;

      const galaxySize = Math.random() * 6 + 4; // Bigger galaxies
      const armCount = Math.floor(Math.random() * 2) + 2; // 2-3 arms

      particlesRef.current.push({
        id: i,
        size: type === 'galaxy' ? galaxySize :
              type === 'nebula' ? Math.random() * 35 + 18 :
              type === 'star' ? Math.random() * 2.5 + 0.5 :
              Math.random() * 1.5 + 0.3,
        color: type === 'star' ? STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)] :
               type === 'galaxy' ? GALAXY_COLORS[Math.floor(Math.random() * GALAXY_COLORS.length)] :
               type === 'nebula' ? NEBULA_COLORS[Math.floor(Math.random() * NEBULA_COLORS.length)] :
               'rgba(200, 200, 200, 0.35)',
        opacity: 0,
        glowSize: type === 'galaxy' ? Math.random() * 25 + 12 : Math.random() * 8 + 3,
        type,
        rotationSpeed: (Math.random() - 0.5) * 0.012,
        rotation: Math.random() * Math.PI * 2,
        scale: 0,
        targetScale: type === 'galaxy' ? Math.random() * 0.9 + 0.6 :
                      type === 'nebula' ? Math.random() * 1.4 + 0.8 :
                      Math.random() * 0.55 + 0.3,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        driftX: (Math.random() - 0.5) * 0.2,
        driftY: (Math.random() - 0.5) * 0.1,
        targetX,
        targetY,
        currentX: centerX,
        currentY: centerY,
        planets: type === 'galaxy' ? createPlanets(galaxySize) : [],
        galaxyRadius: galaxySize,
        armCount,
        coreGlowIntensity: Math.random() * 0.3 + 0.5,
      });
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    hasCompletedRef.current = false;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      initParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    startTimeRef.current = performance.now();

    const drawSingularity = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, elapsed: number) => {
      singularityPulseRef.current += 0.06;
      const pulse = Math.sin(singularityPulseRef.current) * 0.35 + 1;
      const baseSize = 7 * pulse;
      const progress = Math.min(1, elapsed / SINGULARITY_DURATION);
      const intensity = 0.3 + progress * 0.7;

      const glowLayers = [
        { radius: baseSize * 12, alpha: 0.04 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 8, alpha: 0.07 * intensity, color: '255, 180, 80' },
        { radius: baseSize * 5, alpha: 0.12 * intensity, color: '255, 160, 60' },
        { radius: baseSize * 3.5, alpha: 0.25 * intensity, color: '255, 200, 100' },
        { radius: baseSize * 2, alpha: 0.5 * intensity, color: '255, 220, 150' },
        { radius: baseSize, alpha: 0.85 * intensity, color: '255, 255, 255' },
      ];

      glowLayers.forEach(layer => {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, layer.radius);
        gradient.addColorStop(0, `rgba(${layer.color}, ${layer.alpha})`);
        gradient.addColorStop(1, `rgba(${layer.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, layer.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Core
      ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseSize * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Energy rings
      for (let i = 0; i < 4; i++) {
        const ringRadius = baseSize * (2.5 + i * 2) + Math.sin(elapsed * 0.004 + i * 1.5) * 5;
        ctx.strokeStyle = `rgba(255, 200, 100, ${(0.12 - i * 0.025) * intensity})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawGalaxyWithPlanets = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.rotate(p.rotation);
      ctx.scale(p.scale, p.scale);

      const R = p.galaxyRadius;

      // === OUTER GLOW ===
      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.35 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.3, hexToRgba(p.color, 0.15 * p.coreGlowIntensity));
      glowGradient.addColorStop(0.7, hexToRgba(p.color, 0.05));
      glowGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      // === CENTRAL BULGE ===
      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.6);
      coreGradient.addColorStop(0, 'rgba(255, 250, 240, 0.9)');
      coreGradient.addColorStop(0.3, hexToRgba(p.color, 0.6));
      coreGradient.addColorStop(0.7, hexToRgba(p.color, 0.2));
      coreGradient.addColorStop(1, hexToRgba(p.color, 0));
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // === SPIRAL ARMS ===
      for (let arm = 0; arm < p.armCount; arm++) {
        const armAngle = (arm * Math.PI * 2) / p.armCount;

        for (let i = 0; i < 30; i++) {
          const t = i / 30;
          const spiralRadius = R * (0.4 + t * 2.8);
          const spiralAngle = armAngle + t * Math.PI * 1.6;
          const px = Math.cos(spiralAngle) * spiralRadius;
          const py = Math.sin(spiralAngle) * spiralRadius;

          // Varying sizes along the arm
          const armParticleSize = R * 0.08 * (1 - t * 0.5) * (0.5 + Math.random() * 0.5);
          const alpha = (1 - t) * 0.5 + 0.1;

          ctx.fillStyle = hexToRgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(armParticleSize, 0.3), 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright clusters along arms
        for (let c = 0; c < 5; c++) {
          const t = 0.2 + c * 0.18;
          const clusterRadius = R * (0.4 + t * 2.5);
          const clusterAngle = armAngle + t * Math.PI * 1.6;
          const cx = Math.cos(clusterAngle) * clusterRadius;
          const cy = Math.sin(clusterAngle) * clusterRadius;

          const clusterGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.3);
          clusterGradient.addColorStop(0, hexToRgba('#ffffff', 0.3));
          clusterGradient.addColorStop(0.5, hexToRgba(p.color, 0.15));
          clusterGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = clusterGradient;
          ctx.beginPath();
          ctx.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // === PLANETS ===
      p.planets.forEach(planet => {
        // Orbit ring
        ctx.strokeStyle = hexToRgba(planet.glowColor, 0.08);
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, planet.distance, 0, Math.PI * 2);
        ctx.stroke();

        // Planet position
        const pAngle = planet.angle;
        const px = Math.cos(pAngle) * planet.distance;
        const py = Math.sin(pAngle) * planet.distance;

        // Planet glow
        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, planet.size * 4);
        pGlow.addColorStop(0, hexToRgba(planet.glowColor, 0.4));
        pGlow.addColorStop(0.5, hexToRgba(planet.glowColor, 0.15));
        pGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, planet.size * 4, 0, Math.PI * 2);
        ctx.fill();

        // Planet body with gradient (3D effect)
        const pBody = ctx.createRadialGradient(
          px - planet.size * 0.3, py - planet.size * 0.3, 0,
          px, py, planet.size
        );
        pBody.addColorStop(0, hexToRgba('#ffffff', 0.9));
        pBody.addColorStop(0.4, hexToRgba(planet.color, 0.8));
        pBody.addColorStop(1, hexToRgba(planet.color, 0.3));
        ctx.fillStyle = pBody;
        ctx.beginPath();
        ctx.arc(px, py, planet.size, 0, Math.PI * 2);
        ctx.fill();

        // Small ring for some planets
        if (planet.size > 2) {
          ctx.strokeStyle = hexToRgba(planet.color, 0.25);
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.ellipse(px, py, planet.size * 1.8, planet.size * 0.6, 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.restore();
    };

    const drawNebula = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.scale(p.scale, p.scale);

      // Multi-layer nebula for depth
      for (let layer = 0; layer < 3; layer++) {
        const layerSize = p.size * (1 - layer * 0.25);
        const layerAlpha = 0.3 - layer * 0.08;
        const offsetX = (Math.random() - 0.5) * p.size * 0.2;
        const offsetY = (Math.random() - 0.5) * p.size * 0.2;

        const gradient = ctx.createRadialGradient(offsetX, offsetY, 0, offsetX, offsetY, layerSize);
        gradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, `${layerAlpha})`));
        gradient.addColorStop(0.6, p.color.replace(/[\d.]+\)$/, `${layerAlpha * 0.4})`));
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(offsetX, offsetY, layerSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright spots in nebula
      for (let i = 0; i < 4; i++) {
        const sx = (Math.random() - 0.5) * p.size * 0.6;
        const sy = (Math.random() - 0.5) * p.size * 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.15 + 0.05})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.random() * 1.5 + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStar = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);

      // Star glow
      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.glowSize);
      glowGradient.addColorStop(0, hexToRgba(p.color, 0.4));
      glowGradient.addColorStop(0.4, hexToRgba(p.color, 0.15));
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, p.glowSize, 0, Math.PI * 2);
      ctx.fill();

      // Star core with pulse
      const pulse = Math.sin(p.pulsePhase) * 0.3 + 1;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * pulse * p.scale, 0, Math.PI * 2);
      ctx.fill();

      // Cross flare for bright stars
      if (p.size > 1.5) {
        const flareLength = p.size * 4 * pulse;
        ctx.strokeStyle = hexToRgba(p.color, 0.2);
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-flareLength, 0);
        ctx.lineTo(flareLength, 0);
        ctx.moveTo(0, -flareLength);
        ctx.lineTo(0, flareLength);
        ctx.stroke();

        // Diagonal flares
        const diagLength = flareLength * 0.5;
        ctx.strokeStyle = hexToRgba(p.color, 0.1);
        ctx.beginPath();
        ctx.moveTo(-diagLength, -diagLength);
        ctx.lineTo(diagLength, diagLength);
        ctx.moveTo(-diagLength, diagLength);
        ctx.lineTo(diagLength, -diagLength);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawDust = (ctx: CanvasRenderingContext2D, p: Particle) => {
      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.globalAlpha = p.opacity * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;

      // Clear canvas - transparent, no background fill
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Phase determination
      if (elapsed < SINGULARITY_DURATION) {
        phaseRef.current = 'singularity';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION) {
        phaseRef.current = 'explosion';
      } else if (elapsed < SINGULARITY_DURATION + EXPLOSION_DURATION + FORMATION_DURATION) {
        phaseRef.current = 'formation';
      } else {
        phaseRef.current = 'drift';
      }

      // === SINGULARITY PHASE ===
      if (phaseRef.current === 'singularity') {
        drawSingularity(ctx, centerX, centerY, elapsed);

        particlesRef.current.forEach(p => {
          p.opacity = Math.min(0.2, elapsed / 1500) * 0.25;
          p.currentX = centerX + (Math.random() - 0.5) * 18;
          p.currentY = centerY + (Math.random() - 0.5) * 18;
        });
      }

      // === EXPLOSION / FORMATION / DRIFT ===
      if (phaseRef.current !== 'singularity') {
        const explosionElapsed = elapsed - SINGULARITY_DURATION;
        const explosionProgress = phaseRef.current === 'explosion'
          ? Math.min(1, explosionElapsed / EXPLOSION_DURATION)
          : 1;

        const formationElapsed = elapsed - SINGULARITY_DURATION - EXPLOSION_DURATION;
        const formationProgress = phaseRef.current === 'formation'
          ? Math.min(1, formationElapsed / FORMATION_DURATION)
          : phaseRef.current === 'drift' ? 1 : 0;

        particlesRef.current.forEach(p => {
          // Update planet orbits
          p.planets.forEach(planet => {
            planet.angle += planet.speed;
          });

          // Explosion
          if (phaseRef.current === 'explosion') {
            const easeOut = 1 - Math.pow(1 - explosionProgress, 2.5);
            p.currentX = centerX + (p.targetX - centerX) * easeOut;
            p.currentY = centerY + (p.targetY - centerY) * easeOut;
            p.opacity = Math.min(1, explosionProgress * 2.2);
            p.scale = explosionProgress * 0.35;
          }

          // Formation
          if (phaseRef.current === 'formation') {
            const easeInOut = formationProgress < 0.5
              ? 2 * formationProgress * formationProgress
              : 1 - Math.pow(-2 * formationProgress + 2, 2) / 2;

            p.scale = 0.35 + easeInOut * (p.targetScale - 0.35);
            p.opacity = Math.min(1, 0.4 + easeInOut * 0.6);

            if (p.type === 'galaxy') {
              const orbitAngle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const orbitSpeed = 0.0015 * (1 - easeInOut);
              p.currentX += Math.cos(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
              p.currentY += Math.sin(orbitAngle + Math.PI / 2) * orbitSpeed * 40;
            }
          }

          // Drift
          if (phaseRef.current === 'drift') {
            p.pulsePhase += p.pulseSpeed;
            p.rotation += p.rotationSpeed;
            p.currentX += p.driftX + Math.sin(p.pulsePhase * 0.5) * 0.12;
            p.currentY += p.driftY + Math.cos(p.pulsePhase * 0.3) * 0.08;

            if (p.type === 'galaxy') {
              const angle = Math.atan2(p.currentY - centerY, p.currentX - centerX);
              const dist = Math.sqrt((p.currentX - centerX) ** 2 + (p.currentY - centerY) ** 2);
              const orbitalSpeed = 0.00003 * (200 / (dist + 60));
              p.currentX += Math.cos(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
              p.currentY += Math.sin(angle + Math.PI / 2) * orbitalSpeed * dist * 0.08;
            }
          }

          // Draw
          ctx.globalAlpha = p.opacity;
          switch (p.type) {
            case 'galaxy':
              drawGalaxyWithPlanets(ctx, p);
              break;
            case 'nebula':
              drawNebula(ctx, p);
              break;
            case 'star':
              drawStar(ctx, p);
              break;
            case 'dust':
              drawDust(ctx, p);
              break;
          }
          ctx.globalAlpha = 1;
        });

        // Explosion flash
        if (phaseRef.current === 'explosion' && explosionProgress < 0.2) {
          const flashAlpha = (0.2 - explosionProgress) / 0.2;
          const flashRadius = 400 * explosionProgress * 5;
          const flashGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, flashRadius);
          flashGradient.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * 0.7})`);
          flashGradient.addColorStop(0.3, `rgba(255, 220, 150, ${flashAlpha * 0.35})`);
          flashGradient.addColorStop(0.6, `rgba(255, 180, 100, ${flashAlpha * 0.15})`);
          flashGradient.addColorStop(1, 'transparent');
          ctx.fillStyle = flashGradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      // Completion
      if (elapsed >= TOTAL_DURATION && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCycleCompleteRef.current();
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [visible, initParticles]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{
          display: 'block',
          background: 'transparent',
        }}
      />
    </div>
  );
}*/








 





 
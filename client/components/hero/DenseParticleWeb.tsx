/*'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  opacity: number;
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const PARTICLE_COUNT = 180;
  const CONNECTION_DIST = 120;
  const CAMERA_DIST = 700;
  const DEPTH = 320;
  const ROT_SPEED = 0.25;        // چرخش حول محور Y
  const TILT_BASE = 0.25;        // ✅ شیب پایه (رادیان)
  const TILT_RANGE = 0.5;       // ✅ دامنه‌ی نوسان شیب — دوربین بالا/پایین می‌ره
  const TILT_SPEED = 0.3;       // ✅ سرعت نوسان شیب

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: (Math.random() - 0.5) * DEPTH,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        vz: (Math.random() - 0.5) * 0.4,
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
      });
    }
    return particles;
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

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
      }
    };
    resize();

    particlesRef.current = initParticles(
      canvas.width / window.devicePixelRatio,
      canvas.height / window.devicePixelRatio
    );

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const time = Date.now() / 1000;
      const mx = mouseRef.current.x / window.devicePixelRatio;
      const my = mouseRef.current.y / window.devicePixelRatio;

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      const cx = w / 2;
      const cy = h / 2;
      const cz = 0;

      const angleY = time * ROT_SPEED;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // ✅ شیب دوربین با زمان نوسان می‌کنه — دوربین دور جسم می‌چرخه
      const angleX = TILT_BASE + Math.sin(time * TILT_SPEED) * TILT_RANGE;
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      particles.forEach((p) => {
        const mdx = p.x - mx;
        const mdy = p.y - my;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150 && mDist > 0) {
          const force = ((150 - mDist) / 150) * 0.5;
          p.vx += (mdx / mDist) * force;
          p.vy += (mdy / mDist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        if (p.z < -DEPTH / 2 || p.z > DEPTH / 2) p.vz *= -1;
        p.x = Math.max(0, Math.min(w, p.x));
        p.y = Math.max(0, Math.min(h, p.y));
        p.z = Math.max(-DEPTH / 2, Math.min(DEPTH / 2, p.z));

        p.vx *= 0.99;
        p.vy *= 0.99;
        p.vz *= 0.99;

        p.opacity = Math.min(fadeRef.current, 1);
      });

      const proj = particles.map((p) => {
        const X = p.x - cx;
        const Y = p.y - cy;
        const Z = p.z - cz;

        // چرخش حول محور Y
        const x1 = X * cosY + Z * sinY;
        const z1 = -X * sinY + Z * cosY;

        // ✅ چرخش حول محور X با زاویه‌ی متغیر (دوربین اوربیت می‌کنه)
        const y2 = Y * cosX - z1 * sinX;
        const z2 = Y * sinX + z1 * cosX;

        const dz = Math.max(60, CAMERA_DIST - z2);
        const scale = CAMERA_DIST / dz;
        const depth = Math.max(0.35, Math.min(1.2, scale));

        return {
          px: cx + x1 * scale,
          py: cy + y2 * scale,
          depth,
        };
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dz3 = a.z - b.z;
          const dist3d = Math.sqrt(dx * dx + dy * dy + dz3 * dz3);

          if (dist3d < CONNECTION_DIST) {
            const pa = proj[i];
            const pb = proj[j];
            const alpha =
              (1 - dist3d / CONNECTION_DIST) * a.opacity * b.opacity * 0.5 *
              ((pa.depth + pb.depth) / 2);
            ctx.beginPath();
            ctx.moveTo(pa.px, pa.py);
            ctx.lineTo(pb.px, pb.py);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8 * ((pa.depth + pb.depth) / 2);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p, i) => {
        const pr = proj[i];
        const pulse = Math.sin(time * 2 + p.x * 0.01) * 0.3 + 0.7;
        const depthAlpha = p.opacity * pr.depth;

        const glowR = Math.max(0.5, p.radius * 4 * pr.depth);
        const glow = ctx.createRadialGradient(pr.px, pr.py, 0, pr.px, pr.py, glowR);
        glow.addColorStop(0, `rgba(0, 212, 255, ${depthAlpha * 0.3 * pulse})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pr.px, pr.py, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pr.px, pr.py, Math.max(0.3, p.radius * pulse * pr.depth), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${depthAlpha})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}*/

/*'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;        // ✅ جدید: عمق
  vx: number;
  vy: number;
  vz: number;       // ✅ جدید: حرکت در عمق
  radius: number;
  opacity: number;
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const PARTICLE_COUNT = 180;
  const CONNECTION_DIST = 120;
  const CAMERA_DIST = 700;    // فاصله‌ی دوربین
  const DEPTH = 320;          // عمق فضای سه‌بعدی (مقدار z از -160 تا +160)
  const ROT_SPEED = 0.25;     // سرعت چرخش حول محور Y
  const TILT = 0.25;          // شیب ثابت حول محور X (حس سه‌بعدی بیشتر)

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: (Math.random() - 0.5) * DEPTH,               // ✅ پخش در عمق
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        vz: (Math.random() - 0.5) * 0.4,                // ✅ حرکت ملایم در عمق
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
      });
    }
    return particles;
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

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
      }
    };
    resize();

    particlesRef.current = initParticles(
      canvas.width / window.devicePixelRatio,
      canvas.height / window.devicePixelRatio
    );

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const time = Date.now() / 1000;
      const mx = mouseRef.current.x / window.devicePixelRatio;
      const my = mouseRef.current.y / window.devicePixelRatio;

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      const cx = w / 2;
      const cy = h / 2;
      const cz = 0; // مرکز عمق

      // ── زوایای چرخش سه‌بعدی ──
      const angleY = time * ROT_SPEED;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(TILT);
      const sinX = Math.sin(TILT);

      // ── آپدیت فیزیک در فضای سه‌بعدی (همان منطق قبلی + عمق) ──
      particles.forEach((p) => {
        // دافعه‌ی موس (روی صفحه‌ی x/y)
        const mdx = p.x - mx;
        const mdy = p.y - my;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150 && mDist > 0) {
          const force = ((150 - mDist) / 150) * 0.5;
          p.vx += (mdx / mDist) * force;
          p.vy += (mdy / mDist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // برخورد به دیواره‌های باکس سه‌بعدی
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        if (p.z < -DEPTH / 2 || p.z > DEPTH / 2) p.vz *= -1;
        p.x = Math.max(0, Math.min(w, p.x));
        p.y = Math.max(0, Math.min(h, p.y));
        p.z = Math.max(-DEPTH / 2, Math.min(DEPTH / 2, p.z));

        p.vx *= 0.99;
        p.vy *= 0.99;
        p.vz *= 0.99;

        p.opacity = Math.min(fadeRef.current, 1);
      });

      // ── چرخش سه‌بعدی + پرسپکتیو ──
      // ابتدا انتقال به مرکز، بعد چرخش حول Y، بعد چرخش حول X
      const proj = particles.map((p) => {
        const X = p.x - cx;
        const Y = p.y - cy;
        const Z = p.z - cz;

        // چرخش حول محور Y
        const x1 = X * cosY + Z * sinY;
        const z1 = -X * sinY + Z * cosY;

        // چرخش حول محور X (شیب)
        const y2 = Y * cosX - z1 * sinX;
        const z2 = Y * sinX + z1 * cosX;

        // پرسپکتیو — جلوگیری از تقسیم بر صفر/منفی
        const dz = Math.max(60, CAMERA_DIST - z2);
        const scale = CAMERA_DIST / dz;
        const depth = Math.max(0.35, Math.min(1.2, scale));

        return {
          px: cx + x1 * scale,
          py: cy + y2 * scale,
          depth,
        };
      });

      // ── اتصالات: فاصله‌ی سه‌بعدی واقعی (ساختار ثابت می‌ماند) ──
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dz3 = a.z - b.z;
          const dist3d = Math.sqrt(dx * dx + dy * dy + dz3 * dz3);

          if (dist3d < CONNECTION_DIST) {
            const pa = proj[i];
            const pb = proj[j];
            const alpha =
              (1 - dist3d / CONNECTION_DIST) * a.opacity * b.opacity * 0.5 *
              ((pa.depth + pb.depth) / 2);
            ctx.beginPath();
            ctx.moveTo(pa.px, pa.py);
            ctx.lineTo(pb.px, pb.py);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8 * ((pa.depth + pb.depth) / 2);
            ctx.stroke();
          }
        }
      }

      // ── رسم نقاط (همان استایل اصلی + بزرگ‌نمایی با عمق) ──
      particles.forEach((p, i) => {
        const pr = proj[i];
        const pulse = Math.sin(time * 2 + p.x * 0.01) * 0.3 + 0.7;
        const depthAlpha = p.opacity * pr.depth;

        const glowR = Math.max(0.5, p.radius * 4 * pr.depth);
        const glow = ctx.createRadialGradient(pr.px, pr.py, 0, pr.px, pr.py, glowR);
        glow.addColorStop(0, `rgba(0, 212, 255, ${depthAlpha * 0.3 * pulse})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pr.px, pr.py, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pr.px, pr.py, Math.max(0.3, p.radius * pulse * pr.depth), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${depthAlpha})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}*/







/*'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const PARTICLE_COUNT = 180;
  const CONNECTION_DIST = 120;
  const CAMERA_DIST = 700;     // فاصله‌ی دوربین — هرچی بیشتر، چرخش ملایم‌تر
  const ROT_SPEED = 0.25;      // سرعت چرخش (رادیان بر ثانیه) — یک دور کامل ~25 ثانیه

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
      });
    }
    return particles;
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

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
      }
    };
    resize();

    particlesRef.current = initParticles(
      canvas.width / window.devicePixelRatio,
      canvas.height / window.devicePixelRatio
    );

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const time = Date.now() / 1000;

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      // ── زاویه‌ی چرخش فعلی ──
      const angle = time * ROT_SPEED;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const cx = w / 2;
      const cy = h / 2;

      // ── تبدیل موقعیت موس به فضای مدل (چرخش معکوس) تا فیزیک اصلی دست‌نخورده بماند ──
      const msx = mouseRef.current.x / window.devicePixelRatio;
      const msy = mouseRef.current.y / window.devicePixelRatio;
      const s = msx - cx;
      const denom = CAMERA_DIST * cosA + s * sinA;
      const modelMx = cx + (s * CAMERA_DIST) / (denom || 1);
      const modelScale = CAMERA_DIST / (CAMERA_DIST - (modelMx - cx) * sinA);
      const modelMy = cy + (msy - cy) / (modelScale || 1);

      // ── آپدیت فیزیک (دقیقاً مثل نسخه‌ی اصلی، در فضای مدل) ──
      particles.forEach((p) => {
        const mdx = p.x - modelMx;
        const mdy = p.y - modelMy;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150 && mDist > 0) {
          const force = ((150 - mDist) / 150) * 0.5;
          p.vx += (mdx / mDist) * force;
          p.vy += (mdy / mDist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x));
        p.y = Math.max(0, Math.min(h, p.y));

        p.vx *= 0.99;
        p.vy *= 0.99;

        p.opacity = Math.min(fadeRef.current, 1);
      });

      // ── پروجکت سه‌بعدی: چرخش حول محور Y مرکز صفحه + پرسپکتیو ──
      // خروجی: px, py روی صفحه + depth برای بزرگ‌نمایی/محو شدگی
      const proj = particles.map((p) => {
        const X = p.x - cx;
        const x3 = X * cosA;
        const z3 = X * sinA;                      // عمق: منفی = دور، مثبت = نزدیک
        const dz = Math.max(60, CAMERA_DIST - z3); // جلوگیری از تقسیم بر صفر/منفی
        const scale = CAMERA_DIST / dz;
        const depth = Math.max(0.35, Math.min(1.15, scale)); // عامل عمق (۰.۳۵ تا ۱.۱۵)
        return {
          px: cx + x3 * scale,
          py: cy + (p.y - cy) * scale,
          depth,
        };
      });

      // ── اتصالات (همان منطق قبلی، فقط با مختصات پروجکت‌شده) ──
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const pa = proj[i];
          const pb = proj[j];
          const dx = pa.px - pb.px;
          const dy = pa.py - pb.py;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const alpha =
              (1 - dist / CONNECTION_DIST) * a.opacity * b.opacity * 0.5 *
              ((pa.depth + pb.depth) / 2); // ✅ خطوط دور کمی کم‌رنگ‌تر
            ctx.beginPath();
            ctx.moveTo(pa.px, pa.py);
            ctx.lineTo(pb.px, pb.py);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8 * ((pa.depth + pb.depth) / 2);
            ctx.stroke();
          }
        }
      }

      // ── رسم نقاط (همان استایل قبلی + بزرگ‌نمایی بر اساس عمق) ──
      particles.forEach((p, i) => {
        const pr = proj[i];
        const pulse = Math.sin(time * 2 + p.x * 0.01) * 0.3 + 0.7;
        const depthAlpha = p.opacity * pr.depth;

        const glowR = Math.max(0.5, p.radius * 4 * pr.depth);
        const glow = ctx.createRadialGradient(pr.px, pr.py, 0, pr.px, pr.py, glowR);
        glow.addColorStop(0, `rgba(0, 212, 255, ${depthAlpha * 0.3 * pulse})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pr.px, pr.py, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pr.px, pr.py, Math.max(0.3, p.radius * pulse * pr.depth), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${depthAlpha})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}*/









/*'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle3D {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  radius: number;
  opacity: number;
  phase: number;
  pulseSpeed: number;
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle3D[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cycleDoneRef = useRef(false);

  const PARTICLE_COUNT = 180;
  const CONNECTION_DIST = 120;
  const CYCLE_DURATION = 9000;

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle3D[] = [];
    const depth = 420;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = (Math.random() - 0.5) * w * 1.4;
      const y = (Math.random() - 0.5) * h * 1.4;
      const z = (Math.random() - 0.5) * depth;

      particles.push({
        x,
        y,
        z,
        baseX: x,
        baseY: y,
        baseZ: z,
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.8 + Math.random() * 1.6,
      });
    }

    return particles;
  }, []);

  const finishCycle = useCallback(() => {
    if (cycleDoneRef.current) return;
    cycleDoneRef.current = true;

    setIsActive(false);
    setTimeout(() => {
      onCycleComplete();
    }, 800);
  }, [onCycleComplete]);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      fadeRef.current = 0;
      cycleDoneRef.current = false;

      const timer = setTimeout(() => {
        finishCycle();
      }, CYCLE_DURATION);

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

    const handleMouseLeave = () => {
      mouseRef.current = { x: 0, y: 0 };
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      }
    };
    resize();

    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = rect?.width || 800;
    const h = rect?.height || 400;

    particlesRef.current = initParticles(w, h);

    const project = (p: Particle3D, time: number, w: number, h: number) => {
      const cameraX = Math.sin(time * 0.00018) * 28 + mouseRef.current.x * 18;
      const cameraY = Math.cos(time * 0.00015) * 18 + mouseRef.current.y * 12;
      const cameraZ = 260 + Math.sin(time * 0.00012) * 35;
    
      const wave = Math.sin(time * 0.0012 + p.baseX * 0.008 + p.baseY * 0.006) * 16;
      const driftX = Math.sin(time * 0.0004 + p.phase) * 6;
      const driftY = Math.cos(time * 0.0005 + p.phase) * 6;
      const driftZ = Math.sin(time * 0.00035 + p.phase * 1.3) * 18;
    
      const x3 = p.baseX + driftX;
      const y3 = p.baseY + driftY + wave * 0.35;
      const z3 = p.baseZ + driftZ + wave;
    
      // ✅ FIX: prevent zero/negative denominator → scale is always positive
      const dz = Math.max(40, cameraZ - z3);
      const scale = Math.min(cameraZ / dz, 3); // cap upper bound too
    
      const sx = w / 2 + (x3 - cameraX) * scale;
      const sy = h / 2 + (y3 - cameraY) * scale;
    
      return { sx, sy, scale, z: z3 };
    };

    const animate = (time: number) => {
      if (!ctx || !canvas) return;

      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width || 800;
      const h = rect?.height || 400;

      ctx.clearRect(0, 0, w, h);

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      const particles = particlesRef.current;
      const projected = particles.map((p) => {
        const pr = project(p, time, w, h);
        p.x = pr.sx;
        p.y = pr.sy;
        p.z = pr.z;
        p.opacity = Math.min(fadeRef.current, 1);
        return pr;
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const pa = projected[i];
          const pb = projected[j];

          const dx = pa.sx - pb.sx;
          const dy = pa.sy - pb.sy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const depthFactor = Math.max(0.25, Math.min(1.2, (pa.scale + pb.scale) / 2));
            const alpha = (1 - dist / CONNECTION_DIST) * a.opacity * b.opacity * 0.5 * depthFactor;

            ctx.beginPath();
            ctx.moveTo(pa.sx, pa.sy);
            ctx.lineTo(pb.sx, pb.sy);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      particles.forEach((p, i) => {
        const pr = projected[i];
        const pulse = Math.sin(time * 0.002 * p.pulseSpeed + p.phase) * 0.5 + 0.5;
        const brightness = 0.45 + pulse * 0.55;
        const depthAlpha = Math.max(0.15, Math.min(1, pr.scale * 0.75));
        const finalOpacity = p.opacity * depthAlpha;

        const glowSize = Math.max(0.5, p.radius * 4 * pr.scale);

        const glow = ctx.createRadialGradient(pr.sx, pr.sy, 0, pr.sx, pr.sy, glowSize);
        glow.addColorStop(0, `rgba(0, 212, 255, ${finalOpacity * 0.3 * brightness})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, glowSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, p.radius * pr.scale * (0.8 + pulse * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${finalOpacity * brightness})`;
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
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}*/








/*'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) 
{
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const PARTICLE_COUNT = 180;
  const CONNECTION_DIST = 120;

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
      });
    }
    return particles;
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

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouseMove);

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

    particlesRef.current = initParticles(
      canvas.width / window.devicePixelRatio,
      canvas.height / window.devicePixelRatio
    );

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const time = Date.now() / 1000;
      const mx = mouseRef.current.x / window.devicePixelRatio;
      const my = mouseRef.current.y / window.devicePixelRatio;

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      // Update particles
      particles.forEach((p) => {
        // Mouse repulsion
        const mdx = p.x - mx;
        const mdy = p.y - my;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150 && mDist > 0) {
          const force = (150 - mDist) / 150 * 0.5;
          p.vx += (mdx / mDist) * force;
          p.vy += (mdy / mDist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Bounce
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x));
        p.y = Math.max(0, Math.min(h, p.y));

        // Damping
        p.vx *= 0.99;
        p.vy *= 0.99;

        p.opacity = Math.min(fadeRef.current, 1);
      });

      // Draw connections (spider web)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * a.opacity * b.opacity * 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particles.forEach((p) => {
        const pulse = Math.sin(time * 2 + p.x * 0.01) * 0.3 + 0.7;

        // Glow
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        glow.addColorStop(0, `rgba(0, 212, 255, ${p.opacity * 0.3 * pulse})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${p.opacity})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}*/



'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  spawnDelay: number; // زمان تاخیر ظاهر شدن
  spawnTime: number; // زمان شروع ظاهر شدن
}

interface DenseParticleWebProps {
  visible: boolean;
  onCycleComplete: () => void;
}

export default function DenseParticleWeb({ visible, onCycleComplete }: DenseParticleWebProps) 
{
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const fadeRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const startTimeRef = useRef<number>(0); // زمان شروع انیمیشن

  const PARTICLE_COUNT = 280; // افزایش تراکم از 180 به 280
  const CONNECTION_DIST = 120;
  const SPAWN_DURATION = 2500; // مدت زمان ظاهر شدن همه نقاط (2.5 ثانیه)

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: 1.5 + Math.random() * 2,
        opacity: 0,
        spawnDelay: (i / PARTICLE_COUNT) * SPAWN_DURATION + Math.random() * 200, // تاخیر ترتیبی + تصادفی
        spawnTime: 0,
      });
    }
    return particles;
  }, []);

  useEffect(() => {
    if (visible) {
      setIsActive(true);
      fadeRef.current = 0;
      startTimeRef.current = Date.now(); // ثبت زمان شروع
      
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

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouseMove);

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

    particlesRef.current = initParticles(
      canvas.width / window.devicePixelRatio,
      canvas.height / window.devicePixelRatio
    );

    const animate = () => {
      if (!ctx || !canvas) return;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const time = Date.now() / 1000;
      const elapsed = Date.now() - startTimeRef.current; // زمان سپری شده از شروع
      const mx = mouseRef.current.x / window.devicePixelRatio;
      const my = mouseRef.current.y / window.devicePixelRatio;

      if (fadeRef.current < 1) fadeRef.current += 0.012;

      // Update particles
      particles.forEach((p) => {
        // محاسبه زمان ظاهر شدن این پارتیکل خاص
        const particleElapsed = elapsed - p.spawnDelay;
        
        if (particleElapsed > 0) {
          // پارتیکل در حال ظاهر شدن است
          const spawnProgress = Math.min(particleElapsed / 400, 1); // 400ms برای ظاهر شدن کامل
          p.opacity = spawnProgress;
          
          // حرکت فقط بعد از ظاهر شدن کامل
          if (spawnProgress >= 1) {
            // Mouse repulsion
            const mdx = p.x - mx;
            const mdy = p.y - my;
            const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
            if (mDist < 150 && mDist > 0) {
              const force = (150 - mDist) / 150 * 0.5;
              p.vx += (mdx / mDist) * force;
              p.vy += (mdy / mDist) * force;
            }

            p.x += p.vx;
            p.y += p.vy;

            // Bounce
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
            p.x = Math.max(0, Math.min(w, p.x));
            p.y = Math.max(0, Math.min(h, p.y));

            // Damping
            p.vx *= 0.99;
            p.vy *= 0.99;
          }
        } else {
          // هنوز ظاهر نشده
          p.opacity = 0;
        }
      });

      // Draw connections (spider web) - فقط بین نقاط کاملاً ظاهر شده
      for (let i = 0; i < particles.length; i++) {
        // اگر پارتیکل اول کاملاً ظاهر نشده، خط نکش
        if (particles[i].opacity < 1) continue;
        
        for (let j = i + 1; j < particles.length; j++) {
          // اگر پارتیکل دوم کاملاً ظاهر نشده، خط نکش
          if (particles[j].opacity < 1) continue;
          
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * a.opacity * b.opacity * 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particles.forEach((p) => {
        if (p.opacity === 0) return; // نقاط نامرئی را رسم نکن
        
        const pulse = Math.sin(time * 2 + p.x * 0.01) * 0.3 + 0.7;

        // Glow
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        glow.addColorStop(0, `rgba(0, 212, 255, ${p.opacity * 0.3 * pulse})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${p.opacity})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isActive, initParticles]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.6s' }}
    />
  );
}


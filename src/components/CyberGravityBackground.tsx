"use client";

import { useEffect, useRef } from "react";

interface GridVertex {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
  cyanPrimary: boolean;
}

interface DataPulse {
  axis: "h" | "v";
  lineIdx: number;
  pos: number;
  dir: 1 | -1;
  speed: number;
  tailLen: number;
  color: string;
  glow: string;
}

const BG_COLOR = "#05050a";
const GRID_SPACING = 46;
const PULSE_COUNT = 12;
const WELL_RADIUS = 235;
const WELL_STRENGTH = 24;
const SPRING_STIFFNESS = 0.12;
const SPRING_DAMPING = 0.78;
const CYAN_HEX = "#00f5ff";
const MAGENTA_HEX = "#d946ef";

export default function CyberGravityBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reducedMotionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let vertices: GridVertex[] = [];
    const shockwaves: Shockwave[] = [];
    const pulses: DataPulse[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      active: false,
      alpha: 0,
    };

    const spawnPulse = (index: number): DataPulse => {
      const axis: "h" | "v" = index % 2 === 0 ? "h" : "v";
      const maxLine = axis === "h" ? Math.max(1, rows - 1) : Math.max(1, cols - 1);
      const maxSpan = axis === "h" ? Math.max(2, cols - 1) : Math.max(2, rows - 1);
      const lineIdx = Math.max(0, Math.min(maxLine, Math.floor(Math.random() * (maxLine + 1))));
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const isCyan = index % 2 === 0;
      return {
        axis,
        lineIdx,
        pos: Math.random() * maxSpan,
        dir,
        speed: 3.4 + Math.random() * 3.0,
        tailLen: 2.4 + Math.random() * 1.6,
        color: isCyan ? CYAN_HEX : MAGENTA_HEX,
        glow: isCyan ? "rgba(0, 245, 255, 0.75)" : "rgba(217, 70, 239, 0.75)",
      };
    };

    const buildMesh = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / GRID_SPACING) + 3;
      rows = Math.ceil(height / GRID_SPACING) + 3;
      const startX = -GRID_SPACING;
      const startY = -GRID_SPACING;

      const nextVertices: GridVertex[] = new Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        const oy = startY + r * GRID_SPACING;
        for (let c = 0; c < cols; c++) {
          const ox = startX + c * GRID_SPACING;
          nextVertices[r * cols + c] = { ox, oy, x: ox, y: oy, vx: 0, vy: 0 };
        }
      }
      vertices = nextVertices;

      pulses.length = 0;
      for (let i = 0; i < PULSE_COUNT; i++) {
        pulses.push(spawnPulse(i));
      }
    };

    const sampleGridPoint = (
      axis: "h" | "v",
      lineIdx: number,
      pos: number
    ): { x: number; y: number } => {
      if (axis === "h") {
        const r = Math.max(0, Math.min(rows - 1, lineIdx));
        const clamped = Math.max(0, Math.min(cols - 1.0001, pos));
        const c0 = Math.floor(clamped);
        const c1 = Math.min(cols - 1, c0 + 1);
        const t = clamped - c0;
        const v0 = vertices[r * cols + c0];
        const v1 = vertices[r * cols + c1];
        return {
          x: v0.x + (v1.x - v0.x) * t,
          y: v0.y + (v1.y - v0.y) * t,
        };
      }
      const c = Math.max(0, Math.min(cols - 1, lineIdx));
      const clamped = Math.max(0, Math.min(rows - 1.0001, pos));
      const r0 = Math.floor(clamped);
      const r1 = Math.min(rows - 1, r0 + 1);
      const t = clamped - r0;
      const v0 = vertices[r0 * cols + c];
      const v1 = vertices[r1 * cols + c];
      return {
        x: v0.x + (v1.x - v0.x) * t,
        y: v0.y + (v1.y - v0.y) * t,
      };
    };

    const drawStaticReduced = () => {
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(0, 245, 255, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const y = vertices[r * cols].oy;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      for (let c = 0; c < cols; c++) {
        const x = vertices[c].ox;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      ctx.stroke();
    };

    buildMesh();

    let rafId: number | null = null;
    let lastTime = performance.now();

    const step = (now: number) => {
      if (reducedMotionQuery?.matches || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const dtFactor = dt * 60;

      // Smooth pointer tracking & fade
      if (pointer.active) {
        if (pointer.x < -1000) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.24;
          pointer.y += (pointer.targetY - pointer.y) * 0.24;
        }
        pointer.alpha = Math.min(1, pointer.alpha + 0.08 * dtFactor);
      } else {
        pointer.alpha = Math.max(0, pointer.alpha - 0.04 * dtFactor);
      }

      // Advance click shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += sw.speed * dt;
        if (sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
        }
      }

      // Update vertex spring physics
      const px = pointer.x;
      const py = pointer.y;
      const wellActive = pointer.alpha > 0.01;
      const wellStrength = WELL_STRENGTH * pointer.alpha;
      const bandWidth = 58;

      for (let i = 0; i < vertices.length; i++) {
        const v = vertices[i];
        let targetX = v.ox;
        let targetY = v.oy;

        if (wellActive) {
          const dx = px - v.ox;
          const dy = py - v.oy;
          const distSq = dx * dx + dy * dy;
          if (distSq > 4 && distSq < WELL_RADIUS * WELL_RADIUS) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / WELL_RADIUS;
            const pull = falloff * falloff * wellStrength;
            targetX += (dx / dist) * pull;
            targetY += (dy / dist) * pull;
          }
        }

        // Apply active click shockwave impulses outward
        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const dx = v.ox - sw.x;
          const dy = v.oy - sw.y;
          const distSq = dx * dx + dy * dy;
          const maxCheck = sw.radius + bandWidth;
          if (distSq > 4 && distSq < maxCheck * maxCheck) {
            const dist = Math.sqrt(distSq);
            const diff = Math.abs(dist - sw.radius);
            if (diff < bandWidth) {
              const wave = Math.cos((diff / bandWidth) * (Math.PI * 0.5));
              const lifeFade = 1 - sw.radius / sw.maxRadius;
              const push = wave * lifeFade * sw.strength;
              targetX += (dx / dist) * push;
              targetY += (dy / dist) * push;
            }
          }
        }

        const ax = (targetX - v.x) * SPRING_STIFFNESS;
        const ay = (targetY - v.y) * SPRING_STIFFNESS;
        v.vx = (v.vx + ax * dtFactor) * Math.pow(SPRING_DAMPING, dtFactor);
        v.vy = (v.vy + ay * dtFactor) * Math.pow(SPRING_DAMPING, dtFactor);
        v.x += v.vx * dtFactor;
        v.y += v.vy * dtFactor;
      }

      // 1. Deep #05050a obsidian canvas background
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle ambient radial cursor glow
      if (wellActive) {
        const ambientGrad = ctx.createRadialGradient(px, py, 0, px, py, 340);
        ambientGrad.addColorStop(0, `rgba(0, 245, 255, ${0.075 * pointer.alpha})`);
        ambientGrad.addColorStop(0.45, `rgba(217, 70, 239, ${0.045 * pointer.alpha})`);
        ambientGrad.addColorStop(1, "rgba(5, 5, 10, 0)");
        ctx.fillStyle = ambientGrad;
        ctx.fillRect(
          Math.max(0, px - 340),
          Math.max(0, py - 340),
          680,
          680
        );
      }

      // 3. Base warped cyber grid pass
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(0, 245, 255, 0.065)";
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const baseIdx = r * cols;
        ctx.moveTo(vertices[baseIdx].x, vertices[baseIdx].y);
        for (let c = 1; c < cols; c++) {
          const pt = vertices[baseIdx + c];
          ctx.lineTo(pt.x, pt.y);
        }
      }
      for (let c = 0; c < cols; c++) {
        ctx.moveTo(vertices[c].x, vertices[c].y);
        for (let r = 1; r < rows; r++) {
          const pt = vertices[r * cols + c];
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();

      // 4. Cursor-proximity Cyan-to-Magenta neon grid highlight
      if (wellActive) {
        const glowRadius = 260;
        const cMin = Math.max(0, Math.floor((px - glowRadius + GRID_SPACING) / GRID_SPACING));
        const cMax = Math.min(cols - 1, Math.ceil((px + glowRadius + GRID_SPACING) / GRID_SPACING));
        const rMin = Math.max(0, Math.floor((py - glowRadius + GRID_SPACING) / GRID_SPACING));
        const rMax = Math.min(rows - 1, Math.ceil((py + glowRadius + GRID_SPACING) / GRID_SPACING));

        if (cMax > cMin && rMax > rMin) {
          const neonGrad = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
          neonGrad.addColorStop(0, `rgba(0, 245, 255, ${0.58 * pointer.alpha})`);
          neonGrad.addColorStop(0.5, `rgba(217, 70, 239, ${0.34 * pointer.alpha})`);
          neonGrad.addColorStop(1, "rgba(217, 70, 239, 0)");

          ctx.strokeStyle = neonGrad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (let r = rMin; r <= rMax; r++) {
            const baseIdx = r * cols;
            ctx.moveTo(vertices[baseIdx + cMin].x, vertices[baseIdx + cMin].y);
            for (let c = cMin + 1; c <= cMax; c++) {
              const pt = vertices[baseIdx + c];
              ctx.lineTo(pt.x, pt.y);
            }
          }
          for (let c = cMin; c <= cMax; c++) {
            ctx.moveTo(vertices[rMin * cols + c].x, vertices[rMin * cols + c].y);
            for (let r = rMin + 1; r <= rMax; r++) {
              const pt = vertices[r * cols + c];
              ctx.lineTo(pt.x, pt.y);
            }
          }
          ctx.stroke();
        }
      }

      // 5. Shockwave neon ring highlight
      for (let s = 0; s < shockwaves.length; s++) {
        const sw = shockwaves[s];
        const progress = sw.radius / sw.maxRadius;
        const ringAlpha = (1 - progress) * 0.42;
        if (ringAlpha <= 0.01) continue;
        const ringGrad = ctx.createRadialGradient(
          sw.x,
          sw.y,
          Math.max(0, sw.radius - 28),
          sw.x,
          sw.y,
          sw.radius + 14
        );
        const primary = sw.cyanPrimary ? "0, 245, 255" : "217, 70, 239";
        const secondary = sw.cyanPrimary ? "217, 70, 239" : "0, 245, 255";
        ringGrad.addColorStop(0, `rgba(${secondary}, 0)`);
        ringGrad.addColorStop(0.55, `rgba(${primary}, ${ringAlpha})`);
        ringGrad.addColorStop(1, `rgba(${secondary}, 0)`);
        ctx.strokeStyle = ringGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. 12 autonomous glowing Cyan/Magenta data pulses bending with the warped grid
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.pos += p.dir * p.speed * dt;
        const maxSpan = p.axis === "h" ? cols - 1 : rows - 1;
        if (p.pos < -p.tailLen - 0.5 || p.pos > maxSpan + p.tailLen + 0.5) {
          pulses[i] = spawnPulse(i);
          pulses[i].pos = pulses[i].dir > 0 ? -0.2 : maxSpan + 0.2;
          continue;
        }

        const steps = 6;
        const pts: Array<{ x: number; y: number }> = [];
        for (let st = 0; st <= steps; st++) {
          const frac = st / steps;
          const samplePos = p.pos - p.dir * p.tailLen * (1 - frac);
          pts.push(sampleGridPoint(p.axis, p.lineIdx, samplePos));
        }

        const tail = pts[0];
        const head = pts[pts.length - 1];
        const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        grad.addColorStop(0, "rgba(5, 5, 10, 0)");
        grad.addColorStop(0.55, p.color === CYAN_HEX ? "rgba(0, 245, 255, 0.32)" : "rgba(217, 70, 239, 0.32)");
        grad.addColorStop(1, p.color);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.glow;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          ctx.lineTo(pts[k].x, pts[k].y);
        }
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (reducedMotionQuery?.matches) {
        drawStaticReduced();
        return;
      }
      if (rafId === null && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };

    const updatePointer = (x: number, y: number) => {
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.active = true;
    };

    let lastShockwaveAt = 0;

    const triggerShockwave = (x: number, y: number) => {
      if (reducedMotionQuery?.matches) return;
      const nowTs = performance.now();
      if (nowTs - lastShockwaveAt < 60) return;
      lastShockwaveAt = nowTs;
      if (shockwaves.length >= 6) {
        shockwaves.shift();
      }
      shockwaves.push({
        x,
        y,
        radius: 4,
        maxRadius: 460,
        speed: 520,
        strength: 22,
        cyanPrimary: shockwaves.length % 2 === 0,
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      triggerShockwave(e.clientX, e.clientY);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY);
      triggerShockwave(t.clientX, t.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onResize = () => {
      buildMesh();
      if (reducedMotionQuery?.matches) {
        drawStaticReduced();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden) {
        startLoop();
      }
    };

    const onReducedMotionChange = () => {
      if (reducedMotionQuery?.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawStaticReduced();
      } else {
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery?.addEventListener("change", onReducedMotionChange);

    startLoop();

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery?.removeEventListener("change", onReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 w-full h-full pointer-events-none bg-[#05050a]"
    />
  );
}

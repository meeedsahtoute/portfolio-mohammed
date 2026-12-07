"use client";

import React, { useEffect } from "react";

const MAX_SKEW_DEG = 1.4;
const MAX_SHIFT_PX = 5;

export default function KineticScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotionQuery = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    );

    const resetVars = () => {
      root.style.setProperty("--scroll-skew", "0deg");
      root.style.setProperty("--scroll-shift", "0px");
    };

    resetVars();

    if (reducedMotionQuery?.matches) {
      return;
    }

    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let targetVelocity = 0;
    let dampedVelocity = 0;
    let rafId: number | null = null;

    const tick = (now: number) => {
      if (document.hidden || reducedMotionQuery?.matches) {
        resetVars();
        rafId = null;
        return;
      }

      const dt = Math.max((now - lastTime) / 1000, 0.008);
      lastTime = now;

      // Exponential decay of target velocity when scroll events stop
      targetVelocity *= Math.exp(-14 * dt);

      // Smooth spring-like damping toward targetVelocity
      const lerp = 1 - Math.exp(-12 * dt);
      dampedVelocity += (targetVelocity - dampedVelocity) * lerp;

      // Map velocity (px/s) cleanly into clamped [-1.4deg, +1.4deg] and [-5px, +5px]
      const rawSkew = dampedVelocity * 0.00058;
      const rawShift = -dampedVelocity * 0.0021;

      const skew = Math.max(-MAX_SKEW_DEG, Math.min(MAX_SKEW_DEG, rawSkew));
      const shift = Math.max(-MAX_SHIFT_PX, Math.min(MAX_SHIFT_PX, rawShift));

      if (Math.abs(skew) < 0.01 && Math.abs(shift) < 0.02 && Math.abs(targetVelocity) < 2) {
        resetVars();
        rafId = null;
        return;
      }

      root.style.setProperty("--scroll-skew", `${skew.toFixed(3)}deg`);
      root.style.setProperty("--scroll-shift", `${shift.toFixed(2)}px`);

      rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      if (reducedMotionQuery?.matches) return;

      const now = performance.now();
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      lastScrollY = currentY;

      // Instantaneous scroll impulse smoothed into targetVelocity
      const sampleVel = Math.max(-3200, Math.min(3200, dy * 60));
      targetVelocity = targetVelocity * 0.45 + sampleVel * 0.55;

      if (rafId === null && !document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        resetVars();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        resetVars();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery?.addEventListener("change", handleReducedMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery?.removeEventListener(
        "change",
        handleReducedMotionChange
      );
      resetVars();
    };
  }, []);

  return <>{children}</>;
}
